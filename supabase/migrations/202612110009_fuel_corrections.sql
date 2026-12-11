alter table app_private.fuel_batches add column voided_at timestamptz,add column voided_by uuid references auth.users;
alter table app_private.fuel_issues add column voided_at timestamptz,add column voided_by uuid references auth.users;

create function app_private.protect_voided_issue() returns trigger language plpgsql set search_path='' as $$
begin
  if old.voided_at is not null and new is distinct from old then
    raise exception 'This diesel issuance has been voided.' using errcode='23514';
  end if;
  return new;
end $$;
create trigger protect_voided_issue before update on app_private.fuel_issues for each row execute function app_private.protect_voided_issue();

create function public.void_fuel(p_grant uuid,p_kind text,p_record uuid,p_note text) returns void
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; issue app_private.fuel_issues; batch app_private.fuel_batches; use_row record;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','supervisor']::public.workspace_role[]);
  perform pg_advisory_xact_lock(hashtextextended(scope.company_id::text,5));
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','supervisor']::public.workspace_role[]);
  if length(coalesce(btrim(p_note),'')) not between 1 and 2000 then raise exception 'Enter a reason for voiding fuel.' using errcode='22023'; end if;
  if p_kind='issue' then
    select * into issue from app_private.fuel_issues where id=p_record and company_id=scope.company_id
      and (scope.site_id is null or site_id=scope.site_id) for update;
    if issue.id is null or (scope.role='supervisor' and (issue.grant_id<>scope.id or issue.business_date<(now() at time zone 'Asia/Kolkata')::date-1)) then
      raise exception 'This diesel issuance is unavailable for correction.' using errcode='42501';
    elsif issue.voided_at is not null then return;
    elsif issue.review='VERIFIED' then raise exception 'The verified diesel issuance is final.' using errcode='23514'; end if;
    for use_row in select a.batch_id,a.litres from app_private.fuel_allocations a join app_private.fuel_batches b on b.id=a.batch_id
      where a.issue_id=issue.id order by b.business_date,b.created_at,b.id for update of b
    loop
      update app_private.fuel_batches set remaining=remaining+use_row.litres where id=use_row.batch_id and voided_at is null;
      if not found then raise exception 'This issuance cannot restore its original batch.' using errcode='23514'; end if;
    end loop;
    update app_private.fuel_issues set voided_at=now(),voided_by=auth.uid() where id=issue.id;
  elsif p_kind='purchase' then
    select * into batch from app_private.fuel_batches where id=p_record and company_id=scope.company_id
      and (scope.site_id is null or site_id=scope.site_id) for update;
    if batch.id is null or (scope.role='supervisor' and (batch.grant_id<>scope.id or batch.business_date<(now() at time zone 'Asia/Kolkata')::date-1)) then
      raise exception 'This diesel purchase is unavailable for correction.' using errcode='42501';
    elsif batch.voided_at is not null then return;
    elsif batch.remaining<>batch.litres then raise exception 'Void active dependent issuances before voiding the purchase.' using errcode='23514'; end if;
    update app_private.fuel_batches set remaining=0,voided_at=now(),voided_by=auth.uid() where id=batch.id;
  else raise exception 'Choose a diesel purchase or issuance.' using errcode='22023'; end if;
  insert into app_private.audit(company_id,actor_id,action,target_id) values(scope.company_id,auth.uid(),'fleet.void_'||p_kind,p_record);
  insert into app_private.fleet_operations values(scope.company_id,p_grant,gen_random_uuid(),'void_'||p_kind,jsonb_build_object('reason',btrim(p_note)),p_record);
end $$;

create or replace function app_private.check_meter(p_vehicle app_private.vehicles,p_date date,p_primary numeric,p_hours numeric,p_optional boolean default false)
returns void language plpgsql stable set search_path='' as $$
declare mode text; previous_primary numeric; previous_hours numeric;
begin
  select tracking into mode from app_private.vehicle_types where id=p_vehicle.type_id;
  if p_optional and p_primary is null and p_hours is null then return; end if;
  if p_primary is null or p_primary<0 or p_primary<>round(p_primary,3)
    or (mode='BOTH' and (p_hours is null or p_hours<0 or p_hours<>round(p_hours,3)))
    or (mode<>'BOTH' and p_hours is not null) then
    raise exception 'Enter the required meter readings for this vehicle.' using errcode='22023';
  end if;
  select max(meter),max(hours) into previous_primary,previous_hours from (
    select coalesce(d.end_reading,d.start_reading) meter,coalesce(d.end_hours,d.start_hours) hours
      from app_private.vehicle_days d where d.vehicle_id=p_vehicle.id and d.business_date<p_date
    union all select f.reading,f.hours from app_private.fuel_fills f where f.vehicle_id=p_vehicle.id and f.business_date<p_date
    union all select coalesce(i.ack_reading,i.issued_reading),coalesce(i.ack_hours,i.issued_hours)
      from app_private.fuel_issues i where i.vehicle_id=p_vehicle.id and i.business_date<p_date and i.voided_at is null
  ) previous_readings;
  if p_primary<previous_primary or p_hours<previous_hours then
    raise exception 'A meter reading cannot go below an earlier reading.' using errcode='23514';
  end if;
end $$;
revoke all on function app_private.protect_voided_issue() from public,anon,authenticated;
revoke all on function public.void_fuel(uuid,text,uuid,text) from public,anon;
grant execute on function public.void_fuel(uuid,text,uuid,text) to authenticated;

create table app_private.vehicle_trips (
  id uuid primary key,
  company_id uuid not null,
  site_id uuid not null,
  vehicle_id uuid not null,
  driver_grant uuid references app_private.role_grants,
  business_date date not null,
  from_text text not null,
  to_text text not null,
  purpose text,
  foreign key(company_id,site_id) references app_private.sites(company_id,id),
  foreign key(company_id,vehicle_id) references app_private.vehicles(company_id,id)
);
alter table app_private.vehicle_trips enable row level security;
alter table app_private.field_records add column vehicle_id uuid;
alter table app_private.field_records add foreign key(company_id,vehicle_id) references app_private.vehicles(company_id,id);

alter function public.save_field_record(uuid,uuid,text,uuid,date,text,text,text,text[]) set schema app_private;
revoke execute on function app_private.save_field_record(uuid,uuid,text,uuid,date,text,text,text,text[]) from public,anon,authenticated;

create function public.save_field_record(p_grant uuid,p_id uuid,p_kind text,p_site uuid,p_date date,p_text text,
  p_severity text default null,p_target text default null,p_slots text[] default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants;
begin
  scope:=app_private.require_workspace(p_grant);
  if scope.role='driver' and p_kind='damage' then
    raise exception 'Drivers report damage against their assigned vehicle.' using errcode='42501';
  end if;
  return app_private.save_field_record(p_grant,p_id,p_kind,p_site,p_date,p_text,p_severity,p_target,p_slots);
end $$;

create function public.report_vehicle_damage(p_grant uuid,p_id uuid,p_vehicle uuid,p_date date,p_text text,p_severity text,p_slots text[] default '{}')
returns jsonb language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; vehicle app_private.vehicles; result jsonb; prior uuid;
begin
  scope:=app_private.require_workspace(p_grant,array['driver']::public.workspace_role[]);
  perform pg_advisory_xact_lock(hashtextextended(scope.company_id::text,5));
  vehicle:=app_private.vehicle_in_scope(scope,p_vehicle);
  select vehicle_id into prior from app_private.field_records where id=p_id and company_id=scope.company_id and actor_grant=p_grant;
  if prior is not null and prior is distinct from vehicle.id then raise exception 'This report already belongs to a different vehicle.' using errcode='22023'; end if;
  result:=app_private.save_field_record(p_grant,p_id,'damage',vehicle.site_id,p_date,p_text,p_severity,null,p_slots);
  update app_private.field_records set vehicle_id=vehicle.id where id=p_id;
  return result;
end $$;

create function public.fleet_trips(p_grant uuid,p_site uuid default null,p_before date default null,p_before_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','supervisor','driver','accountant']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  return coalesce((select jsonb_agg(to_jsonb(x)-'company_id'-'driver_grant' order by x.business_date desc,x.id desc)
    from (select t.* from app_private.vehicle_trips t where t.company_id=scope.company_id and (site is null or t.site_id=site)
      and (scope.role<>'driver' or t.driver_grant=scope.id)
      and (p_before is null or (t.business_date,t.id)<(p_before,p_before_id))
      order by t.business_date desc,t.id desc limit 30) x),'[]');
end $$;

create or replace function app_private.fuel_credit_scope() returns trigger
language plpgsql set search_path='' as $$
begin
  if new.source='SHOP_CREDIT' then
    if not app_private.vendor_in_scope(new.company_id,new.site_id,new.vendor_id) then
      raise exception 'This vendor is unavailable in the vehicle’s site.' using errcode='42501';
    end if;
    if new.amount_paise is null or new.amount_paise<=0 then
      raise exception 'Enter the amount owed to the vendor.' using errcode='22023';
    end if;
  end if;
  return new;
end $$;

revoke all on function public.save_field_record(uuid,uuid,text,uuid,date,text,text,text,text[]),
  public.report_vehicle_damage(uuid,uuid,uuid,date,text,text,text[]),public.fleet_trips(uuid,uuid,date,uuid) from public,anon;
grant execute on function public.save_field_record(uuid,uuid,text,uuid,date,text,text,text,text[]),
  public.report_vehicle_damage(uuid,uuid,uuid,date,text,text,text[]),public.fleet_trips(uuid,uuid,date,uuid) to authenticated;

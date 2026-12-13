alter table app_private.sites
  add column code text check (length(code) between 1 and 40),
  add column weekly_off smallint[] not null default '{}',
  add column start_date date,
  add column expected_end_date date,
  add column budget_paise bigint check (budget_paise>=0),
  add constraint site_project_dates check (expected_end_date>=start_date);
create unique index company_site_code on app_private.sites(company_id,lower(code)) where code is not null;

alter function public.company_admin_save(uuid,text,jsonb) set schema app_private;
revoke all on function app_private.company_admin_save(uuid,text,jsonb) from public,anon,authenticated;

create function public.company_admin_save(p_grant uuid,p_action text,p_data jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; target uuid; site_code text; days smallint[]; starts date; ends date; budget bigint;
begin
  if p_action is distinct from 'site' or not (p_data ?| array['code','weeklyOff','startDate','expectedEndDate','budgetPaise']) then
    return app_private.company_admin_save(p_grant,p_action,p_data);
  end if;
  scope:=app_private.require_workspace(p_grant,array['owner']::public.workspace_role[]);
  site_code:=upper(nullif(btrim(p_data->>'code'),''));
  if length(site_code)>40 then raise exception 'Keep the site code to 40 characters.' using errcode='22023'; end if;
  if p_data ? 'weeklyOff' then
    if jsonb_typeof(p_data->'weeklyOff') is distinct from 'array'
       or exists(select 1 from jsonb_array_elements(p_data->'weeklyOff') as day where jsonb_typeof(day)<>'number' or (day#>>'{}') !~ '^[0-6]$') then
      raise exception 'Choose valid days for the weekly schedule.' using errcode='22023';
    end if;
    select array(select distinct d.value::smallint from jsonb_array_elements_text(p_data->'weeklyOff') d order by d.value::smallint) into days;
  end if;
  starts:=nullif(btrim(p_data->>'startDate'),'')::date;
  ends:=nullif(btrim(p_data->>'expectedEndDate'),'')::date;
  if nullif(p_data->>'budgetPaise','') is not null then
    if p_data->>'budgetPaise' !~ '^[0-9]{1,15}$' then raise exception 'Enter a valid project budget.' using errcode='22023'; end if;
    budget:=(p_data->>'budgetPaise')::bigint;
  end if;
  target:=app_private.company_admin_save(p_grant,p_action,p_data);
  update app_private.sites as s set
    code=case when p_data ? 'code' then site_code else s.code end,
    weekly_off=coalesce(days,s.weekly_off),
    start_date=case when p_data ? 'startDate' then starts else s.start_date end,
    expected_end_date=case when p_data ? 'expectedEndDate' then ends else s.expected_end_date end,
    budget_paise=case when p_data ? 'budgetPaise' then budget else s.budget_paise end
  where s.id=target and s.company_id=scope.company_id;
  return target;
exception
  when unique_violation then raise exception 'That site code is already in use.' using errcode='23505';
  when check_violation then raise exception 'Enter a valid site name and a project end date on or after the start date.' using errcode='22023';
end $$;
revoke all on function public.company_admin_save(uuid,text,jsonb) from public,anon;
grant execute on function public.company_admin_save(uuid,text,jsonb) to authenticated;

create or replace function public.company_admin_snapshot(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  return jsonb_build_object(
    'company',(select jsonb_build_object('name',c.name,'email',c.contact_email,'photosEnabled',c.photos_enabled,'cutoff',to_char(c.cutoff,'HH24:MI')) from app_private.companies c where c.id=scope.company_id),
    'sites',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name,'address',s.address,'active',s.active,
      'code',s.code,'weeklyOff',s.weekly_off,'startDate',s.start_date,'expectedEndDate',s.expected_end_date,
      'budgetPaise',s.budget_paise::text) order by s.name)
      from app_private.sites s where s.company_id=scope.company_id and (scope.site_id is null or s.id=scope.site_id)),'[]'::jsonb),
    'people',coalesce((select jsonb_agg(to_jsonb(p)-'company_id' order by p.name,p.id)
      from app_private.people p where p.company_id=scope.company_id and (scope.site_id is null or p.site_id=scope.site_id)),'[]'::jsonb),
    'crews',coalesce((select jsonb_agg((to_jsonb(c)-'company_id') ||
      jsonb_build_object('members',coalesce((select jsonb_agg(m.person_id) from app_private.crew_people m where m.crew_id=c.id),'[]'::jsonb)) order by c.name,c.id)
      from app_private.crews c where c.company_id=scope.company_id and (scope.site_id is null or c.site_id=scope.site_id)),'[]'::jsonb),
    'grants',case when scope.role='owner' then coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'userId',g.user_id,
      'email',u.email,'role',g.role,'siteId',g.site_id,'active',g.active and m.active) order by u.email,g.role)
      from app_private.role_grants g join auth.users u on u.id=g.user_id join app_private.memberships m using(company_id,user_id)
      where g.company_id=scope.company_id),'[]'::jsonb) else '[]'::jsonb end,
    'invites',case when scope.role='owner' then coalesce((select jsonb_agg(jsonb_build_object('id',i.id,'email',i.email,
      'role',i.role,'siteId',i.site_id,'expired',i.expires_at<=now()) order by i.expires_at)
      from app_private.invites i where i.company_id=scope.company_id and i.accepted_at is null and i.revoked_at is null),'[]'::jsonb) else '[]'::jsonb end);
end $$;

create or replace function public.save_material_movement(p_grant uuid,p_id uuid,p_site uuid,p_kind text,p_material uuid,p_quantity numeric,
  p_date date,p_counterpart uuid default null,p_dispatch uuid default null,p_remark text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare scope app_private.role_grants; current_site uuid; source app_private.material_movements; previous app_private.material_movements; balance numeric;
begin
  scope := app_private.require_workspace(p_grant,array['owner','site_manager','supervisor']::public.workspace_role[]);
  current_site := app_private.site_scope(scope,p_site);
  if p_kind='RECEIVE' then
    select * into source from app_private.material_movements where id=p_dispatch and company_id=scope.company_id
       and counterpart_site_id=current_site and kind='DISPATCH' for update;
    if source.id is null then raise exception 'This dispatch is unavailable.' using errcode='42501'; end if;
    p_counterpart:=source.site_id;
    p_material:=source.material_id;
  elsif p_kind not in ('IN','CONSUME','DISPATCH') or p_dispatch is not null then
    raise exception 'Select a valid material movement.' using errcode='22023';
  end if;
  if p_id is null or p_quantity is null or p_quantity<=0 or p_quantity<>round(p_quantity,3)
    or p_date is null then
    raise exception 'Enter a valid date and quantity with up to three decimal places.' using errcode='22023';
  end if;
  if not exists(select 1 from app_private.materials m where m.id=p_material and m.company_id=scope.company_id and m.active
    and (m.site_id is null or m.site_id=current_site or p_kind in ('CONSUME','DISPATCH','RECEIVE'))) then
    raise exception 'This material is unavailable.' using errcode='42501';
  end if;
  if p_kind='DISPATCH' and (p_counterpart is null or p_counterpart=current_site or not exists (
      select 1 from app_private.sites s where s.id=p_counterpart and s.company_id=scope.company_id and s.active
  )) then raise exception 'Choose another active site.' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(current_site||':'||p_material,3));
  select * into previous from app_private.material_movements where id=p_id;
  if previous.id is not null then
    if (previous.actor_id,previous.company_id,previous.site_id) is distinct from (auth.uid(),scope.company_id,current_site) then
      raise exception 'This movement is unavailable.' using errcode='42501'; end if;
    if (previous.kind,previous.material_id,previous.quantity,previous.business_date,previous.counterpart_site_id,previous.dispatch_id,previous.remark)
      is distinct from (p_kind,p_material,p_quantity,p_date,p_counterpart,p_dispatch,p_remark) then
      raise exception 'This request was already saved with different details.' using errcode='22023'; end if;
    return p_id;
  end if;
  if length(coalesce(p_remark,''))>2000 then
    raise exception 'Keep the material notes to 2,000 characters.' using errcode='22023';
  end if;
  if exists(select 1 from app_private.materials m where m.id=p_material and m.company_id=scope.company_id and lower(btrim(m.name))='other')
    and nullif(btrim(p_remark),'') is null then
    raise exception 'Describe what this material is.' using errcode='22023';
  end if;
  perform app_private.check_business_date(scope,p_date);
  if p_kind in ('CONSUME','DISPATCH') then
    select coalesce(sum(case when kind in ('IN','RECEIVE') then quantity else -quantity end),0) into balance
      from app_private.material_movements where company_id=scope.company_id and site_id=current_site and material_id=p_material;
    if balance<p_quantity then raise exception 'The site does not have enough stock.' using errcode='23514'; end if;
  end if;
  insert into app_private.material_movements(id,company_id,site_id,material_id,kind,quantity,counterpart_site_id,dispatch_id,actor_id,business_date,remark)
  values(p_id,scope.company_id,current_site,p_material,p_kind,p_quantity,p_counterpart,p_dispatch,auth.uid(),p_date,p_remark);
  insert into app_private.audit(company_id,actor_id,action,target_id) values(scope.company_id,auth.uid(),'material.'||lower(p_kind),p_id);
  return p_id;
end $$;


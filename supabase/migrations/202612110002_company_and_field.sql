alter table app_private.companies add column contact_email text, add column photos_enabled boolean not null default true, add column cutoff time not null default '20:00';
alter table app_private.sites add column address text;
create table app_private.people (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references app_private.companies,
  site_id uuid not null,
  name text not null check (length(btrim(name)) between 1 and 120),
  phone text not null check (phone ~ '^[+]?[0-9]{8,15}$'),
  email text,
  skill text check (skill in ('UNSKILLED','SEMI_SKILLED','SKILLED','OPERATOR','DRIVER')),
  guardian_name text,
  guardian_phone text check (guardian_phone ~ '^[+]?[0-9]{8,15}$'),
  remark text,
  user_id uuid,
  active boolean not null default true,
  unique (company_id, site_id, id),
  foreign key (company_id, site_id) references app_private.sites(company_id,id),
  foreign key (company_id,user_id) references app_private.memberships(company_id,user_id)
);
create table app_private.crews (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references app_private.companies,
  site_id uuid not null,
  name text not null check (length(btrim(name)) between 1 and 100),
  supervisor_id uuid,
  active boolean not null default true,
  unique (company_id, site_id, id),
  foreign key (company_id, site_id) references app_private.sites(company_id,id),
  foreign key (company_id,site_id,supervisor_id) references app_private.people(company_id,site_id,id)
);
create table app_private.crew_people (
  company_id uuid not null,
  site_id uuid not null,
  crew_id uuid not null,
  person_id uuid not null,
  primary key(company_id,site_id,crew_id,person_id),
  foreign key(company_id,site_id,crew_id) references app_private.crews(company_id,site_id,id),
  foreign key(company_id,site_id,person_id) references app_private.people(company_id,site_id,id)
);
create table app_private.materials (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references app_private.companies,
  site_id uuid,
  name text not null check (length(btrim(name)) between 1 and 120),
  unit text not null check (unit in ('BAG','KG','CFT','NOS','MT','LITRE')),
  active boolean not null default true,
  unique(company_id,id),
  foreign key(company_id,site_id) references app_private.sites(company_id,id)
);
create unique index material_name_scope on app_private.materials(company_id,site_id, lower(name)) nulls not distinct where active;
create table app_private.material_movements (
  id uuid primary key,
  company_id uuid not null,
  site_id uuid not null,
  material_id uuid not null,
  kind text not null check (kind in ('IN','CONSUME','DISPATCH','RECEIVE')),
  quantity numeric(16,3) not null check (quantity > 0),
  counterpart_site_id uuid,
  dispatch_id uuid references app_private.material_movements,
  actor_id uuid not null references auth.users,
  business_date date not null,
  remark text,
  created_at timestamptz not null default now(),
  foreign key (company_id,site_id) references app_private.sites(company_id,id),
  foreign key (company_id,counterpart_site_id) references app_private.sites(company_id,id),
  foreign key (company_id,material_id) references app_private.materials(company_id,id),
  check ((kind = 'RECEIVE') = (dispatch_id is not null)),
  check ((kind in ('DISPATCH','RECEIVE')) = (counterpart_site_id is not null))
);
create unique index material_receipt_once on app_private.material_movements(dispatch_id) where dispatch_id is not null;
create index material_movements_site on app_private.material_movements(company_id,site_id,material_id,business_date desc);

create table app_private.field_records (
  id uuid primary key,
  number bigint generated always as identity unique,
  company_id uuid not null references app_private.companies,
  site_id uuid,
  kind text not null check (kind in ('progress','damage','complaint')),
  actor_id uuid not null references auth.users,
  actor_grant uuid not null references app_private.role_grants,
  business_date date not null,
  text text not null check (length(btrim(text)) between 1 and 4000),
  severity text check (severity in ('LOW','MEDIUM','HIGH')),
  target text check (target in ('OWNER','SITE_MANAGER')),
  status text not null default 'OPEN' check (status in ('OPEN','RESOLVED','WITHDRAWN')),
  resolution_note text,
  resolved_by uuid references auth.users,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  foreign key(company_id,site_id) references app_private.sites(company_id,id),
  check ((kind = 'complaint') = (target is not null)),
  check ((kind = 'damage') = (severity is not null)),
  check (target is distinct from 'SITE_MANAGER' or site_id is not null)
);
create index field_records_history on app_private.field_records(company_id,kind,created_at desc,id desc);
create table app_private.field_photos (
  record_id uuid not null references app_private.field_records,
  slot text not null check (slot in ('site','bill','evidence')),
  path text not null unique,
  created_at timestamptz not null default now(),
  primary key(record_id,slot)
);
create table app_private.notifications (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references app_private.companies,
  grant_id uuid not null references app_private.role_grants,
  record_id uuid not null references app_private.field_records,
  message text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique(grant_id,record_id,message)
);

alter table app_private.people enable row level security;
alter table app_private.crews enable row level security;
alter table app_private.crew_people enable row level security;
alter table app_private.materials enable row level security;
alter table app_private.material_movements enable row level security;
alter table app_private.field_records enable row level security;
alter table app_private.field_photos enable row level security;
alter table app_private.notifications enable row level security;

create function app_private.site_scope(p_scope app_private.role_grants,p_site uuid,p_optional boolean default false)
returns uuid language plpgsql stable set search_path = '' as $$
declare site uuid := coalesce(p_site,p_scope.site_id);
begin
  if (site is null and not p_optional)
    or (p_scope.site_id is not null and site is distinct from p_scope.site_id)
    or (site is not null and not exists (
      select 1 from app_private.sites s where s.company_id = p_scope.company_id and s.id = site and s.active
    )) then
    raise exception 'Select an available site in this workspace.' using errcode = '42501';
  end if;
  return site;
end $$;

create function app_private.check_business_date(p_scope app_private.role_grants,p_date date,p_limit integer default null)
returns void language plpgsql stable set search_path = '' as $$
declare
  local_time timestamp := statement_timestamp() at time zone 'Asia/Kolkata';
  cutoff_time time := (select cutoff from app_private.companies where id=p_scope.company_id);
  days_back integer := coalesce(p_limit,case p_scope.role when 'site_manager' then 7 when 'supervisor' then 1 when 'driver' then 2 end);
begin
  if p_date is null or p_date>(local_time::date + (case when local_time::time>=cutoff_time then 1 else 0 end)) then
    raise exception 'Enter a valid business date.' using errcode='22023';
  end if;
  if days_back is not null and local_time::date-p_date>days_back then
    raise exception 'This date is outside your role’s backdating window.' using errcode='42501';
  end if;
end $$;

create function public.field_bootstrap(p_grant uuid,p_site uuid default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants; selected_site uuid;
begin
  scope := app_private.require_workspace(p_grant);
  selected_site := app_private.site_scope(scope,p_site,true);
  return jsonb_build_object(
    'photosEnabled',(select photos_enabled from app_private.companies where id = scope.company_id),
    'sites',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name) order by s.name,s.id)
      from app_private.sites s where s.company_id = scope.company_id and s.active and (scope.site_id is null or s.id = scope.site_id)),'[]'::jsonb),
    'transferSites',case when scope.role in ('owner','site_manager','supervisor') then
      coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name) order by s.name,s.id)
        from app_private.sites s where s.company_id=scope.company_id and s.active),'[]'::jsonb) else '[]'::jsonb end,
    'materials',case when scope.role in ('owner','site_manager','supervisor') then
      coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'name',m.name,'unit',m.unit) order by m.name,m.id)
        from app_private.materials m where m.company_id = scope.company_id and m.active
        and (m.site_id is null or m.site_id = selected_site)),'[]'::jsonb)
      else '[]'::jsonb end
  );
end $$;

create function public.company_admin_snapshot(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  return jsonb_build_object(
    'company',(select jsonb_build_object('name',c.name,'email',c.contact_email,'photosEnabled',c.photos_enabled,'cutoff',to_char(c.cutoff,'HH24:MI')) from app_private.companies c where c.id=scope.company_id),
    'sites',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name,'address',s.address,'active',s.active) order by s.name)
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

create function public.company_admin_save(p_grant uuid,p_action text,p_data jsonb) returns uuid
language plpgsql security definer set search_path = '' as $$
declare scope app_private.role_grants; site uuid; target uuid; input_id uuid := nullif(p_data->>'id','')::uuid; added_role public.workspace_role; person uuid;
begin
  scope := app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  perform 1 from app_private.companies where id=scope.company_id for update;
  scope := app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  if p_action in ('company','grant','disable_grant','revoke_invite') and scope.role <> 'owner' then
    raise exception 'This action requires an Owner.' using errcode='42501';
  end if;
  case p_action
    when 'company' then
      update app_private.companies set name=btrim(p_data->>'name'),contact_email=nullif(btrim(p_data->>'email'),''),
        photos_enabled=coalesce((p_data->>'photosEnabled')::boolean,photos_enabled),cutoff=coalesce(nullif(p_data->>'cutoff','')::time,cutoff)
      where id=scope.company_id returning id into target;
    when 'site' then
      if scope.role='site_manager' and (input_id is null or input_id is distinct from scope.site_id or p_data ? 'active') then
        raise exception 'A Site Manager can edit only their site details.' using errcode='42501';
      end if;
      if input_id is null then
        insert into app_private.sites(company_id,name,address) values(scope.company_id,btrim(p_data->>'name'),nullif(btrim(p_data->>'address'),'')) returning id into target;
      else
        update app_private.sites set name=btrim(p_data->>'name'),address=nullif(btrim(p_data->>'address'),''),
          active=coalesce((p_data->>'active')::boolean,active)
        where company_id=scope.company_id and id=input_id returning id into target;
      end if;
    when 'person' then
      site := app_private.site_scope(scope,nullif(p_data->>'siteId','')::uuid);
      if input_id is null then
        insert into app_private.people(company_id,site_id,name,phone,email,skill,guardian_name,guardian_phone,remark)
        values(scope.company_id,site,btrim(p_data->>'name'),btrim(p_data->>'phone'),nullif(btrim(p_data->>'email'),''),nullif(p_data->>'skill',''),
          nullif(btrim(p_data->>'guardianName'),''),nullif(btrim(p_data->>'guardianPhone'),''),nullif(btrim(p_data->>'remark'),''))
        returning id into target;
      else
        update app_private.people set name=btrim(p_data->>'name'),phone=btrim(p_data->>'phone'),email=nullif(btrim(p_data->>'email'),''),
          skill=nullif(p_data->>'skill',''),guardian_name=nullif(btrim(p_data->>'guardianName'),''),
          guardian_phone=nullif(btrim(p_data->>'guardianPhone'),''),remark=nullif(btrim(p_data->>'remark'),''),
          active=coalesce((p_data->>'active')::boolean,active)
        where company_id=scope.company_id and site_id=site and id=input_id returning id into target;
      end if;
    when 'crew' then
      site := app_private.site_scope(scope,nullif(p_data->>'siteId','')::uuid);
      if input_id is null then
        insert into app_private.crews(company_id,site_id,name,supervisor_id)
        values(scope.company_id,site,btrim(p_data->>'name'),nullif(p_data->>'supervisorId','')::uuid) returning id into target;
      else
        update app_private.crews set name=btrim(p_data->>'name'),supervisor_id=nullif(p_data->>'supervisorId','')::uuid,
          active=coalesce((p_data->>'active')::boolean,active)
        where company_id=scope.company_id and site_id=site and id=input_id returning id into target;
      end if;
      if target is not null and p_data ? 'members' then
        delete from app_private.crew_people where company_id=scope.company_id and site_id=site and crew_id=target;
        for person in select value::uuid from jsonb_array_elements_text(p_data->'members') loop
          if not exists(select 1 from app_private.people where company_id=scope.company_id and site_id=site and id=person and active) then
            raise exception 'A person is unavailable at this site.' using errcode='42501';
          end if;
          insert into app_private.crew_people values(scope.company_id,site,target,person) on conflict do nothing;
        end loop;
      end if;
    when 'grant' then
      added_role := (p_data->>'role')::public.workspace_role;
      site := app_private.site_scope(scope,nullif(p_data->>'siteId','')::uuid,added_role in ('owner','accountant'));
      if added_role='owner' and site is not null then raise exception 'Owners have company-wide scope.' using errcode='22023'; end if;
      insert into app_private.role_grants(company_id,user_id,role,site_id)
      select scope.company_id,m.user_id,added_role,site from app_private.memberships m
      where m.company_id=scope.company_id and m.user_id=(p_data->>'userId')::uuid and m.active
      on conflict (company_id,user_id,role,site_id) do update set active=true returning id into target;
    when 'disable_grant' then
      if exists(select 1 from app_private.role_grants where id=input_id and company_id=scope.company_id and role='owner' and active)
        and (select count(*) from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
          where g.company_id=scope.company_id and g.role='owner' and g.active and m.active)<=1 then
        raise exception 'Keep at least one active Owner.' using errcode='23514';
      end if;
      update app_private.role_grants set active=false where id=input_id and company_id=scope.company_id returning id into target;
    when 'revoke_invite' then
      update app_private.invites set revoked_at=now() where id=input_id and company_id=scope.company_id and accepted_at is null and revoked_at is null returning id into target;
    when 'material' then
      site := app_private.site_scope(scope,nullif(p_data->>'siteId','')::uuid,true);
      insert into app_private.materials(company_id,site_id,name,unit)
      values(scope.company_id,site,btrim(p_data->>'name'),p_data->>'unit') returning id into target;
    else raise exception 'This admin action is unavailable.' using errcode='22023';
  end case;
  if target is null then raise exception 'This record is unavailable.' using errcode='42501'; end if;
  insert into app_private.audit(company_id,actor_id,action,target_id) values(scope.company_id,auth.uid(),'admin.'||p_action,target);
  return target;
end $$;

create function app_private.field_visible(p_scope app_private.role_grants,p_record app_private.field_records)
returns boolean language sql stable set search_path = '' as $$
  select p_scope.company_id=p_record.company_id
    and (p_scope.site_id is null or p_scope.site_id=p_record.site_id)
    and case
      when p_record.kind='complaint' then
        p_scope.role='owner' or p_scope.id=p_record.actor_grant or
          (p_scope.role='site_manager' and p_record.target='SITE_MANAGER')
      when p_record.kind='progress' then p_scope.role in ('owner','site_manager','supervisor')
      else p_scope.role in ('owner','site_manager','supervisor') or p_scope.id=p_record.actor_grant
    end
$$;

create function public.field_history(p_grant uuid,p_kind text,p_before timestamptz default null,p_before_id uuid default null,p_number bigint default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant);
  return coalesce((
    select jsonb_agg((to_jsonb(r)-'actor_id'-'actor_grant'-'company_id') ||
      jsonb_build_object('own',r.actor_grant=scope.id,'siteName',s.name,'photos',
        coalesce((select jsonb_agg(p.path order by p.slot) from app_private.field_photos p join storage.objects o on o.bucket_id='field-evidence' and o.name=p.path where p.record_id=r.id),'[]'::jsonb))
      order by r.created_at desc,r.id desc)
    from (select f.* from app_private.field_records f where f.company_id=scope.company_id and f.kind=p_kind
      and app_private.field_visible(scope,f) and (p_number is null or f.number=p_number)
      and (p_before is null or (f.created_at,f.id)<(p_before,p_before_id))
      order by f.created_at desc,f.id desc limit 30) r
    left join app_private.sites s on s.id=r.site_id and s.company_id=r.company_id
  ),'[]'::jsonb);
end $$;

create function public.save_field_record(p_grant uuid,p_id uuid,p_kind text,p_site uuid,p_date date,p_text text,
  p_severity text default null,p_target text default null,p_slots text[] default '{}')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  scope app_private.role_grants;
  selected_site uuid;
  record app_private.field_records;
  requested_slot text;
begin
  scope := app_private.require_workspace(p_grant);
  if p_kind is null or p_kind not in ('progress','damage','complaint')
    or (p_kind='progress' and scope.role not in ('owner','site_manager','supervisor'))
    or (p_kind='damage' and scope.role not in ('owner','site_manager','supervisor','driver'))
    or (p_kind='complaint' and (scope.role='owner' or (scope.role='site_manager' and p_target is distinct from 'OWNER'))) then
    raise exception 'Your role cannot submit this record.' using errcode='42501';
  end if;
  selected_site := app_private.site_scope(scope,p_site,p_kind='complaint' and p_target='OWNER');
  if p_id is null or p_date is null or p_text is null or length(btrim(p_text)) not between 1 and 4000 then
    raise exception 'Enter details and a valid business date.' using errcode='22023';
  end if;
  if cardinality(p_slots)>0 and not (select photos_enabled from app_private.companies where id=scope.company_id) then
    raise exception 'Photos are disabled for this company.' using errcode='42501';
  end if;
  foreach requested_slot in array coalesce(p_slots,'{}') loop
    if requested_slot is null or (p_kind='progress' and requested_slot not in ('site','bill')) or (p_kind<>'progress' and requested_slot<>'evidence') then
      raise exception 'This photo slot is unavailable.' using errcode='22023';
    end if;
  end loop;
  perform pg_advisory_xact_lock(hashtextextended(p_id::text,2));
  select * into record from app_private.field_records where id=p_id;
  if record.id is not null then
    if record.actor_grant<>scope.id or record.company_id<>scope.company_id then
      raise exception 'This request is unavailable.' using errcode='42501';
    end if;
    if (record.kind,record.site_id,record.business_date,record.text,record.severity,record.target)
       is distinct from (p_kind,selected_site,p_date,btrim(p_text),p_severity,p_target)
      or (select coalesce(array_agg(p.slot order by p.slot),'{}') from app_private.field_photos p where p.record_id=p_id)
         is distinct from array(select distinct v from unnest(coalesce(p_slots,'{}')) v order by v) then
      raise exception 'The record was saved with different details.' using errcode='22023';
    end if;
  else
    perform app_private.check_business_date(scope,p_date);
    insert into app_private.field_records(id,company_id,site_id,kind,actor_id,actor_grant,business_date,text,severity,target)
    values(p_id,scope.company_id,selected_site,p_kind,auth.uid(),scope.id,p_date,btrim(p_text),p_severity,p_target);
    foreach requested_slot in array coalesce(p_slots,'{}') loop
      insert into app_private.field_photos values(p_id,requested_slot,scope.company_id||'/'||p_id||'/'||requested_slot||'.jpg',now())
        on conflict (record_id,slot) do nothing;
    end loop;
    insert into app_private.audit(company_id,actor_id,action,target_id) values(scope.company_id,auth.uid(),'field.'||p_kind,p_id);
    insert into app_private.notifications(company_id,grant_id,record_id,message)
      select scope.company_id,g.id,p_id,case p_kind when 'progress' then 'New site progress' when 'damage' then 'Damage reported' else 'New complaint' end
      from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
      where g.company_id=scope.company_id and g.active and m.active and g.user_id<>auth.uid()
        and (g.role='owner' or (g.role='site_manager' and g.site_id=selected_site and p_target is distinct from 'OWNER'))
      on conflict do nothing;
  end if;
  return jsonb_build_object('id',p_id,'photos',coalesce((select jsonb_object_agg(p.slot,p.path) from app_private.field_photos p where record_id=p_id),'{}'));
end $$;

create function public.field_decision(p_grant uuid,p_id uuid,p_status text,p_note text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare scope app_private.role_grants; record app_private.field_records;
begin
  scope := app_private.require_workspace(p_grant);
  select * into record from app_private.field_records where id=p_id for update;
  if record.id is null or not app_private.field_visible(scope,record) or record.kind='progress'
    or not (
      (p_status='WITHDRAWN' and record.kind='complaint' and record.actor_grant=scope.id)
      or (p_status='RESOLVED' and scope.role in ('owner','site_manager') and record.actor_grant<>scope.id
        and (record.kind='complaint' or length(btrim(p_note))>0))
    ) then raise exception 'This decision is unavailable.' using errcode='42501'; end if;
  if record.status=p_status and record.resolved_by=auth.uid()
    and record.resolution_note is not distinct from nullif(btrim(p_note),'') then return; end if;
  if record.status<>'OPEN' then raise exception 'This record has already been closed.' using errcode='23514'; end if;
  update app_private.field_records set status=p_status,resolution_note=nullif(btrim(p_note),''),
    resolved_by=auth.uid(),resolved_at=now() where id=p_id;
  insert into app_private.audit(company_id,actor_id,action,target_id) values(scope.company_id,auth.uid(),'field.'||lower(p_status),p_id);
  insert into app_private.notifications(company_id,grant_id,record_id,message)
    values(scope.company_id,record.actor_grant,p_id,case p_status when 'RESOLVED' then 'Your report was resolved' else 'Complaint withdrawn' end)
    on conflict do nothing;
end $$;

create function public.field_notifications(p_grant uuid,p_read uuid default null) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant);
  if p_read is not null then
    update app_private.notifications set read_at=coalesce(read_at,now()) where id=p_read and grant_id=scope.id;
  end if;
  return coalesce((select jsonb_agg(to_jsonb(n)-'company_id'-'grant_id' order by n.created_at desc,n.id desc)
    from (select * from app_private.notifications where grant_id=scope.id order by created_at desc,id desc limit 40) n),'[]');
end $$;

create function public.material_history(p_grant uuid,p_site uuid,p_before timestamptz default null,p_before_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants; current_site uuid;
begin
  scope := app_private.require_workspace(p_grant,array['owner','site_manager','supervisor']::public.workspace_role[]);
  current_site := app_private.site_scope(scope,p_site);
  return jsonb_build_object(
    'rows',coalesce((select jsonb_agg((to_jsonb(t)-'actor_id'-'company_id')||jsonb_build_object('name',m.name,'unit',m.unit)
      order by t.created_at desc,t.id desc)
      from (select a.* from app_private.material_movements a where a.company_id=scope.company_id and a.site_id=current_site
        and (p_before is null or (a.created_at,a.id)<(p_before,p_before_id)) order by a.created_at desc,a.id desc limit 30) t
      join app_private.materials m on m.company_id=t.company_id and m.id=t.material_id),'[]'),
    'incoming',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'name',m.name,'quantity',d.quantity,'unit',m.unit,'sourceSite',d.site_id))
      from app_private.material_movements d join app_private.materials m on m.company_id=d.company_id and m.id=d.material_id
      where d.company_id=scope.company_id and d.kind='DISPATCH' and d.counterpart_site_id=current_site
      and not exists(select 1 from app_private.material_movements r where r.dispatch_id=d.id)),'[]'),
    'balances',coalesce((select jsonb_agg(to_jsonb(b) order by b.name,b.id)
      from (select m.id,m.name,m.unit,sum(case when t.kind in ('IN','RECEIVE') then t.quantity else -t.quantity end) as quantity
      from app_private.material_movements t join app_private.materials m on m.company_id=t.company_id and m.id=t.material_id
      where t.company_id=scope.company_id and t.site_id=current_site group by m.id) b),'[]')
  );
end $$;

create function public.save_material_movement(p_grant uuid,p_id uuid,p_site uuid,p_kind text,p_material uuid,p_quantity numeric,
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

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('field-evidence','field-evidence',false,2097152,array['image/jpeg']);

create function app_private.evidence_allowed(p_path text,p_write boolean)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants; record app_private.field_records; grant_header text;
begin
  grant_header := (nullif(current_setting('request.headers',true),'')::jsonb)->>'x-workspace-grant';
  if grant_header is null then return false; end if;
  scope := app_private.require_workspace(grant_header::uuid);
  select r.* into record from app_private.field_photos p join app_private.field_records r on r.id=p.record_id where p.path=p_path;
  if record.id is null then return false; end if;
  if p_write then
    return record.actor_grant=scope.id and record.status='OPEN'
       and (select photos_enabled from app_private.companies where id=scope.company_id);
  end if;
  return app_private.field_visible(scope,record);
exception when invalid_text_representation or insufficient_privilege then return false;
end $$;
grant usage on schema app_private to authenticated;
revoke execute on all functions in schema app_private from public, anon, authenticated;
grant execute on function app_private.evidence_allowed(text,boolean) to authenticated;

create policy field_evidence_read on storage.objects for select to authenticated
  using(bucket_id='field-evidence' and app_private.evidence_allowed(name,false));
create policy field_evidence_upload on storage.objects for insert to authenticated
  with check(bucket_id='field-evidence' and app_private.evidence_allowed(name,true));
create policy field_evidence_replace on storage.objects for update to authenticated
  using(bucket_id='field-evidence' and app_private.evidence_allowed(name,true))
  with check(bucket_id='field-evidence' and app_private.evidence_allowed(name,true));

revoke all on function public.field_bootstrap(uuid,uuid),public.company_admin_snapshot(uuid),public.company_admin_save(uuid,text,jsonb),
  public.field_history(uuid,text,timestamptz,uuid,bigint),public.save_field_record(uuid,uuid,text,uuid,date,text,text,text,text[]),
  public.field_decision(uuid,uuid,text,text),public.field_notifications(uuid,uuid),public.material_history(uuid,uuid,timestamptz,uuid),
  public.save_material_movement(uuid,uuid,uuid,text,uuid,numeric,date,uuid,uuid,text) from public,anon;
grant execute on function public.field_bootstrap(uuid,uuid),public.company_admin_snapshot(uuid),public.company_admin_save(uuid,text,jsonb),
  public.field_history(uuid,text,timestamptz,uuid,bigint),public.save_field_record(uuid,uuid,text,uuid,date,text,text,text,text[]),
  public.field_decision(uuid,uuid,text,text),public.field_notifications(uuid,uuid),public.material_history(uuid,uuid,timestamptz,uuid),
  public.save_material_movement(uuid,uuid,uuid,text,uuid,numeric,date,uuid,uuid,text) to authenticated;

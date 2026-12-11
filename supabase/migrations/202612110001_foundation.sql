create schema app_private;
create extension if not exists pgcrypto with schema extensions;
create type public.workspace_role as enum ('owner','site_manager','accountant','supervisor','driver','worker');

create table app_private.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(btrim(name)) between 2 and 100),
  created_at timestamptz not null default now()
);
create table app_private.sites (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references app_private.companies,
  name text not null check (length(btrim(name)) between 2 and 100),
  active boolean not null default true,
  unique (company_id, id)
);
create table app_private.memberships (
  company_id uuid not null references app_private.companies,
  user_id uuid not null references auth.users,
  active boolean not null default true,
  primary key (company_id, user_id)
);
create table app_private.role_grants (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  user_id uuid not null,
  role public.workspace_role not null,
  site_id uuid,
  active boolean not null default true,
  foreign key (company_id, user_id) references app_private.memberships,
  foreign key (company_id, site_id) references app_private.sites (company_id, id),
  unique nulls not distinct (company_id, user_id, role, site_id),
  check (
    (role = 'owner' and site_id is null)
    or role = 'accountant'
    or (role in ('site_manager','supervisor','driver','worker') and site_id is not null)
  )
);
create index role_grants_user_idx on app_private.role_grants (user_id) where active;
create table app_private.audit (
  id bigint generated always as identity primary key,
  company_id uuid not null references app_private.companies,
  actor_id uuid not null references auth.users,
  action text not null,
  target_id uuid,
  created_at timestamptz not null default now()
);
create table app_private.company_operations (
  user_id uuid not null references auth.users,
  operation_id uuid not null,
  company_id uuid not null references app_private.companies,
  request_name text not null,
  primary key (user_id, operation_id)
);
create table app_private.invites (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references app_private.companies,
  email text not null check (email = lower(btrim(email)) and length(email) <= 254),
  role public.workspace_role not null check (role <> 'owner'),
  site_id uuid,
  token_hash bytea not null unique,
  invited_by uuid not null references auth.users,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  accepted_at timestamptz,
  accepted_by uuid references auth.users,
  foreign key (company_id, site_id) references app_private.sites (company_id, id),
  check (role = 'accountant' or site_id is not null)
);
create unique index invites_pending_scope on app_private.invites
  (company_id, email, role, site_id) nulls not distinct where accepted_at is null and revoked_at is null;

alter table app_private.companies enable row level security;
alter table app_private.sites enable row level security;
alter table app_private.memberships enable row level security;
alter table app_private.role_grants enable row level security;
alter table app_private.audit enable row level security;
alter table app_private.company_operations enable row level security;
alter table app_private.invites enable row level security;
revoke all on schema app_private from public, anon, authenticated;

create function app_private.verified_email() returns text
language sql stable set search_path = '' as $$
  select lower(u.email) from auth.users u where u.id = auth.uid() and u.email_confirmed_at is not null
$$;

create function app_private.require_workspace(p_grant uuid, p_roles public.workspace_role[] default null)
returns app_private.role_grants language plpgsql stable set search_path = '' as $$
declare result app_private.role_grants;
begin
  select g.* into result
  from app_private.role_grants g
  join app_private.memberships m using (company_id, user_id)
  left join app_private.sites s on s.id = g.site_id and s.company_id = g.company_id
  where g.id = p_grant and g.user_id = auth.uid() and g.active and m.active
    and (g.site_id is null or s.active)
    and (p_roles is null or g.role = any(p_roles));
  if result.id is null or app_private.verified_email() is null then
    raise exception 'This workspace is unavailable.' using errcode = '42501';
  end if;
  return result;
end $$;

create function public.workspaces()
returns table (grant_id uuid, company_id uuid, company_name text, role public.workspace_role, site_id uuid, site_name text)
language sql stable security definer set search_path = '' as $$
  select g.id, g.company_id, c.name, g.role, g.site_id, s.name
  from app_private.role_grants g
  join app_private.memberships m using (company_id, user_id)
  join app_private.companies c on c.id = g.company_id
  left join app_private.sites s on s.id = g.site_id and s.company_id = g.company_id
  where g.user_id = auth.uid() and g.active and m.active and (g.site_id is null or s.active)
    and app_private.verified_email() is not null
  order by c.name, g.company_id, g.role, s.name, g.id
$$;

create function public.workspace_home(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant);
  return jsonb_build_object(
    'companyName', (select name from app_private.companies where id = scope.company_id),
    'role', scope.role,
    'siteName', (select name from app_private.sites where id = scope.site_id)
  );
end $$;

create function public.create_company(p_name text, p_operation uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  actor uuid := auth.uid();
  clean_name text := btrim(p_name);
  company uuid;
  existing_name text;
  grant_id uuid;
begin
  if app_private.verified_email() is null then
    raise exception 'Verify your email first.' using errcode = '42501';
  end if;
  if clean_name is null or length(clean_name) not between 2 and 100 or p_operation is null then
    raise exception 'Enter a company name between 2 and 100 characters.' using errcode = '22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(actor::text || ':' || p_operation::text, 0));
  select company_id, request_name into company, existing_name
    from app_private.company_operations where user_id = actor and operation_id = p_operation;
  if company is not null then
    if existing_name <> clean_name then
      raise exception 'This saved request belongs to another company name.' using errcode = '22023';
    end if;
    select g.id into grant_id from app_private.role_grants g where g.user_id = actor and g.company_id = company and g.role = 'owner';
    perform app_private.require_workspace(grant_id, array['owner'::public.workspace_role]);
    return grant_id;
  end if;
  insert into app_private.companies(name) values (clean_name) returning id into company;
  insert into app_private.memberships(company_id,user_id) values (company,actor);
  insert into app_private.role_grants(company_id,user_id,role) values (company,actor,'owner') returning id into grant_id;
  insert into app_private.company_operations values (actor,p_operation,company,clean_name);
  insert into app_private.audit(company_id,actor_id,action,target_id) values (company,actor,'company.created',company);
  return grant_id;
end $$;

create function public.invite_sites(p_grant uuid) returns table(id uuid, name text)
language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  return query select s.id, s.name from app_private.sites s where s.company_id = scope.company_id and s.active order by s.name, s.id;
end $$;

create function public.create_invite(p_grant uuid, p_email text, p_role public.workspace_role, p_site uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  scope app_private.role_grants;
  email_address text := lower(btrim(p_email));
  token text := encode(extensions.gen_random_bytes(32),'hex');
  invite_id uuid;
begin
  scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  if email_address is null or email_address !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or length(email_address) > 254 or p_role is null or p_role = 'owner'
    or (p_role <> 'accountant' and p_site is null) then
    raise exception 'Enter a valid staff email, role and site.' using errcode = '22023';
  end if;
  if p_site is not null and not exists (
    select 1 from app_private.sites s where s.id = p_site and s.company_id = scope.company_id and s.active
  ) then
    raise exception 'This site is unavailable.' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(concat_ws(':',scope.company_id,email_address,p_role,p_site),1));
  update app_private.invites set revoked_at = now() where company_id = scope.company_id and email = email_address
    and role = p_role and site_id is not distinct from p_site and accepted_at is null and revoked_at is null;
  insert into app_private.invites(company_id,email,role,site_id,token_hash,invited_by,expires_at)
    values(scope.company_id,email_address,p_role,p_site,extensions.digest(token,'sha256'),auth.uid(),now()+interval '7 days')
    returning id into invite_id;
  insert into app_private.audit(company_id,actor_id,action,target_id) values (scope.company_id,auth.uid(),'invite.created',invite_id);
  return jsonb_build_object('id',invite_id,'token',token,'email',email_address);
end $$;

create function app_private.eligible_invite(p_token text) returns app_private.invites
language plpgsql stable set search_path = '' as $$
declare result app_private.invites;
begin
  if p_token ~ '^[0-9a-f]{64}$' then
    select i.* into result from app_private.invites i
    where i.token_hash = extensions.digest(p_token,'sha256')
      and i.email = app_private.verified_email()
      and i.revoked_at is null and i.expires_at > now()
      and (i.accepted_at is null or i.accepted_by = auth.uid())
      and (i.site_id is null or exists (
        select 1 from app_private.sites s where s.id = i.site_id and s.company_id = i.company_id and s.active
      ));
  end if;
  if result.id is null then
    raise exception 'This invitation is unavailable for your account.' using errcode = '42501';
  end if;
  return result;
end $$;

create function public.review_invite(p_token text) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare invitation app_private.invites;
begin
  invitation := app_private.eligible_invite(p_token);
  return jsonb_build_object(
    'companyName',(select name from app_private.companies where id = invitation.company_id),
    'siteName',(select name from app_private.sites where id = invitation.site_id),
    'role',invitation.role
  );
end $$;

create function public.accept_invite(p_token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  invitation app_private.invites;
  actor uuid := auth.uid();
  grant_id uuid;
begin
  invitation := app_private.eligible_invite(p_token);
  perform 1 from app_private.invites where id = invitation.id for update;
  invitation := app_private.eligible_invite(p_token);
  if invitation.accepted_at is null then
    insert into app_private.memberships(company_id,user_id) values (invitation.company_id,actor)
      on conflict do nothing;
    if not exists (select 1 from app_private.memberships where company_id = invitation.company_id and user_id = actor and active) then
      raise exception 'An administrator must restore your access.' using errcode = '42501';
    end if;
    insert into app_private.role_grants(company_id,user_id,role,site_id)
      values (invitation.company_id,actor,invitation.role,invitation.site_id) on conflict do nothing;
    update app_private.invites set accepted_at = now(), accepted_by = actor where id = invitation.id;
    insert into app_private.audit(company_id,actor_id,action,target_id) values (invitation.company_id,actor,'invite.accepted',invitation.id);
  end if;
  select id into grant_id from app_private.role_grants
    where company_id = invitation.company_id and user_id = actor and role = invitation.role
      and site_id is not distinct from invitation.site_id;
  perform app_private.require_workspace(grant_id);
  return grant_id;
end $$;

revoke all on function public.workspaces(), public.workspace_home(uuid), public.create_company(text,uuid),
  public.invite_sites(uuid), public.create_invite(uuid,text,public.workspace_role,uuid),
  public.review_invite(text), public.accept_invite(text) from public, anon;
grant execute on function public.workspaces(), public.workspace_home(uuid), public.create_company(text,uuid),
  public.invite_sites(uuid), public.create_invite(uuid,text,public.workspace_role,uuid),
  public.review_invite(text), public.accept_invite(text) to authenticated;

create function public.create_first_site(p_grant uuid, p_name text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare scope app_private.role_grants; site uuid;
begin
  scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  perform 1 from app_private.companies where id = scope.company_id for update;
  if exists (select 1 from app_private.sites where company_id = scope.company_id) then
    raise exception 'The first site has already been set up.' using errcode = '22023';
  end if;
  insert into app_private.sites(company_id,name) values (scope.company_id,btrim(p_name)) returning id into site;
  insert into app_private.audit(company_id,actor_id,action,target_id) values (scope.company_id,auth.uid(),'site.created',site);
  return site;
end $$;
revoke all on function public.create_first_site(uuid,text) from public, anon;
grant execute on function public.create_first_site(uuid,text) to authenticated;

alter table app_private.companies add column username text;
update app_private.companies
set username='company-'||replace(id::text,'-','')
where username is null;
alter table app_private.companies alter column username set not null;
alter table app_private.companies add constraint companies_username_format
  check (username=lower(btrim(username)) and username ~ '^[a-z0-9][a-z0-9-]{1,62}[a-z0-9]$');
create unique index companies_username_unique on app_private.companies(username);

alter table app_private.company_operations add column request_username text;
update app_private.company_operations o set request_username=c.username
from app_private.companies c where c.id=o.company_id and o.request_username is null;
alter table app_private.company_operations alter column request_username set not null;

create or replace function app_private.create_company(p_name text,p_operation uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare
  handle text;
begin
  if p_operation is null then raise exception 'This company request is invalid.' using errcode='22023'; end if;
  select request_username into handle from app_private.company_operations
    where user_id=auth.uid() and operation_id=p_operation;
  if handle is null then handle:='company-'||replace(p_operation::text,'-',''); end if;
  return app_private.create_company(p_name,handle,p_operation);
end $$;

create function app_private.create_company(p_name text,p_username text,p_operation uuid) returns uuid
language plpgsql security definer set search_path='' as $$
declare
  actor uuid:=auth.uid();
  clean_name text:=btrim(p_name);
  clean_username text:=lower(btrim(p_username));
  company uuid;
  existing_name text;
  existing_username text;
  grant_id uuid;
begin
  if app_private.verified_email() is null then
    raise exception 'Verify your email first.' using errcode='42501';
  end if;
  if clean_name is null or length(clean_name) not between 2 and 100
    or clean_username is null or clean_username !~ '^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$'
    or p_operation is null then
    raise exception 'Enter a company name and a username with 3 to 32 lowercase letters, numbers or hyphens.' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(actor::text||':'||p_operation::text,0));
  select company_id,request_name,request_username into company,existing_name,existing_username
    from app_private.company_operations where user_id=actor and operation_id=p_operation;
  if company is not null then
    if existing_name is distinct from clean_name or existing_username is distinct from clean_username then
      raise exception 'This saved request belongs to different company details.' using errcode='22023';
    end if;
    select g.id into grant_id from app_private.role_grants g
      where g.user_id=actor and g.company_id=company and g.role='owner';
    perform app_private.require_workspace(grant_id,array['owner'::public.workspace_role]);
    return grant_id;
  end if;
  perform pg_advisory_xact_lock(hashtextextended('company-username:'||clean_username,1));
  if exists(select 1 from app_private.companies c where c.username=clean_username) then
    raise exception 'That company username is already taken. Try another.' using errcode='23505',constraint='companies_username_unique';
  end if;
  insert into app_private.companies(name,username) values(clean_name,clean_username) returning id into company;
  insert into app_private.memberships(company_id,user_id) values(company,actor);
  insert into app_private.role_grants(company_id,user_id,role) values(company,actor,'owner') returning id into grant_id;
  insert into app_private.company_operations(user_id,operation_id,company_id,request_name,request_username)
    values(actor,p_operation,company,clean_name,clean_username);
  insert into app_private.audit(company_id,actor_id,action,target_id) values(company,actor,'company.created',company);
  return grant_id;
end $$;
revoke all on function app_private.create_company(text,text,uuid) from public,anon,authenticated;

create or replace function public.create_company(p_name text,p_username text,p_operation uuid) returns uuid
language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to create a company.' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,12));
  return app_private.create_company(p_name,p_username,p_operation);
end $$;
revoke all on function public.create_company(text,text,uuid) from public,anon;
grant execute on function public.create_company(text,text,uuid) to authenticated;

drop function public.workspaces();
create function public.workspaces()
returns table (grant_id uuid,company_id uuid,company_name text,company_username text,role public.workspace_role,site_id uuid,site_name text)
language sql stable security definer set search_path='' as $$
  select g.id,g.company_id,c.name,c.username,g.role,g.site_id,s.name
  from app_private.role_grants g
  join app_private.memberships m using(company_id,user_id)
  join app_private.companies c on c.id=g.company_id
  left join app_private.sites s on s.id=g.site_id and s.company_id=g.company_id
  where g.user_id=auth.uid() and g.active and m.active and (g.site_id is null or s.active)
    and app_private.verified_email() is not null
  order by c.name,c.username,g.role,s.name,g.id
$$;
revoke all on function public.workspaces() from public,anon;
grant execute on function public.workspaces() to authenticated;

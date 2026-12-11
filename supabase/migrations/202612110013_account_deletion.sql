create table app_private.account_deletion_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users on delete set null,
  email text,
  source text not null check(source in ('app','web')),
  status text not null check(status in ('pending','awaiting_verification','completed','cancelled')),
  requested_at timestamptz not null default now(),
  check (source='app' or email is not null or status in ('cancelled','completed'))
);
create unique index active_account_deletion on app_private.account_deletion_requests(user_id)
  where user_id is not null and status='pending';
create index email_account_deletion on app_private.account_deletion_requests(email,requested_at desc) where source='web';
alter table app_private.account_deletion_requests enable row level security;

create or replace function app_private.verified_email() returns text
language sql stable set search_path='' as $$
  select lower(u.email) from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null
    and not exists(select 1 from app_private.account_deletion_requests r where r.user_id=u.id and r.status='pending')
$$;

create function public.enqueue_account_deletion(p_user uuid,p_email text default null) returns uuid
language plpgsql security definer set search_path='' as $$
declare result uuid; company uuid; email_address text:=lower(btrim(p_email));
begin
  if p_user is null then
    if email_address is null or length(email_address)>254 or email_address !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
      raise exception 'Enter a valid email address.' using errcode='22023';
    end if;
    perform pg_advisory_xact_lock(hashtextextended('public-account-deletion',12));
    select r.id into result from app_private.account_deletion_requests r where r.email=email_address and r.source='web'
      and r.status='awaiting_verification' and r.requested_at>now()-interval '1 day' order by r.requested_at desc limit 1;
    if result is not null then return result; end if;
    if (select count(*) from app_private.account_deletion_requests r where r.source='web' and r.requested_at>now()-interval '1 hour')>=30 then
      raise exception 'Please try again later.' using errcode='54000';
    end if;
    insert into app_private.account_deletion_requests(email,source,status)
    values(email_address,'web','awaiting_verification') returning id into result;
    return result;
  end if;

  if not exists(select 1 from auth.users where id=p_user) then raise exception 'This account is unavailable.' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_user::text,12));
  select r.id into result from app_private.account_deletion_requests r where r.user_id=p_user and r.status='pending';
  if result is not null then return result; end if;

  for company in
    select g.company_id from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
    where g.user_id=p_user and g.role='owner' and g.active and m.active order by g.company_id
  loop
    perform 1 from app_private.companies c where c.id=company for update;
    if not exists(select 1 from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
      where g.company_id=company and g.role='owner' and g.active and m.active and g.user_id<>p_user
        and not exists(select 1 from app_private.account_deletion_requests r where r.user_id=g.user_id and r.status='pending')) then
      raise exception 'Transfer company ownership to another active Owner before requesting deletion.' using errcode='23514';
    end if;
  end loop;

  insert into app_private.account_deletion_requests(user_id,source,status) values(p_user,'app','pending') returning id into result;
  return result;
end $$;

create function public.my_account_deletion() returns uuid
language sql stable security definer set search_path='' as $$
  select id from app_private.account_deletion_requests where user_id=auth.uid() and status='pending' limit 1
$$;

revoke all on function public.enqueue_account_deletion(uuid,text) from public,anon,authenticated;
grant execute on function public.enqueue_account_deletion(uuid,text) to service_role;
revoke all on function public.my_account_deletion() from public,anon;
grant execute on function public.my_account_deletion() to authenticated;

alter function public.create_company(text,uuid) set schema app_private;
revoke all on function app_private.create_company(text,uuid) from public,anon,authenticated;
create function public.create_company(p_name text,p_operation uuid) returns uuid
language plpgsql security definer set search_path='' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to create a company.' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,12));
  return app_private.create_company(p_name,p_operation);
end $$;
revoke all on function public.create_company(text,uuid) from public,anon;
grant execute on function public.create_company(text,uuid) to authenticated;

create function app_private.protect_owner_with_deletion() returns trigger language plpgsql set search_path='' as $$
begin
  if old.role='owner' and old.active and (not new.active or new.role<>'owner') then
    if not exists (
      select 1 from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
      where g.company_id=old.company_id and g.id<>old.id and g.role='owner' and g.active and m.active
        and not exists(select 1 from app_private.account_deletion_requests r where r.user_id=g.user_id and r.status='pending')
    ) then raise exception 'Keep an active Owner who is not pending account deletion.' using errcode='23514'; end if;
  end if;
  return new;
end $$;
create trigger protect_owner_with_deletion before update of active,role on app_private.role_grants
  for each row execute function app_private.protect_owner_with_deletion();
revoke all on function app_private.protect_owner_with_deletion() from public,anon,authenticated;

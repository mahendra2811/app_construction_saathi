alter table app_private.invites
  add column if not exists person_id uuid references app_private.people(id);

alter table app_private.people
  add constraint people_email_required_valid
  check (
    email is not null
    and email = lower(btrim(email))
    and email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
  ) not valid;

create table app_private.temporary_password_guards (
  user_id uuid primary key references auth.users(id) on delete cascade,
  company_id uuid not null references app_private.companies(id),
  person_id uuid not null references app_private.people(id),
  must_change boolean not null default true,
  changed_at timestamptz not null default now(),
  changed_by uuid references auth.users(id)
);
alter table app_private.temporary_password_guards enable row level security;
revoke all on app_private.temporary_password_guards from public, anon, authenticated;

create or replace function app_private.verified_email() returns text
language sql stable set search_path = '' as $$
  select lower(u.email)
  from auth.users u
  where u.id = auth.uid()
    and u.email_confirmed_at is not null
    and coalesce(auth.jwt() -> 'app_metadata' ->> 'force_password_change', 'false') <> 'true'
    and not exists (
      select 1 from app_private.temporary_password_guards g
      where g.user_id = u.id
        and (
          g.must_change
          or to_timestamp((auth.jwt() ->> 'iat')::double precision) <= g.changed_at
        )
    )
$$;

create or replace function public.workspaces()
returns table (
  grant_id uuid,
  company_id uuid,
  company_name text,
  company_username text,
  role public.workspace_role,
  site_id uuid,
  site_name text
)
language sql stable security definer set search_path = '' as $$
  select g.id, g.company_id, c.name, c.username, g.role, g.site_id, s.name
  from app_private.role_grants g
  join app_private.memberships m using (company_id, user_id)
  join app_private.companies c on c.id = g.company_id
  left join app_private.sites s on s.id = g.site_id and s.company_id = g.company_id
  where g.user_id = auth.uid() and g.active and m.active and (g.site_id is null or s.active)
    and app_private.verified_email() is not null
  order by c.name, c.username, g.role, s.name, g.id
$$;
revoke all on function public.workspaces() from public, anon;
grant execute on function public.workspaces() to authenticated;

create function public.save_staff_and_invite(
  p_grant uuid,
  p_operation uuid,
  p_person jsonb,
  p_role public.workspace_role,
  p_access_site uuid
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  scope app_private.role_grants;
  person_id uuid;
  person_email text;
  invite_data jsonb;
begin
  scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  if p_person is null or jsonb_typeof(p_person) is distinct from 'object' then
    raise exception 'Enter valid staff details.' using errcode = '22023';
  end if;
  person_email := lower(btrim(p_person ->> 'email'));
  if person_email is null or person_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or length(person_email) > 254 then
    raise exception 'Enter a valid staff email address.' using errcode = '22023';
  end if;
  if nullif(btrim(p_person ->> 'phone'), '') is null
    or length(btrim(p_person ->> 'phone')) not between 8 and 16
    or btrim(p_person ->> 'phone') !~ '^\+?[0-9]+$'
    or nullif(btrim(p_person ->> 'name'), '') is null then
    raise exception 'Enter the staff name and phone number.' using errcode = '22023';
  end if;
  if p_person ->> 'siteId' is null or p_person ->> 'siteId' = '' then
    raise exception 'Choose the staff member’s work site.' using errcode = '22023';
  end if;
  perform app_private.site_scope(scope, (p_person ->> 'siteId')::uuid);
  person_id := public.save_member_form(
    p_grant,
    p_operation,
    p_person || jsonb_build_object('email', person_email)
  );
  if not exists (
    select 1 from app_private.people p
    where p.id = person_id and p.company_id = scope.company_id
      and p.email = person_email and p.site_id = (p_person ->> 'siteId')::uuid
  ) then
    raise exception 'The staff record does not match the invitation details.' using errcode = '22023';
  end if;

  invite_data := public.create_invite(p_grant, person_email, p_role, p_access_site);
  update app_private.invites
    set person_id = save_staff_and_invite.person_id
    where id = (invite_data ->> 'id')::uuid and company_id = scope.company_id;
  return invite_data || jsonb_build_object('person_id', person_id, 'company_id', scope.company_id);
end $$;

create or replace function public.accept_invite(p_token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  invitation app_private.invites;
  actor uuid := auth.uid();
  grant_id uuid;
  linked_person uuid;
begin
  invitation := app_private.eligible_invite(p_token);
  perform 1 from app_private.invites where id = invitation.id for update;
  invitation := app_private.eligible_invite(p_token);
  if invitation.accepted_at is null then
    insert into app_private.memberships(company_id, user_id) values (invitation.company_id, actor)
      on conflict do nothing;
    if not exists (
      select 1 from app_private.memberships
      where company_id = invitation.company_id and user_id = actor and active
    ) then
      raise exception 'An administrator must restore your access.' using errcode = '42501';
    end if;
    insert into app_private.role_grants(company_id, user_id, role, site_id)
      values (invitation.company_id, actor, invitation.role, invitation.site_id) on conflict do nothing;
    if invitation.person_id is not null then
      perform pg_advisory_xact_lock(hashtextextended(invitation.company_id || ':' || actor, 4));
      if exists (
        select 1 from app_private.people p
        where p.company_id = invitation.company_id and p.user_id = actor
          and p.active and p.id <> invitation.person_id
      ) then
        raise exception 'This login is already linked to another staff record.' using errcode = '23505';
      end if;
      update app_private.people p set user_id = actor
      where p.id = invitation.person_id and p.company_id = invitation.company_id
        and p.email = invitation.email and p.active and (p.user_id is null or p.user_id = actor)
      returning p.id into linked_person;
      if linked_person is null then
        raise exception 'This staff record cannot be linked to the invited login.' using errcode = '42501';
      end if;
    end if;
    update app_private.invites set accepted_at = now(), accepted_by = actor where id = invitation.id;
    insert into app_private.audit(company_id, actor_id, action, target_id)
      values (invitation.company_id, actor, 'invite.accepted', invitation.id);
  end if;
  select id into grant_id from app_private.role_grants
  where company_id = invitation.company_id and user_id = actor
    and role = invitation.role and site_id is not distinct from invitation.site_id;
  perform app_private.require_workspace(grant_id);
  return grant_id;
end $$;

create or replace function public.accept_company_invite(p_invite uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  invitation app_private.invites;
  actor uuid := auth.uid();
  grant_id uuid;
  linked_person uuid;
begin
  if actor is null or app_private.verified_email() is null then
    raise exception 'Sign in with a verified email to accept this invitation.' using errcode = '42501';
  end if;
  select i.* into invitation
  from app_private.invites i
  where i.id = p_invite and i.email = app_private.verified_email()
    and i.accepted_at is null and i.revoked_at is null and i.expires_at > now()
    and (i.site_id is null or exists (
      select 1 from app_private.sites s where s.id = i.site_id
        and s.company_id = i.company_id and s.active
    ))
  for update;
  if invitation.id is null then
    raise exception 'This invitation is unavailable for your account.' using errcode = '42501';
  end if;
  insert into app_private.memberships(company_id, user_id) values (invitation.company_id, actor)
    on conflict do nothing;
  if not exists (
    select 1 from app_private.memberships m
    where m.company_id = invitation.company_id and m.user_id = actor and m.active
  ) then
    raise exception 'An administrator must restore your access.' using errcode = '42501';
  end if;
  insert into app_private.role_grants(company_id, user_id, role, site_id)
    values (invitation.company_id, actor, invitation.role, invitation.site_id) on conflict do nothing;
  if invitation.person_id is not null then
    perform pg_advisory_xact_lock(hashtextextended(invitation.company_id || ':' || actor, 4));
    if exists (
      select 1 from app_private.people p
      where p.company_id = invitation.company_id and p.user_id = actor
        and p.active and p.id <> invitation.person_id
    ) then
      raise exception 'This login is already linked to another staff record.' using errcode = '23505';
    end if;
    update app_private.people p set user_id = actor
    where p.id = invitation.person_id and p.company_id = invitation.company_id
      and p.email = invitation.email and p.active and (p.user_id is null or p.user_id = actor)
    returning p.id into linked_person;
    if linked_person is null then
      raise exception 'This staff record cannot be linked to the invited login.' using errcode = '42501';
    end if;
  end if;
  update app_private.invites set accepted_at = now(), accepted_by = actor where id = invitation.id;
  insert into app_private.audit(company_id, actor_id, action, target_id)
    values (invitation.company_id, actor, 'invite.accepted', invitation.id);
  select g.id into grant_id from app_private.role_grants g
  where g.company_id = invitation.company_id and g.user_id = actor
    and g.role = invitation.role and g.site_id is not distinct from invitation.site_id;
  perform app_private.require_workspace(grant_id);
  return grant_id;
end $$;

create function public.service_find_auth_user(p_email text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare found_user uuid;
begin
  if auth.role() <> 'service_role' then
    raise exception 'Service access required.' using errcode = '42501';
  end if;
  select u.id into found_user from auth.users u where lower(u.email) = lower(btrim(p_email));
  return found_user;
end $$;

create function public.service_set_temporary_password_guard(
  p_user uuid,
  p_company uuid,
  p_person uuid,
  p_actor uuid,
  p_required boolean
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.role() <> 'service_role' then
    raise exception 'Service access required.' using errcode = '42501';
  end if;
  if p_required then
    insert into app_private.temporary_password_guards(user_id, company_id, person_id, must_change, changed_at, changed_by)
    values (p_user, p_company, p_person, true, clock_timestamp(), p_actor)
    on conflict (user_id) do update set company_id = excluded.company_id,
      person_id = excluded.person_id, must_change = true,
      changed_at = excluded.changed_at, changed_by = excluded.changed_by;
  else
    update app_private.temporary_password_guards
      set must_change = false, changed_at = clock_timestamp(), changed_by = p_actor
      where user_id = p_user and company_id = p_company and person_id = p_person;
    if not found then raise exception 'Temporary password state is unavailable.' using errcode = '42501'; end if;
  end if;
end $$;

create function public.service_log_temporary_password(p_company uuid, p_person uuid, p_actor uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.role() <> 'service_role' then
    raise exception 'Service access required.' using errcode = '42501';
  end if;
  insert into app_private.audit(company_id, actor_id, action, target_id)
  values (p_company, p_actor, 'person.temporary_password_issued', p_person);
end $$;

create function public.service_complete_temporary_password_guard(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.role() <> 'service_role' then
    raise exception 'Service access required.' using errcode = '42501';
  end if;
  update app_private.temporary_password_guards
    set must_change = false, changed_at = clock_timestamp(), changed_by = p_user
    where user_id = p_user;
  if not found then raise exception 'Temporary password state is unavailable.' using errcode = '42501'; end if;
end $$;

revoke all on function public.save_staff_and_invite(uuid,uuid,jsonb,public.workspace_role,uuid),
  public.service_find_auth_user(text),
  public.service_set_temporary_password_guard(uuid,uuid,uuid,uuid,boolean),
  public.service_log_temporary_password(uuid,uuid,uuid),
  public.service_complete_temporary_password_guard(uuid)
  from public, anon;
grant execute on function public.save_staff_and_invite(uuid,uuid,jsonb,public.workspace_role,uuid)
  to authenticated;
grant execute on function public.service_find_auth_user(text),
  public.service_set_temporary_password_guard(uuid,uuid,uuid,uuid,boolean),
  public.service_log_temporary_password(uuid,uuid,uuid),
  public.service_complete_temporary_password_guard(uuid)
  to service_role;

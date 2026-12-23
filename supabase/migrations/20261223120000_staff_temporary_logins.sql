-- Owners add staff with a temporary password instead of an emailed link.
--
-- The Owner chooses the email and briefly knows the password, so neither proves who the person is:
--   * company data stays closed until the password is changed (existing guard in verified_email);
--   * an Owner can never set a password for an account that already existed;
--   * the login works only in that company until the person confirms the email with a code and
--     sets a new password. This stops an Owner holding a login that later joins another company.

alter table app_private.temporary_password_guards
  add column expires_at timestamptz,
  add column invite_id uuid references app_private.invites(id),
  add column email_proven_at timestamptz;

-- True unless this login still belongs to one company because its email is unconfirmed.
create function app_private.may_join_company(p_company uuid) returns boolean
language sql stable set search_path = '' as $$
  select not exists (
    select 1 from app_private.temporary_password_guards g
    where g.user_id = auth.uid() and g.email_proven_at is null
      and g.company_id is distinct from p_company
  )
$$;
revoke all on function app_private.may_join_company(uuid) from public, anon, authenticated;

-- An existing person keeps their own work site. The form's site now sets access only, and the
-- skill is left alone when the form does not send one.
create or replace function public.save_staff_and_invite(
  p_grant uuid, p_operation uuid, p_person jsonb,
  p_role public.workspace_role, p_access_site uuid
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_scope app_private.role_grants;
  v_person app_private.people;
  v_person_id uuid;
  v_input_id uuid;
  v_site uuid;
  v_email text;
  v_name text;
  v_phone text;
  v_invite jsonb;
begin
  v_scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  if p_person is null or jsonb_typeof(p_person) is distinct from 'object' then
    raise exception 'Enter valid staff details.' using errcode = '22023';
  end if;
  v_email := lower(btrim(p_person ->> 'email'));
  v_name := btrim(p_person ->> 'name');
  v_phone := btrim(p_person ->> 'phone');
  v_input_id := nullif(p_person ->> 'id', '')::uuid;
  v_site := nullif(p_person ->> 'siteId', '')::uuid;
  if v_email is null or length(v_email) > 254
    or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'Enter a valid staff email address.' using errcode = '22023';
  end if;
  if coalesce(v_name, '') = '' or coalesce(v_phone, '') !~ '^[+]?[0-9]{8,15}$' then
    raise exception 'Enter the staff name and phone number.' using errcode = '22023';
  end if;
  if v_site is null then
    raise exception 'Choose the staff member’s work site.' using errcode = '22023';
  end if;
  perform app_private.site_scope(v_scope, v_site);

  perform pg_advisory_xact_lock(hashtextextended(v_scope.company_id || ':' || v_email, 5));
  select p.* into v_person
  from app_private.people p
  where p.company_id = v_scope.company_id and p.active
    and (p.id = v_input_id or (v_input_id is null and p.email = v_email))
  order by (p.user_id is not null) desc, (p.site_id = v_site) desc, p.id
  limit 1
  for update;

  if v_input_id is not null and v_person.id is null then
    raise exception 'This staff record is unavailable.' using errcode = '42501';
  end if;
  if v_person.id is null then
    v_person_id := public.save_member_form(
      p_grant, p_operation, p_person || jsonb_build_object('email', v_email));
  else
    if v_person.user_id is not null and v_person.email is distinct from v_email then
      raise exception 'This staff record is linked to another login email.' using errcode = '22023';
    end if;
    update app_private.people
    set name = v_name, phone = v_phone, email = v_email,
        skill = case when p_person ? 'skill' then nullif(p_person ->> 'skill', '') else skill end
    where id = v_person.id;
    v_person_id := v_person.id;
  end if;

  v_invite := public.create_invite(p_grant, v_email, p_role, p_access_site);
  update app_private.invites i set person_id = v_person_id
  where i.id = (v_invite ->> 'id')::uuid and i.company_id = v_scope.company_id;
  return v_invite || jsonb_build_object('person_id', v_person_id, 'company_id', v_scope.company_id);
end $$;

-- The access an invitation gives, separated from who is calling. The caller has already checked
-- that this account may use the invitation, and holds its row lock.
create function app_private.apply_invite(p_invite app_private.invites, p_user uuid) returns void
language plpgsql set search_path = '' as $$
declare v_linked uuid;
begin
  insert into app_private.memberships(company_id, user_id)
  values (p_invite.company_id, p_user) on conflict do nothing;
  if not exists (
    select 1 from app_private.memberships m
    where m.company_id = p_invite.company_id and m.user_id = p_user and m.active) then
    raise exception 'An administrator must restore your access.' using errcode = '42501';
  end if;
  insert into app_private.role_grants(company_id, user_id, role, site_id)
  values (p_invite.company_id, p_user, p_invite.role, p_invite.site_id)
  on conflict (company_id, user_id, role, site_id) do update set active = true;

  if p_invite.person_id is not null then
    perform pg_advisory_xact_lock(hashtextextended(p_invite.company_id || ':' || p_user, 4));
    if not exists (
      select 1 from app_private.people p
      where p.company_id = p_invite.company_id and p.user_id = p_user and p.active) then
      update app_private.people p set user_id = p_user
      where p.id = p_invite.person_id and p.company_id = p_invite.company_id
        and p.email = p_invite.email and p.active and p.user_id is null
      returning p.id into v_linked;
      if v_linked is null then
        raise exception 'This staff record cannot be linked to the invited login.' using errcode = '42501';
      end if;
    end if;
  end if;
  update app_private.invites set accepted_at = now(), accepted_by = p_user where id = p_invite.id;
  insert into app_private.audit(company_id, actor_id, action, target_id)
  values (p_invite.company_id, p_user, 'invite.accepted', p_invite.id);
end $$;
revoke all on function app_private.apply_invite(app_private.invites,uuid) from public, anon, authenticated;

create or replace function app_private.consume_invite(p_invite uuid) returns uuid
language plpgsql set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_email text := app_private.verified_email();
  v_invite app_private.invites;
  v_grant uuid;
begin
  if v_actor is null or v_email is null then
    raise exception 'Sign in with a verified email to accept this invitation.' using errcode = '42501';
  end if;
  select i.* into v_invite from app_private.invites i
  where i.id = p_invite and i.email = v_email and i.revoked_at is null
    and app_private.may_join_company(i.company_id)
    and (i.accepted_by = v_actor or (i.accepted_at is null and i.expires_at > now()))
    and (i.site_id is null or exists (
      select 1 from app_private.sites s
      where s.id = i.site_id and s.company_id = i.company_id and s.active))
  for update;
  if v_invite.id is null then
    raise exception 'This invitation is unavailable for your account.' using errcode = '42501';
  end if;
  if v_invite.accepted_at is null then
    perform app_private.apply_invite(v_invite, v_actor);
  end if;
  select g.id into v_grant from app_private.role_grants g
  where g.company_id = v_invite.company_id and g.user_id = v_actor
    and g.role = v_invite.role and g.site_id is not distinct from v_invite.site_id;
  -- Fails when access was removed after acceptance, so a replay restores nothing.
  perform app_private.require_workspace(v_grant);
  return v_grant;
end $$;

create or replace function app_private.eligible_invite(p_token text) returns app_private.invites
language plpgsql stable set search_path = '' as $$
declare result app_private.invites;
begin
  if p_token ~ '^[0-9a-f]{64}$' then
    select i.* into result from app_private.invites i
    where i.token_hash = extensions.digest(p_token,'sha256')
      and i.email = app_private.verified_email()
      and app_private.may_join_company(i.company_id)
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

create or replace function public.pending_company_invites()
returns table (
  invite_id uuid, company_id uuid, company_name text, company_username text,
  role public.workspace_role, site_id uuid, site_name text, expires_at timestamptz
)
language sql stable security definer set search_path = '' as $$
  select i.id, i.company_id, c.name, c.username, i.role, i.site_id, s.name, i.expires_at
  from app_private.invites i
  join app_private.companies c on c.id = i.company_id
  left join app_private.sites s on s.id = i.site_id and s.company_id = i.company_id
  where app_private.verified_email() is not null
    and i.email = app_private.verified_email()
    and app_private.may_join_company(i.company_id)
    and i.accepted_at is null
    and i.revoked_at is null
    and i.expires_at > now()
    and (i.site_id is null or s.active)
  order by i.expires_at, c.name, i.role, s.name
$$;

create or replace function public.create_company(p_name text, p_username text, p_operation uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'Sign in to create a company.' using errcode='42501'; end if;
  if not app_private.may_join_company(null) then
    raise exception 'Confirm your email before creating a company.' using errcode='42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,12));
  return app_private.create_company(p_name,p_username,p_operation);
end $$;

-- Logins the Owner may give a new temporary password: created here, email never confirmed, and
-- no other company. Everyone else resets their own password by email.
create function app_private.owner_managed_login(p_company uuid, p_user uuid) returns boolean
language sql stable set search_path = '' as $$
  select exists (
    select 1 from app_private.temporary_password_guards g
    where g.user_id = p_user and g.company_id = p_company and g.email_proven_at is null
  ) and not exists (
    select 1 from app_private.memberships m where m.user_id = p_user and m.company_id <> p_company
  ) and not exists (
    select 1 from app_private.role_grants r where r.user_id = p_user and r.role = 'owner'
  )
$$;
revoke all on function app_private.owner_managed_login(uuid,uuid) from public, anon, authenticated;

create function public.staff_logins(p_grant uuid)
returns table (user_id uuid, person_id uuid, company_id uuid, email text, name text, must_change boolean, expired boolean)
language plpgsql stable security definer set search_path = '' as $$
declare v_scope app_private.role_grants;
begin
  v_scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  return query
    select g.user_id, g.person_id, g.company_id, lower(u.email), p.name, g.must_change,
           g.must_change and coalesce(g.expires_at <= now(), false)
    from app_private.temporary_password_guards g
    join auth.users u on u.id = g.user_id
    join app_private.people p on p.id = g.person_id
    where g.company_id = v_scope.company_id
      and app_private.owner_managed_login(v_scope.company_id, g.user_id)
    order by p.name, g.user_id;
end $$;
revoke all on function public.staff_logins(uuid) from public, anon;
grant execute on function public.staff_logins(uuid) to authenticated;

-- What create-staff-login may do for this invitation: 'create' a login, 'reset' one that has never
-- been opened, or leave an 'existing' account alone.
create function public.service_prepare_staff_login(p_actor uuid, p_invite uuid) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_invite app_private.invites;
  v_user uuid;
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'Service access required.' using errcode = '42501';
  end if;
  select i.* into v_invite from app_private.invites i
  where i.id = p_invite and i.invited_by = p_actor and i.person_id is not null
    and i.accepted_at is null and i.revoked_at is null and i.expires_at > now();
  if v_invite.id is null then
    raise exception 'This staff login is unavailable.' using errcode = '42501';
  end if;
  select u.id into v_user from auth.users u where lower(u.email) = v_invite.email limit 1;
  return jsonb_build_object('userId', v_user, 'action', case
    when v_user is null then 'create'
    when app_private.owner_managed_login(v_invite.company_id, v_user) and exists (
      select 1 from app_private.temporary_password_guards g
      where g.user_id = v_user and g.must_change) then 'reset'
    else 'existing' end);
end $$;

-- Locks the login behind a password change. Runs before a reset and straight after a creation.
create function public.service_issue_temporary_password(
  p_actor uuid, p_user uuid, p_company uuid, p_person uuid, p_invite uuid
) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'Service access required.' using errcode = '42501';
  end if;
  if not exists (
    select 1 from app_private.role_grants g join app_private.memberships m using (company_id, user_id)
    where g.company_id = p_company and g.user_id = p_actor and g.role = 'owner' and g.active and m.active
  ) or not exists (
    select 1 from app_private.people p where p.id = p_person and p.company_id = p_company
  ) then
    raise exception 'This staff login is unavailable.' using errcode = '42501';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_company::text, 21));
  if (select count(*) from app_private.audit a where a.company_id = p_company
      and a.action = 'person.temporary_password_issued' and a.created_at > now() - interval '1 day') >= 100 then
    raise exception 'Too many temporary passwords today. Try again tomorrow.' using errcode = '22023';
  end if;
  if exists (select 1 from app_private.temporary_password_guards g where g.user_id = p_user) then
    if not app_private.owner_managed_login(p_company, p_user) then
      raise exception 'This person manages their own password.' using errcode = '42501';
    end if;
  elsif exists (select 1 from app_private.memberships m where m.user_id = p_user)
    or not exists (
      select 1 from auth.users u
      where u.id = p_user and u.raw_app_meta_data ->> 'force_password_change' = 'true') then
    -- Only a login just made by create-staff-login has this flag and no guard.
    raise exception 'This person manages their own password.' using errcode = '42501';
  end if;
  insert into app_private.temporary_password_guards as g
    (user_id, company_id, person_id, must_change, changed_at, changed_by, expires_at, invite_id)
  values (p_user, p_company, p_person, true, clock_timestamp(), p_actor, now() + interval '7 days', p_invite)
  on conflict (user_id) do update set person_id = excluded.person_id, must_change = true,
    changed_at = excluded.changed_at, changed_by = excluded.changed_by,
    expires_at = excluded.expires_at, invite_id = coalesce(excluded.invite_id, g.invite_id);
  insert into app_private.audit(company_id, actor_id, action, target_id)
  values (p_company, p_actor, 'person.temporary_password_issued', p_person);
end $$;

create function public.service_temporary_password_state(p_user uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'Service access required.' using errcode = '42501';
  end if;
  return (select jsonb_build_object('mustChange', g.must_change,
      'expired', g.must_change and coalesce(g.expires_at <= now(), false),
      'emailProven', g.email_proven_at is not null)
    from app_private.temporary_password_guards g where g.user_id = p_user);
end $$;

-- Runs after the new password is saved. Opens the company the Owner added this person to.
drop function public.service_complete_temporary_password_guard(uuid);
create function public.service_complete_temporary_password_guard(p_user uuid, p_email_proven boolean default false)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_guard app_private.temporary_password_guards;
  v_invite app_private.invites;
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'Service access required.' using errcode = '42501';
  end if;
  select g.* into v_guard from app_private.temporary_password_guards g where g.user_id = p_user for update;
  if v_guard.user_id is null then
    raise exception 'Temporary password state is unavailable.' using errcode = '42501';
  end if;
  if v_guard.must_change and v_guard.expires_at <= now() and not coalesce(p_email_proven, false) then
    raise exception 'This temporary password has expired.' using errcode = '22023';
  end if;
  update app_private.temporary_password_guards
  set must_change = false, changed_at = clock_timestamp(), changed_by = p_user,
      email_proven_at = case when p_email_proven then coalesce(email_proven_at, now()) else email_proven_at end
  where user_id = p_user;
  insert into app_private.audit(company_id, actor_id, action, target_id)
  values (v_guard.company_id, p_user, 'person.temporary_password_changed', v_guard.person_id);

  select i.* into v_invite from app_private.invites i join auth.users u on u.id = p_user
  where i.id = v_guard.invite_id and i.company_id = v_guard.company_id and i.email = lower(u.email)
    and i.accepted_at is null and i.revoked_at is null and i.expires_at > now()
    and (i.site_id is null or exists (
      select 1 from app_private.sites s where s.id = i.site_id and s.active))
  for update of i;
  if v_invite.id is not null then
    begin
      perform app_private.apply_invite(v_invite, p_user);
    exception when insufficient_privilege then
      -- Keep the private password. The app explains that the Owner must restore access.
      null;
    end;
  end if;
end $$;

revoke all on function
  public.service_prepare_staff_login(uuid,uuid),
  public.service_issue_temporary_password(uuid,uuid,uuid,uuid,uuid),
  public.service_temporary_password_state(uuid),
  public.service_complete_temporary_password_guard(uuid,boolean)
  from public, anon, authenticated;
grant execute on function
  public.service_prepare_staff_login(uuid,uuid),
  public.service_issue_temporary_password(uuid,uuid,uuid,uuid,uuid),
  public.service_temporary_password_state(uuid),
  public.service_complete_temporary_password_guard(uuid,boolean)
  to service_role;
notify pgrst, 'reload schema';

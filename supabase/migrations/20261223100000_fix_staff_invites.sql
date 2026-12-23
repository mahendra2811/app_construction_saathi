-- 1. Delivery state. Existing rows are 'unknown' because nobody recorded the outcome.
alter table app_private.invites
  add column delivery_status text not null default 'unknown'
    check (delivery_status in ('unknown','not_sent','sent','failed')),
  add column delivery_attempted_at timestamptz;
alter table app_private.invites alter column delivery_status set default 'not_sent';

create function public.service_record_invite_delivery(p_invite uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'Service access required.' using errcode = '42501';
  end if;
  if p_status is null or p_status not in ('sent','failed') then
    raise exception 'Unknown delivery status.' using errcode = '22023';
  end if;
  update app_private.invites
  set delivery_status = p_status, delivery_attempted_at = now()
  where id = p_invite;
end $$;
revoke all on function public.service_record_invite_delivery(uuid,text) from public, anon, authenticated;
grant execute on function public.service_record_invite_delivery(uuid,text) to service_role;

-- 2. Create the staff record and invitation together.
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
  -- Same phone rule as the people_phone_check constraint.
  if coalesce(v_name, '') = '' or coalesce(v_phone, '') !~ '^[+]?[0-9]{8,15}$' then
    raise exception 'Enter the staff name and phone number.' using errcode = '22023';
  end if;
  if v_site is null then
    raise exception 'Choose the staff member’s work site.' using errcode = '22023';
  end if;
  perform app_private.site_scope(v_scope, v_site);

  -- Two taps, or two Owners, must not create two records for one email.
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
    if v_person.site_id <> v_site then
      raise exception 'This person already has a staff record at another work site. Choose that work site, then set the access site separately.'
        using errcode = '22023';
    end if;
    if v_person.user_id is not null and v_person.email is distinct from v_email then
      raise exception 'This staff record is linked to another login email.' using errcode = '22023';
    end if;
    -- Touch only the fields on the invite form. save_member_form would clear
    -- guardian details, remark and reference on an existing person.
    update app_private.people
    set name = v_name, phone = v_phone, email = v_email,
        skill = nullif(p_person ->> 'skill', '')
    where id = v_person.id;
    v_person_id := v_person.id;
  end if;

  v_invite := public.create_invite(p_grant, v_email, p_role, p_access_site);
  update app_private.invites i set person_id = v_person_id
  where i.id = (v_invite ->> 'id')::uuid and i.company_id = v_scope.company_id;
  return v_invite || jsonb_build_object('person_id', v_person_id, 'company_id', v_scope.company_id);
end $$;

-- 3. One acceptance routine for the emailed link and the in-app inbox.
create function app_private.consume_invite(p_invite uuid) returns uuid
language plpgsql set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_email text := app_private.verified_email();
  v_invite app_private.invites;
  v_grant uuid;
  v_linked uuid;
begin
  if v_actor is null or v_email is null then
    raise exception 'Sign in with a verified email to accept this invitation.' using errcode = '42501';
  end if;
  select i.* into v_invite from app_private.invites i
  where i.id = p_invite and i.email = v_email and i.revoked_at is null
    and (i.accepted_by = v_actor or (i.accepted_at is null and i.expires_at > now()))
    and (i.site_id is null or exists (
      select 1 from app_private.sites s
      where s.id = i.site_id and s.company_id = i.company_id and s.active))
  for update;
  if v_invite.id is null then
    raise exception 'This invitation is unavailable for your account.' using errcode = '42501';
  end if;

  if v_invite.accepted_at is null then
    insert into app_private.memberships(company_id, user_id)
    values (v_invite.company_id, v_actor) on conflict do nothing;
    if not exists (
      select 1 from app_private.memberships m
      where m.company_id = v_invite.company_id and m.user_id = v_actor and m.active) then
      raise exception 'An administrator must restore your access.' using errcode = '42501';
    end if;
    -- A new Owner invitation restores this exact grant and no other grant.
    insert into app_private.role_grants(company_id, user_id, role, site_id)
    values (v_invite.company_id, v_actor, v_invite.role, v_invite.site_id)
    on conflict (company_id, user_id, role, site_id) do update set active = true;

    if v_invite.person_id is not null then
      perform pg_advisory_xact_lock(hashtextextended(v_invite.company_id || ':' || v_actor, 4));
      -- One login has one staff record. A second role keeps the existing link.
      if not exists (
        select 1 from app_private.people p
        where p.company_id = v_invite.company_id and p.user_id = v_actor and p.active) then
        update app_private.people p set user_id = v_actor
        where p.id = v_invite.person_id and p.company_id = v_invite.company_id
          and p.email = v_invite.email and p.active and p.user_id is null
        returning p.id into v_linked;
        if v_linked is null then
          raise exception 'This staff record cannot be linked to the invited login.' using errcode = '42501';
        end if;
      end if;
    end if;
    update app_private.invites set accepted_at = now(), accepted_by = v_actor where id = v_invite.id;
    insert into app_private.audit(company_id, actor_id, action, target_id)
    values (v_invite.company_id, v_actor, 'invite.accepted', v_invite.id);
  end if;

  select g.id into v_grant from app_private.role_grants g
  where g.company_id = v_invite.company_id and g.user_id = v_actor
    and g.role = v_invite.role and g.site_id is not distinct from v_invite.site_id;
  -- Fails when access was removed after acceptance, so a replay restores nothing.
  perform app_private.require_workspace(v_grant);
  return v_grant;
end $$;
revoke all on function app_private.consume_invite(uuid) from public, anon, authenticated;

create or replace function public.accept_company_invite(p_invite uuid) returns uuid
language sql security definer set search_path = '' as $$
  select app_private.consume_invite(p_invite)
$$;
create or replace function public.accept_invite(p_token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_invite app_private.invites;
begin
  v_invite := app_private.eligible_invite(p_token);
  return app_private.consume_invite(v_invite.id);
end $$;

-- 4. Removing access also cancels a waiting invitation for the same access.
create function app_private.revoke_invites_for_removed_grant() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update app_private.invites i set revoked_at = now()
  from auth.users u
  where u.id = new.user_id and i.email = lower(u.email)
    and i.company_id = new.company_id and i.role = new.role
    and i.site_id is not distinct from new.site_id
    and i.accepted_at is null and i.revoked_at is null;
  return null;
end $$;
create trigger revoke_invites_for_removed_grant
after update of active on app_private.role_grants
for each row when (old.active and not new.active)
execute function app_private.revoke_invites_for_removed_grant();

-- 5. Show the true delivery state to the Owner. The return type changes, so drop first.
drop function public.company_outgoing_invites(uuid);
create function public.company_outgoing_invites(p_grant uuid)
returns table (
  id uuid, email text, role public.workspace_role, site_id uuid, site_name text,
  expires_at timestamptz, expired boolean, delivery_status text,
  delivery_attempted_at timestamptz, person_id uuid
)
language plpgsql stable security definer set search_path = '' as $$
declare v_scope app_private.role_grants;
begin
  v_scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  return query
    select i.id, i.email, i.role, i.site_id, s.name, i.expires_at, i.expires_at <= now(),
           i.delivery_status, i.delivery_attempted_at, i.person_id
    from app_private.invites i
    left join app_private.sites s on s.id = i.site_id and s.company_id = i.company_id
    where i.company_id = v_scope.company_id and i.accepted_at is null and i.revoked_at is null
    order by i.expires_at desc, i.email, i.id;
end $$;
revoke all on function public.company_outgoing_invites(uuid) from public, anon;
grant execute on function public.company_outgoing_invites(uuid) to authenticated;

-- Return only whether the signed-in account has ever had a company grant.
create function public.my_access_was_removed() returns boolean
language sql stable security definer set search_path = '' as $$
  select auth.uid() is not null and (
    exists(select 1 from app_private.memberships m where m.user_id = auth.uid())
    or exists(select 1 from app_private.role_grants g where g.user_id = auth.uid())
  )
$$;
revoke all on function public.my_access_was_removed() from public, anon;
grant execute on function public.my_access_was_removed() to authenticated;
notify pgrst, 'reload schema';

-- Temporary-password support remains for accounts already provisioned, but
-- Owners can no longer use service helpers to find or reset arbitrary users.
drop function if exists public.service_find_auth_user(text);
drop function if exists public.service_set_temporary_password_guard(uuid,uuid,uuid,uuid,boolean);
drop function if exists public.service_log_temporary_password(uuid,uuid,uuid);


-- Keep Company Admin invite cards aligned with the dedicated pending list.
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
      'role',i.role,'siteId',i.site_id,'expired',i.expires_at<=now(),'deliveryStatus',i.delivery_status,'deliveryAttemptedAt',i.delivery_attempted_at) order by i.expires_at)
      from app_private.invites i where i.company_id=scope.company_id and i.accepted_at is null and i.revoked_at is null),'[]'::jsonb) else '[]'::jsonb end);
end $$;

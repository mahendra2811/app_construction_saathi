create function public.pending_company_invites()
returns table (
  invite_id uuid,
  company_id uuid,
  company_name text,
  company_username text,
  role public.workspace_role,
  site_id uuid,
  site_name text,
  expires_at timestamptz
)
language sql stable security definer set search_path = '' as $$
  select i.id, i.company_id, c.name, c.username, i.role, i.site_id, s.name, i.expires_at
  from app_private.invites i
  join app_private.companies c on c.id = i.company_id
  left join app_private.sites s on s.id = i.site_id and s.company_id = i.company_id
  where app_private.verified_email() is not null
    and i.email = app_private.verified_email()
    and i.accepted_at is null
    and i.revoked_at is null
    and i.expires_at > now()
    and (i.site_id is null or s.active)
  order by i.expires_at, c.name, i.role, s.name
$$;

create function public.accept_company_invite(p_invite uuid) returns uuid
language plpgsql security definer set search_path = '' as $$
declare
  invitation app_private.invites;
  actor uuid := auth.uid();
  grant_id uuid;
begin
  if actor is null or app_private.verified_email() is null then
    raise exception 'Sign in with a verified email to accept this invitation.' using errcode = '42501';
  end if;

  select i.* into invitation
  from app_private.invites i
  where i.id = p_invite
    and i.email = app_private.verified_email()
    and i.accepted_at is null
    and i.revoked_at is null
    and i.expires_at > now()
    and (i.site_id is null or exists (
      select 1 from app_private.sites s
      where s.id = i.site_id and s.company_id = i.company_id and s.active
    ))
  for update;

  if invitation.id is null then
    raise exception 'This invitation is unavailable for your account.' using errcode = '42501';
  end if;

  insert into app_private.memberships(company_id, user_id)
  values (invitation.company_id, actor)
  on conflict do nothing;

  if not exists (
    select 1 from app_private.memberships m
    where m.company_id = invitation.company_id and m.user_id = actor and m.active
  ) then
    raise exception 'An administrator must restore your access.' using errcode = '42501';
  end if;

  insert into app_private.role_grants(company_id, user_id, role, site_id)
  values (invitation.company_id, actor, invitation.role, invitation.site_id)
  on conflict do nothing;

  update app_private.invites
  set accepted_at = now(), accepted_by = actor
  where id = invitation.id and accepted_at is null and revoked_at is null;

  insert into app_private.audit(company_id, actor_id, action, target_id)
  values (invitation.company_id, actor, 'invite.accepted', invitation.id);

  select g.id into grant_id
  from app_private.role_grants g
  where g.company_id = invitation.company_id
    and g.user_id = actor
    and g.role = invitation.role
    and g.site_id is not distinct from invitation.site_id;

  perform app_private.require_workspace(grant_id);
  return grant_id;
end;
$$;

revoke all on function public.pending_company_invites(), public.accept_company_invite(uuid)
  from public, anon;
grant execute on function public.pending_company_invites(), public.accept_company_invite(uuid)
  to authenticated;

create or replace function public.create_invite(
  p_grant uuid,
  p_email text,
  p_role public.workspace_role,
  p_site uuid
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  scope app_private.role_grants;
  email_address text := lower(btrim(p_email));
  token text := encode(extensions.gen_random_bytes(32), 'hex');
  invite_id uuid;
  company_name text;
  site_name text;
begin
  scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  if email_address is null or email_address !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or length(email_address) > 254 or p_role is null or p_role = 'owner'
    or (p_role <> 'accountant' and p_site is null) then
    raise exception 'Enter a valid staff email, role and site.' using errcode = '22023';
  end if;
  if p_site is not null and not exists (
    select 1 from app_private.sites s
    where s.id = p_site and s.company_id = scope.company_id and s.active
  ) then
    raise exception 'This site is unavailable.' using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(hashtextextended(concat_ws(':', scope.company_id, email_address, p_role, p_site), 1));
  update app_private.invites set revoked_at = now()
  where company_id = scope.company_id and email = email_address
    and role = p_role and site_id is not distinct from p_site
    and accepted_at is null and revoked_at is null;
  insert into app_private.invites(company_id, email, role, site_id, token_hash, invited_by, expires_at)
  values(scope.company_id, email_address, p_role, p_site, extensions.digest(token, 'sha256'), auth.uid(), now() + interval '7 days')
  returning id into invite_id;
  insert into app_private.audit(company_id, actor_id, action, target_id)
  values(scope.company_id, auth.uid(), 'invite.created', invite_id);

  select c.name into company_name from app_private.companies c where c.id = scope.company_id;
  if p_site is not null then
    select s.name into site_name from app_private.sites s
    where s.id = p_site and s.company_id = scope.company_id;
  end if;
  return jsonb_build_object(
    'id', invite_id,
    'token', token,
    'email', email_address,
    'company_name', company_name,
    'site_name', site_name,
    'role', p_role
  );
end $$;

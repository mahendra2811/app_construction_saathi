create index if not exists invites_company_pending_expiry
  on app_private.invites(company_id, expires_at)
  where accepted_at is null and revoked_at is null;

create function public.company_outgoing_invites(p_grant uuid)
returns table (
  id uuid,
  email text,
  role public.workspace_role,
  site_id uuid,
  site_name text,
  expires_at timestamptz
)
language plpgsql stable security definer set search_path = '' as $$
declare
  scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  return query
    select i.id, i.email, i.role, i.site_id, s.name, i.expires_at
    from app_private.invites i
    left join app_private.sites s on s.id = i.site_id and s.company_id = i.company_id
    where i.company_id = scope.company_id
      and i.accepted_at is null
      and i.revoked_at is null
    order by i.expires_at, i.email, i.id;
end $$;

revoke all on function public.company_outgoing_invites(uuid) from public, anon;
grant execute on function public.company_outgoing_invites(uuid) to authenticated;

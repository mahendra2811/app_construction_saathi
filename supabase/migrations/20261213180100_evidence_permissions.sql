create function public.record_proof_upload_allowed(p_grant uuid, p_kind text, p_record uuid)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant);
  return coalesce(app_private.proof_scope(scope, p_kind, p_record, true), false);
end $$;
revoke all on function public.record_proof_upload_allowed(uuid, text, uuid) from public, anon;
grant execute on function public.record_proof_upload_allowed(uuid, text, uuid) to authenticated;

create or replace function public.workspace_home(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant);
  return jsonb_build_object(
    'companyName', (select name from app_private.companies where id=scope.company_id),
    'role', scope.role,
    'siteName', (select name from app_private.sites where id=scope.site_id),
    'unread', (select count(*) from app_private.notifications where grant_id=scope.id and read_at is null),
    'openComplaints', (select count(*) from app_private.field_records f where f.company_id=scope.company_id
      and f.kind='complaint' and f.status='OPEN' and app_private.field_visible(scope,f)),
    'siteCount', case when scope.role='owner' then
      (select count(*) from app_private.sites where company_id=scope.company_id and active) else null end
  );
end $$;

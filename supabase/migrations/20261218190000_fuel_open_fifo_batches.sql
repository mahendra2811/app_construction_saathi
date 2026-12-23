create or replace function public.fuel_open_batches(p_grant uuid, p_site uuid default null)
returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare
  scope app_private.role_grants;
  site uuid;
begin
  scope := app_private.require_workspace(
    p_grant,
    array['owner','site_manager','accountant','supervisor']::public.workspace_role[]
  );
  site := app_private.site_scope(scope, p_site, true);

  return coalesce(
    (
      select jsonb_agg(
        jsonb_build_object(
          'id', b.id,
          'site_id', b.site_id,
          'site_name', s.name,
          'business_date', b.business_date,
          'created_at', b.created_at,
          'litres', b.litres,
          'remaining', b.remaining,
          'price_paise', b.price_paise::text,
          'total_paise', b.total_paise::text
        ) order by b.business_date, b.created_at, b.id
      )
      from app_private.fuel_batches b
      join app_private.sites s on s.id = b.site_id and s.company_id = b.company_id
      where b.company_id = scope.company_id
        and (site is null or b.site_id = site)
        and b.remaining > 0
    ),
    '[]'::jsonb
  );
end;
$$;

revoke all on function public.fuel_open_batches(uuid, uuid) from public, anon;
grant execute on function public.fuel_open_batches(uuid, uuid) to authenticated;

-- Complete vendor detail/history reads for Construction Saathi.
-- This is deliberately aggregated in Postgres so totals cover the full vendor lifetime
-- without requiring the mobile client to download every transaction.
create or replace function public.money_vendor_ledger(p_grant uuid,p_site uuid,p_vendor uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','accountant']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  if not app_private.vendor_in_scope(scope.company_id,site,p_vendor) then
    raise exception 'This vendor ledger is unavailable.' using errcode='42501';
  end if;
  return (
    with rows as (
      select e.business_date, e.amount_paise,
        case when e.kind='VENDOR_PAYMENT' then 'paid'
             when e.kind='VENDOR_RECEIPT' then 'received' else 'purchased' end bucket
      from app_private.money_entries e
      where e.company_id=scope.company_id and e.vendor_id=p_vendor and e.state<>'VOID'
        and (site is null or e.site_id=site)
        and (e.kind in ('VENDOR_PAYMENT','VENDOR_RECEIPT') or (e.kind='EXPENSE' and e.method='VENDOR_CREDIT'))
      union all
      select f.business_date,f.amount_paise,'purchased'
      from app_private.fuel_fills f
      where f.company_id=scope.company_id and f.vendor_id=p_vendor and (site is null or f.site_id=site)
        and f.amount_paise is not null
    ), months as (
      select to_char(date_trunc('month',business_date),'YYYY-MM') as month_key,
        sum(amount_paise) filter(where bucket='purchased')::bigint purchased,
        sum(amount_paise) filter(where bucket='paid')::bigint paid,
        sum(amount_paise) filter(where bucket='received')::bigint received
      from rows group by 1 order by 1
    ), totals as (
      select coalesce(sum(amount_paise) filter(where bucket='purchased'),0)::bigint purchased,
        coalesce(sum(amount_paise) filter(where bucket='paid'),0)::bigint paid,
        coalesce(sum(amount_paise) filter(where bucket='received'),0)::bigint received from rows
    )
    select jsonb_build_object(
      'purchased',t.purchased::text,'paid',t.paid::text,'received',t.received::text,
      'balance',(t.purchased+t.received-t.paid)::text,
      'months',coalesce((select jsonb_agg(jsonb_build_object('month',m.month_key,'purchased',coalesce(m.purchased,0)::text,
        'paid',coalesce(m.paid,0)::text,'received',coalesce(m.received,0)::text) order by m.month_key desc) from months m),'[]')
    ) from totals t
  );
end $$;
revoke all on function public.money_vendor_ledger(uuid,uuid,uuid) from public,anon;
grant execute on function public.money_vendor_ledger(uuid,uuid,uuid) to authenticated;

-- Aggregated, role-scoped Construction Saathi insights. Avoids downloading raw report rows.
create or replace function public.insights_summary(p_grant uuid,p_site uuid,p_from date,p_to date)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  if p_from is null or p_to is null or p_from>p_to or p_to-p_from>366 then
    raise exception 'Choose a valid insights period of up to 367 days.' using errcode='22023';
  end if;
  return jsonb_build_object(
    'period',jsonb_build_object('from',p_from,'to',p_to),
    'money',jsonb_build_object(
      'spent',coalesce((select sum(e.amount_paise)::text from app_private.money_entries e where e.company_id=scope.company_id
        and (site is null or e.site_id=site) and e.kind='EXPENSE' and e.state<>'VOID' and e.business_date between p_from and p_to),'0'),
      'transactions',coalesce((select jsonb_agg(jsonb_build_object('kind',x.kind,'amount',x.amount::text,'count',x.count::text) order by x.kind)
        from (select e.kind,sum(e.amount_paise)::bigint amount,count(*) count from app_private.money_entries e where e.company_id=scope.company_id
          and (site is null or e.site_id=site) and e.state<>'VOID' and e.business_date between p_from and p_to group by e.kind)x),'[]'),
      'categories',coalesce((select jsonb_agg(jsonb_build_object('category',x.category,'amount',x.amount::text,'count',x.count::text) order by x.amount desc)
        from (select e.category,sum(e.amount_paise)::bigint amount,count(*) count from app_private.money_entries e where e.company_id=scope.company_id
          and (site is null or e.site_id=site) and e.kind='EXPENSE' and e.state<>'VOID' and e.business_date between p_from and p_to group by e.category)x),'[]')),
    'field',jsonb_build_object(
      'progress',coalesce((select count(*)::text from app_private.field_records f where f.company_id=scope.company_id and f.kind='progress'
        and f.business_date between p_from and p_to and app_private.field_visible(scope,f) and (site is null or f.site_id=site)),'0'),
      'damage',coalesce((select count(*)::text from app_private.field_records f where f.company_id=scope.company_id and f.kind='damage'
        and f.business_date between p_from and p_to and app_private.field_visible(scope,f) and (site is null or f.site_id=site)),'0'),
      'progressDays',coalesce((select count(distinct f.business_date)::text from app_private.field_records f where f.company_id=scope.company_id and f.kind='progress'
        and f.business_date between p_from and p_to and app_private.field_visible(scope,f) and (site is null or f.site_id=site)),'0'),
      'daily',coalesce((select jsonb_agg(jsonb_build_object('date',d.day::date,'progress',coalesce(f.progress,0)::text,
        'damage',coalesce(f.damage,0)::text,'spent',coalesce(m.spent,0)::text,'fuelLitres',coalesce(fuel.litres,0)::text) order by d.day)
        from generate_series(p_from::timestamp,p_to::timestamp,interval '1 day') d(day)
        left join lateral (select count(*) filter(where r.kind='progress') progress,count(*) filter(where r.kind='damage') damage
          from app_private.field_records r where r.company_id=scope.company_id and r.business_date=d.day::date and r.kind in ('progress','damage')
            and app_private.field_visible(scope,r) and (site is null or r.site_id=site)) f on true
        left join lateral (select coalesce(sum(e.amount_paise),0)::bigint spent from app_private.money_entries e where e.company_id=scope.company_id
          and e.business_date=d.day::date and e.kind='EXPENSE' and e.state<>'VOID' and (site is null or e.site_id=site)) m on true
        left join lateral (select coalesce(sum(x.litres),0)::numeric litres from (
          select i.litres from app_private.fuel_issues i where i.company_id=scope.company_id and i.business_date=d.day::date
            and i.voided_at is null and (site is null or i.site_id=site)
          union all select ff.litres from app_private.fuel_fills ff where ff.company_id=scope.company_id and ff.business_date=d.day::date
            and (site is null or ff.site_id=site)
        ) x) fuel on true),'[]')),
    'materials',coalesce((select jsonb_agg(jsonb_build_object('kind',x.kind,'quantity',x.quantity::text,'count',x.count::text) order by x.kind)
      from (select m.kind,sum(m.quantity)::numeric quantity,count(*) count from app_private.material_movements m where m.company_id=scope.company_id
        and (site is null or m.site_id=site) and m.business_date between p_from and p_to group by m.kind)x),'[]'),
    'fleet',jsonb_build_object(
      'vehicleDays',coalesce((select count(*)::text from app_private.vehicle_days d where d.company_id=scope.company_id and (site is null or d.site_id=site)
        and d.business_date between p_from and p_to),'0'),
      'distance',coalesce((select sum(greatest(d.end_reading-d.start_reading,0))::text from app_private.vehicle_days d where d.company_id=scope.company_id
        and (site is null or d.site_id=site) and d.business_date between p_from and p_to and d.end_reading is not null),'0'),
      'fuel',coalesce((select jsonb_agg(jsonb_build_object('kind',x.kind,'litres',x.litres::text,'count',x.count::text) order by x.kind)
        from (select kind,sum(litres)::numeric litres,count(*) count from (
          select 'issued'::text kind,i.litres from app_private.fuel_issues i where i.company_id=scope.company_id and (site is null or i.site_id=site)
            and i.business_date between p_from and p_to and i.voided_at is null
          union all select 'filled'::text kind,f.litres from app_private.fuel_fills f where f.company_id=scope.company_id and (site is null or f.site_id=site)
            and f.business_date between p_from and p_to
        ) fuel_rows group by kind)x),'[]')),
    'vendors',coalesce((select jsonb_agg(jsonb_build_object('id',v.id,'name',v.name,'purchased',totals.purchased::text,'paid',totals.paid::text,
        'received',totals.received::text,'balance',(totals.purchased+totals.received-totals.paid)::text) order by totals.purchased desc,v.name)
      from app_private.vendors v join lateral (
        select (coalesce(sum(e.amount_paise) filter(where e.kind='EXPENSE' and e.method='VENDOR_CREDIT'),0)
            +coalesce((select sum(f.amount_paise) from app_private.fuel_fills f where f.company_id=scope.company_id and f.vendor_id=v.id
              and (site is null or f.site_id=site) and f.business_date<=p_to),0))::bigint purchased,
          coalesce(sum(e.amount_paise) filter(where e.kind='VENDOR_PAYMENT'),0)::bigint paid,
          coalesce(sum(e.amount_paise) filter(where e.kind='VENDOR_RECEIPT'),0)::bigint received
        from app_private.money_entries e where e.company_id=scope.company_id and e.vendor_id=v.id and e.state<>'VOID'
          and (site is null or e.site_id=site) and e.business_date<=p_to
      ) totals on true where v.company_id=scope.company_id and v.active and (site is null or v.site_id is null or v.site_id=site)),'[]')
  );
end $$;
revoke all on function public.insights_summary(uuid,uuid,date,date) from public,anon;
grant execute on function public.insights_summary(uuid,uuid,date,date) to authenticated;

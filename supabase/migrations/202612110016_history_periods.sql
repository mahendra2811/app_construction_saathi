create function app_private.check_history_period(p_from date,p_to date) returns void
language plpgsql immutable set search_path='' as $$
begin
  if (p_from is null) <> (p_to is null) or p_to<p_from or p_to-p_from>366 then
    raise exception 'Choose a valid period of up to 367 days.' using errcode='22023';
  end if;
end $$;

create or replace function public.field_bootstrap(p_grant uuid,p_site uuid default null) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants; selected_site uuid;
begin
  scope := app_private.require_workspace(p_grant);
  selected_site := app_private.site_scope(scope,p_site,true);
  return jsonb_build_object(
    'businessDate',app_private.business_date_now(scope.company_id),
    'backdateDays',app_private.form_policy(scope.company_id,selected_site)->'roleBackdateDays'->scope.role::text,
    'photosEnabled',(select photos_enabled from app_private.companies where id = scope.company_id),
    'sites',coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name) order by s.name,s.id)
      from app_private.sites s where s.company_id = scope.company_id and s.active and (scope.site_id is null or s.id = scope.site_id)),'[]'::jsonb),
    'transferSites',case when scope.role in ('owner','site_manager','supervisor') then
      coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',s.name) order by s.name,s.id)
        from app_private.sites s where s.company_id=scope.company_id and s.active),'[]'::jsonb) else '[]'::jsonb end,
    'materials',case when scope.role in ('owner','site_manager','supervisor') then
      coalesce((select jsonb_agg(jsonb_build_object('id',m.id,'name',m.name,'unit',m.unit) order by m.name,m.id)
        from app_private.materials m where m.company_id = scope.company_id and m.active
        and (m.site_id is null or m.site_id = selected_site)),'[]'::jsonb)
      else '[]'::jsonb end
  );
end $$;

create function public.field_history_period(p_grant uuid,p_kind text,p_before timestamptz default null,p_before_id uuid default null,p_number bigint default null,p_from date default null,p_to date default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant);
  perform app_private.check_history_period(p_from,p_to);
  return coalesce((
    select jsonb_agg((to_jsonb(r)-'actor_id'-'actor_grant'-'company_id') ||
      jsonb_build_object('own',r.actor_grant=scope.id,'siteName',s.name,'photos',
        coalesce((select jsonb_agg(p.path order by p.slot) from app_private.field_photos p join storage.objects o on o.bucket_id='field-evidence' and o.name=p.path where p.record_id=r.id),'[]'::jsonb))
      order by r.created_at desc,r.id desc)
    from (select f.* from app_private.field_records f where f.company_id=scope.company_id and f.kind=p_kind
      and (p_from is null or f.business_date between p_from and p_to)
      and app_private.field_visible(scope,f) and (p_number is null or f.number=p_number)
      and (p_before is null or (f.created_at,f.id)<(p_before,p_before_id))
      order by f.created_at desc,f.id desc limit 30) r
    left join app_private.sites s on s.id=r.site_id and s.company_id=r.company_id
  ),'[]'::jsonb);
end $$;

create function public.material_history_period(p_grant uuid,p_site uuid,p_before timestamptz default null,p_before_id uuid default null,p_from date default null,p_to date default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants; current_site uuid;
begin
  scope := app_private.require_workspace(p_grant,array['owner','site_manager','supervisor']::public.workspace_role[]);
  current_site := app_private.site_scope(scope,p_site);
  perform app_private.check_history_period(p_from,p_to);
  return jsonb_build_object(
    'rows',coalesce((select jsonb_agg((to_jsonb(t)-'actor_id'-'company_id')||jsonb_build_object('name',m.name,'unit',m.unit)
      order by t.created_at desc,t.id desc)
      from (select a.* from app_private.material_movements a where a.company_id=scope.company_id and a.site_id=current_site
        and (p_from is null or a.business_date between p_from and p_to)
      and (p_before is null or (a.created_at,a.id)<(p_before,p_before_id)) order by a.created_at desc,a.id desc limit 30) t
      join app_private.materials m on m.company_id=t.company_id and m.id=t.material_id),'[]'),
    'incoming',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'name',m.name,'quantity',d.quantity,'unit',m.unit,'sourceSite',d.site_id))
      from app_private.material_movements d join app_private.materials m on m.company_id=d.company_id and m.id=d.material_id
      where d.company_id=scope.company_id and d.kind='DISPATCH' and d.counterpart_site_id=current_site
      and not exists(select 1 from app_private.material_movements r where r.dispatch_id=d.id)),'[]'),
    'balances',coalesce((select jsonb_agg(to_jsonb(b) order by b.name,b.id)
      from (select m.id,m.name,m.unit,sum(case when t.kind in ('IN','RECEIVE') then t.quantity else -t.quantity end) as quantity
      from app_private.material_movements t join app_private.materials m on m.company_id=t.company_id and m.id=t.material_id
      where t.company_id=scope.company_id and t.site_id=current_site group by m.id) b),'[]')
  );
end $$;

create function public.fleet_snapshot_period(p_grant uuid,p_site uuid default null,p_from date default null,p_to date default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','accountant','supervisor','driver']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  perform app_private.check_history_period(p_from,p_to);
  return jsonb_build_object(
    'businessDate',app_private.business_date_now(scope.company_id),
    'backdateDays',app_private.form_policy(scope.company_id,site)->'roleBackdateDays'->scope.role::text,
    'sites',(public.field_bootstrap(p_grant,p_site)->'sites'),
    'types',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'tracking',t.tracking) order by t.name) from app_private.vehicle_types t where t.company_id=scope.company_id),'[]'),
    'vehicles',coalesce((select jsonb_agg((to_jsonb(v)-'company_id')||jsonb_build_object('tracking',t.tracking,'driver_grant',a.driver_grant) order by v.registration)
      from app_private.vehicles v join app_private.vehicle_types t on t.id=v.type_id
      left join app_private.vehicle_assignments a on a.vehicle_id=v.id and a.ended_at is null
      where v.company_id=scope.company_id and (site is null or v.site_id=site)),'[]'),
    'drivers',case when scope.role in ('owner','site_manager','supervisor') then coalesce((
      select jsonb_agg(jsonb_build_object('id',g.id,'site_id',g.site_id,'name',coalesce(nullif(u.raw_user_meta_data->>'name',''),u.email)) order by u.email,g.id)
      from app_private.role_grants g join app_private.memberships m using(company_id,user_id) join auth.users u on u.id=g.user_id
      where g.company_id=scope.company_id and g.role='driver' and g.active and m.active and (site is null or g.site_id=site)),'[]') else '[]' end,
    'days',coalesce((select jsonb_agg(to_jsonb(d)-'company_id' order by d.business_date desc,d.id)
      from (select x.* from app_private.vehicle_days x where (p_from is null or x.business_date between p_from and p_to)
      and x.company_id=scope.company_id and (site is null or x.site_id=site)
        and (scope.role<>'driver' or x.grant_id=scope.id) order by x.business_date desc,x.id limit 30) d),'[]'),
    'switches',coalesce((select jsonb_agg(to_jsonb(s)-'company_id' order by s.created_at desc,s.id)
      from (select x.* from app_private.vehicle_switches x join app_private.vehicles v on v.id=x.vehicle_id
        where x.company_id=scope.company_id and (site is null or v.site_id=site)
          and (scope.role<>'driver' or x.driver_grant=scope.id) order by x.created_at desc,x.id limit 30) s),'[]'),
    'stock',case when scope.role<>'driver' then (select coalesce(sum(b.remaining),0) from app_private.fuel_batches b where b.company_id=scope.company_id and (site is null or b.site_id=site)) else null end,
    'purchases',case when scope.role<>'driver' then coalesce((select jsonb_agg((to_jsonb(b)-'company_id')||
        jsonb_build_object('price_paise',b.price_paise::text,'total_paise',b.total_paise::text) order by b.business_date desc,b.created_at desc)
      from (select x.* from app_private.fuel_batches x where (p_from is null or x.business_date between p_from and p_to)
      and x.company_id=scope.company_id and (site is null or x.site_id=site)
        order by x.business_date desc,x.created_at desc limit 30) b),'[]') else '[]' end,
    'issues',coalesce((select jsonb_agg((to_jsonb(i)-'company_id')||jsonb_build_object('cost_paise',
      case when scope.role='driver' then null else i.cost_paise::text end) order by i.business_date desc,i.id)
      from (select x.* from app_private.fuel_issues x where (p_from is null or x.business_date between p_from and p_to)
      and x.company_id=scope.company_id and (site is null or x.site_id=site)
      and (scope.role<>'driver' or x.driver_grant=scope.id) order by x.business_date desc,x.id limit 30) i),'[]'),
    'fills',coalesce((select jsonb_agg((to_jsonb(f)-'company_id')||jsonb_build_object('amount_paise',f.amount_paise::text) order by f.business_date desc,f.id)
      from (select x.* from app_private.fuel_fills x where (p_from is null or x.business_date between p_from and p_to)
      and x.company_id=scope.company_id and (site is null or x.site_id=site)
      and (scope.role<>'driver' or x.grant_id=scope.id) order by x.business_date desc,x.id limit 30) f),'[]')
  );
end $$;

create function public.fleet_trips_period(p_grant uuid,p_site uuid default null,p_before date default null,p_before_id uuid default null,p_from date default null,p_to date default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','supervisor','driver','accountant']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  perform app_private.check_history_period(p_from,p_to);
  return coalesce((select jsonb_agg(to_jsonb(x)-'company_id'-'driver_grant' order by x.business_date desc,x.id desc)
    from (select t.* from app_private.vehicle_trips t where t.company_id=scope.company_id and (site is null or t.site_id=site)
      and (scope.role<>'driver' or t.driver_grant=scope.id)
      and (p_from is null or t.business_date between p_from and p_to)
      and (p_before is null or (t.business_date,t.id)<(p_before,p_before_id))
      order by t.business_date desc,t.id desc limit 30) x),'[]');
end $$;

revoke execute on function app_private.check_history_period(date,date) from public,anon,authenticated;
revoke all on function public.field_history_period(uuid,text,timestamptz,uuid,bigint,date,date),
  public.material_history_period(uuid,uuid,timestamptz,uuid,date,date),public.fleet_snapshot_period(uuid,uuid,date,date),
  public.fleet_trips_period(uuid,uuid,date,uuid,date,date) from public,anon;
grant execute on function public.field_history_period(uuid,text,timestamptz,uuid,bigint,date,date),
  public.material_history_period(uuid,uuid,timestamptz,uuid,date,date),public.fleet_snapshot_period(uuid,uuid,date,date),
  public.fleet_trips_period(uuid,uuid,date,uuid,date,date) to authenticated;

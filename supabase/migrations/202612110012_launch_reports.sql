create function public.launch_report(p_grant uuid,p_site uuid,p_from date,p_to date,p_sections text[])
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid; sheets jsonb:='[]'; rows jsonb; row_count integer; cap constant integer:=1000;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','accountant']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  if p_from is null or p_to is null or p_from>p_to or p_to-p_from>92 then
    raise exception 'Choose a report period of up to 93 days.' using errcode='22023';
  end if;
  if coalesce(cardinality(p_sections),0)=0 or array_position(p_sections,null) is not null
    or not (p_sections <@ array['field','materials','fleet','money']) then
    raise exception 'Choose at least one available report section.' using errcode='22023';
  end if;
  if scope.role='accountant' and p_sections && array['field','materials','fleet'] then
    raise exception 'This role can export the Money section.' using errcode='42501';
  end if;

  if 'field'=any(p_sections) then
    select count(*),coalesce(jsonb_agg(r.cells order by r.business_date,r.number),'[]') into row_count,rows from (
      select f.business_date,f.number,jsonb_build_array(f.business_date::text,coalesce(s.name,''),f.kind,f.number::text,f.status,f.text) cells
      from app_private.field_records f left join app_private.sites s on s.id=f.site_id and s.company_id=f.company_id
      where f.company_id=scope.company_id and f.kind in ('progress','damage') and (site is null or f.site_id=site)
        and f.business_date between p_from and p_to and app_private.field_visible(scope,f)
      order by f.business_date,f.number limit cap+1
    ) r;
    if row_count>cap then raise exception 'The Field section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Field work','headers',jsonb_build_array('Business date','Site','Type','Reference','Status','Details'),'rows',rows));
  end if;

  if 'materials'=any(p_sections) then
    select count(*),coalesce(jsonb_agg(r.cells order by r.business_date,r.id),'[]') into row_count,rows from (
      select a.business_date,a.id,jsonb_build_array(a.business_date::text,s.name,m.name,a.kind,a.quantity::text,m.unit,coalesce(a.remark,'')) cells
      from app_private.material_movements a join app_private.sites s on s.id=a.site_id and s.company_id=a.company_id
      join app_private.materials m on m.company_id=a.company_id and m.id=a.material_id
      where a.company_id=scope.company_id and (site is null or a.site_id=site) and a.business_date between p_from and p_to
      order by a.business_date,a.id limit cap+1
    ) r;
    if row_count>cap then raise exception 'The Materials section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Materials','headers',jsonb_build_array('Business date','Site','Material','Movement','Quantity','Unit','Notes'),'rows',rows));
  end if;

  if 'fleet'=any(p_sections) then
    select count(*),coalesce(jsonb_agg(r.cells order by r.business_date,r.id),'[]') into row_count,rows from (
      select d.business_date,d.id,jsonb_build_array(d.business_date::text,s.name,v.registration,t.tracking,d.start_reading::text,d.end_reading::text,d.start_hours::text,d.end_hours::text,d.loads::text) cells
      from app_private.vehicle_days d join app_private.vehicles v on v.id=d.vehicle_id and v.company_id=d.company_id
      join app_private.vehicle_types t on t.id=v.type_id and t.company_id=v.company_id
      join app_private.sites s on s.id=d.site_id and s.company_id=d.company_id
      where d.company_id=scope.company_id and (site is null or d.site_id=site) and d.business_date between p_from and p_to
      order by d.business_date,d.id limit cap+1
    ) r;
    if row_count>cap then raise exception 'The Fleet section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Fleet readings','headers',jsonb_build_array('Business date','Site','Registration','Meter type','Morning main','Evening main','Morning hours','Evening hours','Loads'),'rows',rows));
    select count(*),coalesce(jsonb_agg(r.cells order by r.business_date,r.id),'[]') into row_count,rows from (
      select f.business_date,f.id,jsonb_build_array(f.business_date::text,s.name,v.registration,f.litres::text,f.ack,f.review,f.cost_paise::text) cells
      from app_private.fuel_issues f join app_private.sites s on s.id=f.site_id and s.company_id=f.company_id
      join app_private.vehicles v on v.id=f.vehicle_id and v.company_id=f.company_id
      where f.company_id=scope.company_id and (site is null or f.site_id=site) and f.voided_at is null and f.business_date between p_from and p_to
      order by f.business_date,f.id limit cap+1
    ) r;
    if row_count>cap then raise exception 'The Diesel issues section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Diesel issues','headers',jsonb_build_array('Business date','Site','Registration','Litres','Driver acknowledgment','Review','Cost paise (exact)'),'rows',rows));
  end if;

  if 'money'=any(p_sections) then
    select count(*),coalesce(jsonb_agg(r.cells order by r.business_date,r.id),'[]') into row_count,rows from (
      select e.business_date,e.id,jsonb_build_array(e.business_date::text,s.name,e.kind,e.category,e.method,e.state,e.amount_paise::text,coalesce(e.note,'')) cells
      from app_private.money_entries e join app_private.sites s on s.id=e.site_id and s.company_id=e.company_id
      where e.company_id=scope.company_id and (site is null or e.site_id=site) and e.state<>'VOID'
        and e.business_date between p_from and p_to order by e.business_date,e.id limit cap+1
    ) r;
    if row_count>cap then raise exception 'The Money section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Money entries','headers',jsonb_build_array('Business date','Site','Type','Category','Payment method','Review','Amount paise (exact)','Notes'),'rows',rows));
    select coalesce(jsonb_agg(jsonb_build_array(grouped.kind,grouped.total,grouped.entries) order by grouped.kind),'[]') into rows
    from (
      select e.kind,sum(e.amount_paise)::text total,count(*) entries
      from app_private.money_entries e
      where e.company_id=scope.company_id and (site is null or e.site_id=site) and e.state<>'VOID' and e.business_date between p_from and p_to
      group by e.kind
    ) grouped;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Money totals','headers',jsonb_build_array('Type','Total paise (exact)','Entries'),'rows',rows));
  end if;
  return sheets;
end $$;

create or replace function public.workspace_home(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; today date:=(statement_timestamp() at time zone 'Asia/Kolkata')::date; metrics jsonb:='{}';
begin
  scope:=app_private.require_workspace(p_grant);
  if scope.role in ('owner','site_manager','supervisor') then
    metrics:=metrics||jsonb_build_object('progressToday',(select count(*) from app_private.field_records f
      where f.company_id=scope.company_id and (scope.site_id is null or f.site_id=scope.site_id) and f.kind='progress' and f.business_date=today));
  end if;
  if scope.role in ('owner','accountant','worker','driver','supervisor') then
    metrics:=metrics||jsonb_build_object('pendingExpenses',(select count(*) from app_private.expense_requests e
      where e.company_id=scope.company_id and (scope.site_id is null or e.site_id=scope.site_id)
        and (scope.role in ('owner','accountant') or e.grant_id=scope.id) and e.status='PENDING'));
  end if;
  if scope.role in ('owner','accountant') then
    metrics:=metrics||jsonb_build_object('pendingVerification',(select count(*) from app_private.money_entries e
      where e.company_id=scope.company_id and (scope.site_id is null or e.site_id=scope.site_id) and e.state in ('PENDING','FLAGGED')));
  end if;
  if scope.role='driver' then
    metrics:=metrics||jsonb_build_object('dieselToAcknowledge',(select count(*) from app_private.fuel_issues f
      where f.company_id=scope.company_id and f.site_id=scope.site_id and f.driver_grant=scope.id and f.ack='PENDING' and f.voided_at is null));
  end if;
  return jsonb_build_object(
    'companyName',(select name from app_private.companies where id=scope.company_id),'role',scope.role,
    'siteName',(select name from app_private.sites where id=scope.site_id),
    'siteCount',case when scope.role='owner' then (select count(*) from app_private.sites s where s.company_id=scope.company_id and s.active) end,
    'unread',(select count(*) from app_private.notifications where grant_id=scope.id and read_at is null)
      +(select count(*) from app_private.work_notices where grant_id=scope.id and read_at is null),
    'openComplaints',(select count(*) from app_private.field_records f where f.company_id=scope.company_id and f.kind='complaint' and f.status='OPEN' and app_private.field_visible(scope,f)),
    'metrics',metrics);
end $$;

revoke all on function public.launch_report(uuid,uuid,date,date,text[]) from public,anon;
grant execute on function public.launch_report(uuid,uuid,date,date,text[]) to authenticated;

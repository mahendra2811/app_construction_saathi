alter function public.launch_report(uuid,uuid,date,date,text[]) set schema app_private;
revoke all on function app_private.launch_report(uuid,uuid,date,date,text[]) from public,anon,authenticated;

create function public.launch_report(p_grant uuid,p_site uuid,p_from date,p_to date,p_sections text[])
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare sheets jsonb; scope app_private.role_grants; site uuid; rows jsonb;
begin
  sheets:=app_private.launch_report(p_grant,p_site,p_from,p_to,p_sections);
  if not ('fleet'=any(p_sections)) then return sheets; end if;
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);

  select coalesce(jsonb_agg(q.cells order by q.business_date,q.id),'[]') into rows
  from (
    select b.business_date,b.id,jsonb_build_array(b.business_date::text,s.name,b.litres::text,
      b.price_paise::text,b.total_paise::text,b.note) cells
    from app_private.fuel_batches b join app_private.sites s on s.company_id=b.company_id and s.id=b.site_id
    where b.company_id=scope.company_id and (site is null or b.site_id=site) and b.voided_at is null
      and b.business_date between p_from and p_to
    order by b.business_date,b.id limit 1001
  ) q;
  if jsonb_array_length(rows)>1000 then raise exception 'The Diesel purchases section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
  sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Diesel purchases','headers',
    jsonb_build_array('Business date','Site','Litres','Price per litre paise (exact)','Total paise (exact)','Notes'),'rows',rows));

  select coalesce(jsonb_agg(q.cells order by q.business_date,q.id),'[]') into rows
  from (
    select f.business_date,f.id,jsonb_build_array(f.business_date::text,s.name,v.registration,f.litres::text,f.source,
      f.amount_paise::text,f.reading::text,f.hours::text,f.review,f.note) cells
    from app_private.fuel_fills f join app_private.sites s on s.company_id=f.company_id and s.id=f.site_id
    join app_private.vehicles v on v.company_id=f.company_id and v.id=f.vehicle_id
    where f.company_id=scope.company_id and (site is null or f.site_id=site) and f.business_date between p_from and p_to
    order by f.business_date,f.id limit 1001
  ) q;
  if jsonb_array_length(rows)>1000 then raise exception 'The Fuel fills section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
  sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Fuel fills','headers',
    jsonb_build_array('Business date','Site','Registration','Litres','Source','Total paise (exact)','Main meter','Hours','Review','Notes'),'rows',rows));

  select coalesce(jsonb_agg(q.cells order by q.business_date,q.id),'[]') into rows
  from (
    select t.business_date,t.id,jsonb_build_array(t.business_date::text,s.name,v.registration,t.from_text,t.to_text,t.purpose) cells
    from app_private.vehicle_trips t join app_private.sites s on s.company_id=t.company_id and s.id=t.site_id
    join app_private.vehicles v on v.company_id=t.company_id and v.id=t.vehicle_id
    where t.company_id=scope.company_id and (site is null or t.site_id=site) and t.business_date between p_from and p_to
    order by t.business_date,t.id limit 1001
  ) q;
  if jsonb_array_length(rows)>1000 then raise exception 'The Trips section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
  return sheets||jsonb_build_array(jsonb_build_object('name','Trips','headers',
    jsonb_build_array('Business date','Site','Registration','From','To','Purpose'),'rows',rows));
end $$;

revoke all on function public.launch_report(uuid,uuid,date,date,text[]) from public,anon;
grant execute on function public.launch_report(uuid,uuid,date,date,text[]) to authenticated;

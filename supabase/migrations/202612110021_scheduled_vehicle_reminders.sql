alter table app_private.vehicle_reminders add column last_delivery_day date;
create index vehicle_reminders_delivery on app_private.vehicle_reminders((due_on-lead_days),id)
  where active and deleted_at is null and last_notified_for is distinct from due_on;

create function app_private.deliver_vehicle_reminders(p_company uuid,p_site uuid,p_today date)
returns integer language plpgsql security definer set search_path='' as $$
declare delivered integer;
begin
  with candidates as (
    select r.id,r.title,r.due_on,r.recurrence,v.company_id,v.site_id,v.registration
    from app_private.vehicle_reminders r join app_private.vehicles v on v.id=r.vehicle_id
    where (p_company is null or v.company_id=p_company) and (p_site is null or v.site_id=p_site) and r.active and r.deleted_at is null
      and r.due_on-r.lead_days<=p_today and r.last_notified_for is distinct from r.due_on
      and (r.last_delivery_day is null or r.last_delivery_day<p_today)
    order by r.due_on-r.lead_days,r.id limit 500 for update of r skip locked
  ), notices as (
    insert into app_private.work_notices(company_id,grant_id,record_id,message,vehicle_due_date)
    select c.company_id,g.id,c.id,c.registration||' · '||c.title||' due '||c.due_on,c.due_on
    from candidates c join app_private.role_grants g on g.company_id=c.company_id
      join app_private.memberships m on m.company_id=g.company_id and m.user_id=g.user_id
    where g.active and m.active and (g.role='owner' or (g.role='site_manager' and g.site_id=c.site_id))
    on conflict do nothing
  )
  update app_private.vehicle_reminders r set last_notified_for=c.due_on,last_delivery_day=p_today,
    due_on=case c.recurrence when 'MONTHLY' then (c.due_on+interval '1 month')::date
      when 'YEARLY' then (c.due_on+interval '1 year')::date else c.due_on end
  from candidates c where r.id=c.id;
  get diagnostics delivered = row_count;
  return delivered;
end $$;
revoke all on function app_private.deliver_vehicle_reminders(uuid,uuid,date) from public,anon,authenticated;

create or replace function public.fleet_due_reminders(p_grant uuid,p_site uuid default null,p_days integer default 90)
returns jsonb language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid; today date:=(now() at time zone 'Asia/Kolkata')::date; result jsonb;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  select coalesce(jsonb_agg(to_jsonb(q) order by q."dueOn",q.id),'[]') into result from (
    select r.id,r.title,r.kind,r.due_on as "dueOn",v.registration,(r.due_on-today) as "daysUntilDue"
    from app_private.vehicle_reminders r join app_private.vehicles v on v.id=r.vehicle_id
    where v.company_id=scope.company_id and (site is null or v.site_id=site)
      and r.active and r.deleted_at is null and r.due_on<=today+greatest(1,least(365,coalesce(p_days,90)))
    order by r.due_on,r.id limit 500
  ) q;
  perform app_private.deliver_vehicle_reminders(scope.company_id,site,today);
  return result;
end $$;

create extension if not exists pg_cron;
select cron.schedule('construction-saathi-vehicle-reminders','30 2 * * *',
  $job$select app_private.deliver_vehicle_reminders(null,null,(now() at time zone 'Asia/Kolkata')::date)$job$);

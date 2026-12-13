create or replace function public.workspace_home(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare
  scope app_private.role_grants;
  today date;
  metrics jsonb:='{}';
  site_progress jsonb;
  driver_vehicle jsonb;
  member jsonb;
begin
  scope:=app_private.require_workspace(p_grant);
  today:=app_private.business_date_now(scope.company_id);

  if scope.role in ('owner','site_manager','supervisor') then
    metrics:=metrics||jsonb_build_object('progressToday',(select count(*) from app_private.field_records f
      where f.company_id=scope.company_id and (scope.site_id is null or f.site_id=scope.site_id)
        and f.kind='progress' and f.business_date=today and app_private.field_visible(scope,f)));
  end if;

  if scope.role in ('owner','site_manager') then
    metrics:=metrics||jsonb_build_object(
      'activeMembers',(select count(*) from app_private.people p where p.company_id=scope.company_id
        and (scope.site_id is null or p.site_id=scope.site_id) and p.active),
      'activeVehicles',(select count(*) from app_private.vehicles v where v.company_id=scope.company_id
        and (scope.site_id is null or v.site_id=scope.site_id) and v.status='ACTIVE'),
      'openDamage',(select count(*) from app_private.field_records f where f.company_id=scope.company_id
        and f.kind='damage' and f.status='OPEN' and app_private.field_visible(scope,f)));
    select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'name',s.name,'progressRecorded',exists(
      select 1 from app_private.field_records f where f.company_id=scope.company_id and f.site_id=s.id
        and f.kind='progress' and f.business_date=today)) order by s.name,s.id),'[]') into site_progress
    from (select x.id,x.name from app_private.sites x where x.company_id=scope.company_id and x.active
      and (scope.site_id is null or x.id=scope.site_id) order by x.name,x.id limit 12) s;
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

  if scope.role='accountant' then
    metrics:=metrics||jsonb_build_object('reviewedToday',(select count(*) from app_private.money_entries e
      where e.company_id=scope.company_id and (scope.site_id is null or e.site_id=scope.site_id)
        and e.verified_at >= (today::timestamp at time zone 'Asia/Kolkata')
        and e.verified_at < ((today+1)::timestamp at time zone 'Asia/Kolkata')));
  end if;

  if scope.role='driver' then
    metrics:=metrics||jsonb_build_object('dieselToAcknowledge',(select count(*) from app_private.fuel_issues f
      where f.company_id=scope.company_id and f.site_id=scope.site_id and f.driver_grant=scope.id
        and f.ack='PENDING' and f.voided_at is null));
    select jsonb_build_object('id',v.id,'registration',v.registration,'name',v.name,'tracking',t.tracking,
      'morningRecorded',d.id is not null,'eveningRecorded',d.end_reading is not null,'loads',d.loads) into driver_vehicle
    from app_private.vehicle_assignments a join app_private.vehicles v on v.id=a.vehicle_id and v.company_id=a.company_id
    join app_private.vehicle_types t on t.company_id=v.company_id and t.id=v.type_id
    left join app_private.vehicle_days d on d.company_id=v.company_id and d.vehicle_id=v.id and d.business_date=today
    where a.company_id=scope.company_id and a.driver_grant=scope.id and a.ended_at is null
      and v.site_id=scope.site_id and v.status='ACTIVE';
  end if;

  if scope.role='worker' then
    select jsonb_build_object('name',p.name,'phone',p.phone) into member from app_private.people p
    where p.company_id=scope.company_id and p.site_id=scope.site_id and p.user_id=scope.user_id and p.active
    order by p.id limit 1;
  end if;

  return jsonb_build_object(
    'companyName',(select name from app_private.companies where id=scope.company_id),'role',scope.role,
    'siteName',(select name from app_private.sites where id=scope.site_id),'businessDate',today,'khataEnabled',scope.khata_enabled,
    'siteCount',case when scope.role='owner' then (select count(*) from app_private.sites s where s.company_id=scope.company_id and s.active) end,
    'unread',(select count(*) from app_private.notifications where grant_id=scope.id and read_at is null)
      +(select count(*) from app_private.work_notices where grant_id=scope.id and read_at is null),
    'openComplaints',(select count(*) from app_private.field_records f where f.company_id=scope.company_id and f.kind='complaint'
      and f.status='OPEN' and app_private.field_visible(scope,f)),
    'metrics',metrics,'siteProgress',site_progress,'vehicle',driver_vehicle,'member',member);
end $$;

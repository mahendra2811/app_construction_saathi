create table app_private.vehicle_types (
  id uuid primary key,
  company_id uuid not null references app_private.companies,
  name text not null check (length(btrim(name)) between 1 and 100),
  tracking text not null check (tracking in ('KM','HOURS','BOTH')),
  unique(company_id,id), unique(company_id,name)
);
create table app_private.vehicles (
  id uuid primary key,
  company_id uuid not null references app_private.companies,
  site_id uuid not null,
  type_id uuid not null,
  registration text not null check (length(btrim(registration)) between 1 and 40),
  name text,
  status text not null default 'ACTIVE' check(status in ('ACTIVE','MAINTENANCE','INACTIVE')),
  unique(company_id,id),unique(company_id,registration),
  foreign key(company_id,site_id) references app_private.sites(company_id,id),
  foreign key(company_id,type_id) references app_private.vehicle_types(company_id,id)
);
create table app_private.vehicle_assignments (
  id uuid primary key,
  company_id uuid not null,
  vehicle_id uuid not null,
  driver_grant uuid not null references app_private.role_grants,
  assigned_at timestamptz not null default now(),
  ended_at timestamptz,
  foreign key(company_id,vehicle_id) references app_private.vehicles(company_id,id)
);
create unique index vehicle_active_assignment on app_private.vehicle_assignments(vehicle_id) where ended_at is null;
create unique index driver_active_vehicle on app_private.vehicle_assignments(company_id,driver_grant) where ended_at is null;
create table app_private.vehicle_switches (
  id uuid primary key,
  company_id uuid not null,
  vehicle_id uuid not null,
  driver_grant uuid not null references app_private.role_grants,
  status text not null default 'PENDING' check(status in ('PENDING','APPROVED','REJECTED','CANCELLED')),
  created_at timestamptz not null default now(),
  foreign key(company_id,vehicle_id) references app_private.vehicles(company_id,id)
);
create unique index driver_pending_switch on app_private.vehicle_switches(driver_grant) where status='PENDING';
create table app_private.vehicle_days (
  id uuid primary key,
  company_id uuid not null,
  vehicle_id uuid not null,
  site_id uuid not null,
  grant_id uuid not null references app_private.role_grants,
  business_date date not null,
  start_reading numeric(16,3) not null check(start_reading>=0),
  start_hours numeric(16,3) check(start_hours>=0),
  end_reading numeric(16,3) check(end_reading>=start_reading),
  end_hours numeric(16,3) check(end_hours>=start_hours),
  loads integer check(loads>=0),
  note text,
  unique(vehicle_id,business_date),
  foreign key(company_id,vehicle_id) references app_private.vehicles(company_id,id),
  foreign key(company_id,site_id) references app_private.sites(company_id,id)
);
create table app_private.fuel_batches (
  id uuid primary key,
  company_id uuid not null,
  site_id uuid not null,
  business_date date not null,
  litres numeric(16,3) not null check(litres>0),
  remaining numeric(16,3) not null check(remaining>=0 and remaining<=litres),
  price_paise bigint check(price_paise>0),
  total_paise bigint check(total_paise>0),
  grant_id uuid not null references app_private.role_grants,
  note text,
  created_at timestamptz not null default now(),
  foreign key(company_id,site_id) references app_private.sites(company_id,id)
);
create index fuel_open_fifo on app_private.fuel_batches(company_id,site_id,business_date,created_at,id) where remaining>0;
create table app_private.fuel_issues (
  id uuid primary key,
  company_id uuid not null,
  site_id uuid not null,
  vehicle_id uuid not null,
  driver_grant uuid references app_private.role_grants,
  grant_id uuid not null references app_private.role_grants,
  business_date date not null,
  litres numeric(16,3) not null check(litres>0),
  cost_paise bigint,
  issued_reading numeric(16,3),
  issued_hours numeric(16,3),
  ack_reading numeric(16,3),
  ack_hours numeric(16,3),
  ack text not null default 'PENDING' check(ack in ('PENDING','CONFIRMED','FLAGGED')),
  review text check(review in ('VERIFIED','FLAGGED')),
  note text,
  ack_note text,
  foreign key(company_id,site_id) references app_private.sites(company_id,id),
  foreign key(company_id,vehicle_id) references app_private.vehicles(company_id,id)
);
create table app_private.fuel_allocations (
  issue_id uuid not null references app_private.fuel_issues,
  batch_id uuid not null references app_private.fuel_batches,
  litres numeric(16,3) not null check(litres>0),
  cost_paise bigint,
  primary key(issue_id,batch_id)
);
create table app_private.fuel_fills (
  id uuid primary key,
  company_id uuid not null,
  site_id uuid not null,
  vehicle_id uuid not null,
  grant_id uuid not null references app_private.role_grants,
  business_date date not null,
  litres numeric(16,3) not null check(litres>0),
  reading numeric(16,3) not null check(reading>=0),
  hours numeric(16,3) check(hours>=0),
  source text not null check(source in ('SITE_STOCK','SELF_PAY','SHOP_CREDIT')),
  amount_paise bigint check(amount_paise>0),
  vendor_id uuid,
  note text,
  review text check(review in ('VERIFIED','FLAGGED')),
  foreign key(company_id,site_id) references app_private.sites(company_id,id),
  foreign key(company_id,vehicle_id) references app_private.vehicles(company_id,id)
);
create table app_private.fleet_operations (
  company_id uuid not null references app_private.companies,
  grant_id uuid not null references app_private.role_grants,
  operation uuid not null,
  action text not null,
  input jsonb not null,
  result uuid not null,
  primary key(grant_id,operation)
);

alter table app_private.vehicle_types enable row level security;
alter table app_private.vehicles enable row level security;
alter table app_private.vehicle_assignments enable row level security;
alter table app_private.vehicle_switches enable row level security;
alter table app_private.vehicle_days enable row level security;
alter table app_private.fuel_batches enable row level security;
alter table app_private.fuel_issues enable row level security;
alter table app_private.fuel_allocations enable row level security;
alter table app_private.fuel_fills enable row level security;
alter table app_private.fleet_operations enable row level security;

create function app_private.vehicle_in_scope(p_scope app_private.role_grants,p_vehicle uuid,p_current_driver boolean default true)
returns app_private.vehicles language plpgsql stable set search_path='' as $$
declare vehicle app_private.vehicles;
begin
  select * into vehicle from app_private.vehicles v where v.id=p_vehicle and v.company_id=p_scope.company_id
    and (p_scope.site_id is null or v.site_id=p_scope.site_id);
  if vehicle.id is null or (p_scope.role='driver' and p_current_driver and not exists(
    select 1 from app_private.vehicle_assignments a where a.vehicle_id=p_vehicle and a.driver_grant=p_scope.id and a.ended_at is null
  )) then raise exception 'This vehicle is unavailable in this workspace.' using errcode='42501'; end if;
  return vehicle;
end $$;

create function app_private.set_vehicle_driver(p_scope app_private.role_grants,p_id uuid,p_vehicle app_private.vehicles,p_driver uuid)
returns uuid language plpgsql set search_path='' as $$
declare current_driver uuid;
begin
  if p_vehicle.status<>'ACTIVE' or not exists (
    select 1 from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
    where g.id=p_driver and g.company_id=p_scope.company_id and g.role='driver' and g.active and m.active and g.site_id=p_vehicle.site_id
  ) then raise exception 'Choose an active driver assigned to this site.' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(p_scope.company_id::text,5));
  select driver_grant into current_driver from app_private.vehicle_assignments where vehicle_id=p_vehicle.id and ended_at is null;
  if current_driver is distinct from p_driver then
    update app_private.vehicle_assignments set ended_at=now()
    where company_id=p_scope.company_id and ended_at is null and (driver_grant=p_driver or vehicle_id=p_vehicle.id);
    insert into app_private.vehicle_assignments(id,company_id,vehicle_id,driver_grant)
    values(p_id,p_scope.company_id,p_vehicle.id,p_driver);
  end if;
  return p_vehicle.id;
end $$;

create function app_private.check_meter(p_vehicle app_private.vehicles,p_date date,p_primary numeric,p_hours numeric,p_optional boolean default false)
returns void language plpgsql stable set search_path='' as $$
declare mode text; previous_primary numeric; previous_hours numeric;
begin
  select tracking into mode from app_private.vehicle_types where id=p_vehicle.type_id;
  if p_optional and p_primary is null and p_hours is null then return; end if;
  if p_primary is null or p_primary<0 or p_primary<>round(p_primary,3)
    or (mode='BOTH' and (p_hours is null or p_hours<0 or p_hours<>round(p_hours,3)))
    or (mode<>'BOTH' and p_hours is not null) then
    raise exception 'Enter the required meter readings for this vehicle.' using errcode='22023';
  end if;
  select max(meter),max(hours) into previous_primary,previous_hours from (
    select coalesce(d.end_reading,d.start_reading) meter,coalesce(d.end_hours,d.start_hours) hours
      from app_private.vehicle_days d where d.vehicle_id=p_vehicle.id and d.business_date<p_date
    union all select f.reading,f.hours from app_private.fuel_fills f where f.vehicle_id=p_vehicle.id and f.business_date<p_date
    union all select coalesce(i.ack_reading,i.issued_reading),coalesce(i.ack_hours,i.issued_hours)
      from app_private.fuel_issues i where i.vehicle_id=p_vehicle.id and i.business_date<p_date
  ) previous_readings;
  if p_primary<previous_primary or p_hours<previous_hours then
    raise exception 'A meter reading cannot go below an earlier reading.' using errcode='23514';
  end if;
end $$;

create function public.fleet_save(p_grant uuid,p_action text,p_id uuid,p_data jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare
  scope app_private.role_grants;
  vehicle app_private.vehicles;
  old_day app_private.vehicle_days;
  issue app_private.fuel_issues;
  switching app_private.vehicle_switches;
  batch app_private.fuel_batches;
  replay app_private.fleet_operations;
  site uuid;
  target uuid := p_id;
  driver uuid;
  day date := nullif(p_data->>'date','')::date;
  litres numeric := nullif(p_data->>'litres','')::numeric;
  remaining numeric;
  taken numeric;
  cost bigint;
  accumulated bigint;
  price bigint := nullif(p_data->>'pricePaise','')::bigint;
  amount bigint := nullif(p_data->>'amountPaise','')::bigint;
  reading numeric := nullif(p_data->>'reading','')::numeric;
  hours numeric := nullif(p_data->>'hours','')::numeric;
  notes text := nullif(btrim(p_data->>'note'),'');
begin
  scope:=app_private.require_workspace(p_grant);
  if p_id is null or jsonb_typeof(p_data)<>'object' then raise exception 'Invalid fleet request.' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended(scope.company_id::text,5));
  scope:=app_private.require_workspace(p_grant);
  select * into replay from app_private.fleet_operations where grant_id=p_grant and operation=p_id;
  if replay.result is not null then
    if (replay.action,replay.input) is distinct from (p_action,p_data) then
      raise exception 'This request was already saved with different details.' using errcode='22023';
    end if;
    return replay.result;
  end if;

  case p_action
    when 'type' then
      perform app_private.require_workspace(p_grant,array['owner']::public.workspace_role[]);
      insert into app_private.vehicle_types values (p_id,scope.company_id,btrim(p_data->>'name'),p_data->>'tracking');
    when 'vehicle' then
      perform app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
      site:=app_private.site_scope(scope,nullif(p_data->>'site','')::uuid);
      if not exists(select 1 from app_private.vehicle_types t where t.company_id=scope.company_id and t.id=(p_data->>'type')::uuid) then
        raise exception 'Select a vehicle type from this company.' using errcode='42501';
      end if;
      insert into app_private.vehicles(id,company_id,site_id,type_id,registration,name)
      values(p_id,scope.company_id,site,(p_data->>'type')::uuid,upper(btrim(p_data->>'registration')),nullif(btrim(p_data->>'name'),''));
    when 'assign' then
      perform app_private.require_workspace(p_grant,array['owner','site_manager','supervisor']::public.workspace_role[]);
      vehicle:=app_private.vehicle_in_scope(scope,(p_data->>'vehicle')::uuid);
      target:=app_private.set_vehicle_driver(scope,p_id,vehicle,(p_data->>'driver')::uuid);
    when 'switch_request' then
      perform app_private.require_workspace(p_grant,array['driver']::public.workspace_role[]);
      vehicle:=app_private.vehicle_in_scope(scope,(p_data->>'vehicle')::uuid,false);
      if vehicle.status<>'ACTIVE' then raise exception 'This vehicle is inactive.' using errcode='42501'; end if;
      insert into app_private.vehicle_switches(id,company_id,vehicle_id,driver_grant) values(p_id,scope.company_id,vehicle.id,p_grant);
    when 'switch_decision' then
      perform app_private.require_workspace(p_grant,array['owner','site_manager','supervisor','driver']::public.workspace_role[]);
      select * into switching from app_private.vehicle_switches
        where id=(p_data->>'request')::uuid and company_id=scope.company_id and status='PENDING' for update;
      if switching.id is null then raise exception 'This request is unavailable or already decided.' using errcode='23514'; end if;
      vehicle:=app_private.vehicle_in_scope(scope,switching.vehicle_id,false);
      if scope.role='driver' then
        if switching.driver_grant<>p_grant or p_data->>'decision' is distinct from 'CANCELLED' then
          raise exception 'Only your own pending request can be cancelled.' using errcode='42501';
        end if;
      elsif coalesce(p_data->>'decision','') not in ('APPROVED','REJECTED') then
        raise exception 'Choose a valid vehicle switch decision.' using errcode='22023';
      end if;
      if p_data->>'decision'='APPROVED' then
        perform app_private.set_vehicle_driver(scope,p_id,vehicle,switching.driver_grant);
      end if;
      update app_private.vehicle_switches set status=p_data->>'decision' where id=switching.id;
      target:=switching.id;
    when 'morning','evening' then
      perform app_private.require_workspace(p_grant,array['driver','site_manager']::public.workspace_role[]);
      vehicle:=app_private.vehicle_in_scope(scope,(p_data->>'vehicle')::uuid);
      if vehicle.status<>'ACTIVE' then raise exception 'This vehicle is inactive.' using errcode='42501'; end if;
      perform app_private.check_business_date(scope,day);
      perform app_private.check_meter(vehicle,day,reading,hours);
      select * into old_day from app_private.vehicle_days where vehicle_id=vehicle.id and business_date=day for update;
      if p_action='morning' then
        if old_day.id is not null then raise exception 'The morning reading is already saved.' using errcode='23514'; end if;
        if scope.role='driver' then driver:=p_grant;
        else select a.driver_grant into driver from app_private.vehicle_assignments a where a.vehicle_id=vehicle.id and a.ended_at is null;
        end if;
        if driver is null then raise exception 'Assign a driver before entering readings.' using errcode='23514'; end if;
        insert into app_private.vehicle_days(id,company_id,site_id,vehicle_id,grant_id,business_date,start_reading,start_hours,note)
        values(p_id,scope.company_id,vehicle.site_id,vehicle.id,driver,day,reading,hours,notes);
      else
        if old_day.id is null or old_day.end_reading is not null or (scope.role='driver' and old_day.grant_id<>p_grant) then
          raise exception 'Open morning readings are required for this driver.' using errcode='23514';
        end if;
        update app_private.vehicle_days set end_reading=reading,end_hours=hours,
          loads=nullif(p_data->>'loads','')::integer,note=coalesce(notes,note) where id=old_day.id;
        target:=old_day.id;
      end if;
    when 'purchase' then
      perform app_private.require_workspace(p_grant,array['owner','site_manager','supervisor']::public.workspace_role[]);
      site:=app_private.site_scope(scope,nullif(p_data->>'site','')::uuid);
      perform app_private.check_business_date(scope,day);
      if litres is null or litres<=0 or litres<>round(litres,3) or price is null or price<=0 or amount is null or amount<=0
        or abs(round(litres*price)-amount)>greatest(100,round(litres*price*0.005)) then
        raise exception 'The total must match litres multiplied by the price per litre.' using errcode='22023';
      end if;
      insert into app_private.fuel_batches(id,company_id,site_id,business_date,litres,remaining,price_paise,total_paise,grant_id,note)
      values(p_id,scope.company_id,site,day,litres,litres,price,amount,p_grant,notes);
    when 'issue' then
      perform app_private.require_workspace(p_grant,array['owner','site_manager','supervisor']::public.workspace_role[]);
      vehicle:=app_private.vehicle_in_scope(scope,(p_data->>'vehicle')::uuid);
      site:=app_private.site_scope(scope,vehicle.site_id);
      perform app_private.check_business_date(scope,day);
      perform app_private.check_meter(vehicle,day,reading,hours,true);
      if vehicle.status<>'ACTIVE' or litres is null or litres<=0 or litres<>round(litres,3) then
        raise exception 'Select an active vehicle and enter valid litres.' using errcode='22023';
      end if;
      select driver_grant into driver from app_private.vehicle_assignments where vehicle_id=vehicle.id and ended_at is null;
      insert into app_private.fuel_issues(id,company_id,site_id,vehicle_id,driver_grant,grant_id,business_date,litres,issued_reading,issued_hours,note)
        values(p_id,scope.company_id,site,vehicle.id,driver,p_grant,day,litres,reading,hours,notes);
      remaining:=litres;
      for batch in select * from app_private.fuel_batches b where b.company_id=scope.company_id and b.site_id=site and b.remaining>0 and b.business_date<=day
        order by b.business_date,b.created_at,b.id for update loop
        exit when remaining=0;
        taken:=least(batch.remaining,remaining);
        cost:=round(taken*batch.price_paise);
        if cost is not null then accumulated:=coalesce(accumulated,0)+cost; end if;
        update app_private.fuel_batches set remaining=batch.remaining-taken where id=batch.id;
        insert into app_private.fuel_allocations values (p_id,batch.id,taken,cost);
        remaining:=remaining-taken;
      end loop;
      if remaining>0 then raise exception 'There is not enough diesel stock at this site.' using errcode='23514'; end if;
      update app_private.fuel_issues set cost_paise=accumulated where id=p_id;
    when 'acknowledge' then
      perform app_private.require_workspace(p_grant,array['driver']::public.workspace_role[]);
      select * into issue from app_private.fuel_issues
      where id=(p_data->>'issue')::uuid and company_id=scope.company_id and driver_grant=p_grant and site_id=scope.site_id for update;
      if issue.id is null or issue.ack<>'PENDING' then raise exception 'This issuance is unavailable for acknowledgment.' using errcode='42501'; end if;
      if coalesce(p_data->>'decision','') not in ('CONFIRMED','FLAGGED') or (p_data->>'decision'='FLAGGED' and notes is null) then
        raise exception 'Choose Confirm or include a reason for the flag.' using errcode='22023';
      end if;
      vehicle:=app_private.vehicle_in_scope(scope,issue.vehicle_id,false);
      perform app_private.check_meter(vehicle,issue.business_date,reading,hours);
      update app_private.fuel_issues set ack=p_data->>'decision',ack_reading=reading,ack_hours=hours,ack_note=notes where id=issue.id;
      target:=issue.id;
    when 'fill' then
      perform app_private.require_workspace(p_grant,array['owner','site_manager','driver']::public.workspace_role[]);
      vehicle:=app_private.vehicle_in_scope(scope,(p_data->>'vehicle')::uuid);
      site:=app_private.site_scope(scope,vehicle.site_id);
      perform app_private.check_business_date(scope,day,case when scope.role='driver' then 0 end);
      perform app_private.check_meter(vehicle,day,reading,hours);
      if vehicle.status<>'ACTIVE' or litres is null or litres<=0 or litres<>round(litres,3)
       or (p_data->>'source'='SITE_STOCK' and (amount is not null or p_data->>'vendor' is not null))
       or (p_data->>'source'='SELF_PAY' and (amount is null or amount<=0 or p_data->>'vendor' is not null))
       or (p_data->>'source'='SHOP_CREDIT' and p_data->>'vendor' is null) then
        raise exception 'Enter valid litres and exactly one payment source.' using errcode='22023';
      end if;
      insert into app_private.fuel_fills(id,company_id,site_id,vehicle_id,grant_id,business_date,litres,reading,hours,source,amount_paise,vendor_id,note)
      values(p_id,scope.company_id,site,vehicle.id,p_grant,day,litres,reading,hours,p_data->>'source',amount,nullif(p_data->>'vendor','')::uuid,notes);
    when 'review_issue','review_fill' then
      perform app_private.require_workspace(p_grant,array['owner','site_manager','accountant']::public.workspace_role[]);
      if coalesce(p_data->>'decision','') not in ('VERIFIED','FLAGGED') or (p_data->>'decision'='FLAGGED' and notes is null) then
        raise exception 'Provide a reason when flagging fuel.' using errcode='22023';
      end if;
      if p_action='review_issue' then
        update app_private.fuel_issues set review=p_data->>'decision'
        where company_id=scope.company_id and id=(p_data->>'record')::uuid and (scope.site_id is null or site_id=scope.site_id)
          and ack<>'PENDING' and review is distinct from 'VERIFIED' returning id into target;
      else
        update app_private.fuel_fills set review=p_data->>'decision'
        where company_id=scope.company_id and id=(p_data->>'record')::uuid and (scope.site_id is null or site_id=scope.site_id)
          and review is distinct from 'VERIFIED' returning id into target;
      end if;
      if target is null then raise exception 'This fuel record is unavailable for review.' using errcode='42501'; end if;
    else raise exception 'This fleet action is unavailable.' using errcode='22023';
  end case;
  insert into app_private.fleet_operations values(scope.company_id,p_grant,p_id,p_action,p_data,target);
  insert into app_private.audit(company_id,actor_id,action,target_id) values(scope.company_id,auth.uid(),'fleet.'||p_action,target);
  return target;
end $$;

create function public.fleet_snapshot(p_grant uuid,p_site uuid default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','accountant','supervisor','driver']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  return jsonb_build_object(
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
      from (select x.* from app_private.vehicle_days x where x.company_id=scope.company_id and (site is null or x.site_id=site)
        and (scope.role<>'driver' or x.grant_id=scope.id) order by x.business_date desc,x.id limit 30) d),'[]'),
    'switches',coalesce((select jsonb_agg(to_jsonb(s)-'company_id' order by s.created_at desc,s.id)
      from (select x.* from app_private.vehicle_switches x join app_private.vehicles v on v.id=x.vehicle_id
        where x.company_id=scope.company_id and (site is null or v.site_id=site)
          and (scope.role<>'driver' or x.driver_grant=scope.id) order by x.created_at desc,x.id limit 30) s),'[]'),
    'stock',case when scope.role<>'driver' then (select coalesce(sum(b.remaining),0) from app_private.fuel_batches b where b.company_id=scope.company_id and (site is null or b.site_id=site)) else null end,
    'purchases',case when scope.role<>'driver' then coalesce((select jsonb_agg((to_jsonb(b)-'company_id')||
        jsonb_build_object('price_paise',b.price_paise::text,'total_paise',b.total_paise::text) order by b.business_date desc,b.created_at desc)
      from (select x.* from app_private.fuel_batches x where x.company_id=scope.company_id and (site is null or x.site_id=site)
        order by x.business_date desc,x.created_at desc limit 30) b),'[]') else '[]' end,
    'issues',coalesce((select jsonb_agg((to_jsonb(i)-'company_id')||jsonb_build_object('cost_paise',
      case when scope.role='driver' then null else i.cost_paise::text end) order by i.business_date desc,i.id)
      from (select x.* from app_private.fuel_issues x where x.company_id=scope.company_id and (site is null or x.site_id=site)
      and (scope.role<>'driver' or x.driver_grant=scope.id) order by x.business_date desc,x.id limit 30) i),'[]'),
    'fills',coalesce((select jsonb_agg((to_jsonb(f)-'company_id')||jsonb_build_object('amount_paise',f.amount_paise::text) order by f.business_date desc,f.id)
      from (select x.* from app_private.fuel_fills x where x.company_id=scope.company_id and (site is null or x.site_id=site)
      and (scope.role<>'driver' or x.grant_id=scope.id) order by x.business_date desc,x.id limit 30) f),'[]')
  );
end $$;
revoke execute on all functions in schema app_private from public,anon,authenticated;
grant execute on function app_private.evidence_allowed(text,boolean) to authenticated;
revoke all on function public.fleet_save(uuid,text,uuid,jsonb),public.fleet_snapshot(uuid,uuid) from public,anon;
grant execute on function public.fleet_save(uuid,text,uuid,jsonb),public.fleet_snapshot(uuid,uuid) to authenticated;

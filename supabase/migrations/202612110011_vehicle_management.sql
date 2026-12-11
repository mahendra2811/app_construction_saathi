create function app_private.supervisor_has_driver(p_scope app_private.role_grants,p_driver uuid) returns boolean
language sql stable set search_path='' as $$
  select p_scope.role<>'supervisor' or exists (
    select 1 from app_private.role_grants driver
    join app_private.people driver_person on driver_person.company_id=driver.company_id
      and driver_person.site_id=driver.site_id and driver_person.user_id=driver.user_id and driver_person.active
    join app_private.crew_people member on member.company_id=driver_person.company_id and member.site_id=driver_person.site_id and member.person_id=driver_person.id
    join app_private.crews crew on crew.id=member.crew_id and crew.company_id=member.company_id and crew.site_id=member.site_id and crew.active
    join app_private.people lead on lead.id=crew.supervisor_id and lead.company_id=crew.company_id and lead.site_id=crew.site_id and lead.active
    where driver.id=p_driver and driver.role='driver' and driver.active and driver.company_id=p_scope.company_id
      and driver.site_id=p_scope.site_id and lead.user_id=p_scope.user_id
  )
$$;

create or replace function app_private.set_vehicle_driver(p_scope app_private.role_grants,p_id uuid,p_vehicle app_private.vehicles,p_driver uuid)
returns uuid language plpgsql set search_path='' as $$
declare current_driver uuid;
begin
  if p_vehicle.status<>'ACTIVE' or not exists (
    select 1 from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
    where g.id=p_driver and g.company_id=p_scope.company_id and g.role='driver' and g.active and m.active and g.site_id=p_vehicle.site_id
  ) or not app_private.supervisor_has_driver(p_scope,p_driver)
  then raise exception 'Choose an active driver within your assignment scope.' using errcode='42501'; end if;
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


create function public.vehicle_detail(p_grant uuid,p_vehicle uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; vehicle app_private.vehicles;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','supervisor','driver','accountant']::public.workspace_role[]);
  vehicle:=app_private.vehicle_in_scope(scope,p_vehicle);
  return (to_jsonb(vehicle)-'company_id')||jsonb_build_object('assignments',coalesce((
    select jsonb_agg(jsonb_build_object('id',a.id,'driver',coalesce(nullif(u.raw_user_meta_data->>'name',''),u.email),'assignedAt',a.assigned_at,'endedAt',a.ended_at) order by a.assigned_at desc)
    from (select x.* from app_private.vehicle_assignments x where x.vehicle_id=vehicle.id
      and (scope.role<>'driver' or x.driver_grant=scope.id) order by x.assigned_at desc limit 30) a
    join app_private.role_grants g on g.id=a.driver_grant join auth.users u on u.id=g.user_id
  ),'[]'));
end $$;

create function public.update_vehicle(p_grant uuid,p_vehicle uuid,p_name text,p_status text) returns void
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; vehicle app_private.vehicles;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  perform pg_advisory_xact_lock(hashtextextended(scope.company_id::text,5));
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  vehicle:=app_private.vehicle_in_scope(scope,p_vehicle);
  if coalesce(p_status,'') not in ('ACTIVE','MAINTENANCE','INACTIVE') or length(coalesce(p_name,''))>100 then
    raise exception 'Enter a valid vehicle name and status.' using errcode='22023';
  end if;
  if (vehicle.name,vehicle.status) is not distinct from (nullif(btrim(p_name),''),p_status) then return; end if;
  update app_private.vehicles set name=nullif(btrim(p_name),''),status=p_status where id=vehicle.id;
  if p_status='INACTIVE' then
    update app_private.vehicle_assignments set ended_at=now() where vehicle_id=vehicle.id and ended_at is null;
  end if;
  insert into app_private.audit(company_id,actor_id,action,target_id) values(scope.company_id,auth.uid(),'fleet.vehicle_updated',vehicle.id);
end $$;

revoke all on function app_private.supervisor_has_driver(app_private.role_grants,uuid) from public,anon,authenticated;
revoke all on function public.vehicle_detail(uuid,uuid),public.update_vehicle(uuid,uuid,text,text) from public,anon;
grant execute on function public.vehicle_detail(uuid,uuid),public.update_vehicle(uuid,uuid,text,text) to authenticated;

alter function public.fleet_save(uuid,text,uuid,jsonb) set schema app_private;
revoke all on function app_private.fleet_save(uuid,text,uuid,jsonb) from public,anon,authenticated;

create function public.fleet_save(p_grant uuid,p_action text,p_id uuid,p_data jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; requested_driver uuid;
begin
  scope:=app_private.require_workspace(p_grant);
  if scope.role='supervisor' and p_action='switch_decision' then
    select s.driver_grant into requested_driver from app_private.vehicle_switches s
    where s.id=(p_data->>'request')::uuid and s.company_id=scope.company_id;
    if requested_driver is null or not app_private.supervisor_has_driver(scope,requested_driver) then
      raise exception 'This vehicle switch is outside your crew.' using errcode='42501';
    end if;
  end if;
  return app_private.fleet_save(p_grant,p_action,p_id,p_data);
end $$;
revoke all on function public.fleet_save(uuid,text,uuid,jsonb) from public,anon;
grant execute on function public.fleet_save(uuid,text,uuid,jsonb) to authenticated;

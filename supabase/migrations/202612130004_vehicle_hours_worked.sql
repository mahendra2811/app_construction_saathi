alter table app_private.vehicle_days
  add column hours_worked numeric check (hours_worked>=0);

create or replace function public.fleet_save(p_grant uuid,p_action text,p_id uuid,p_data jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; requested_driver uuid; target uuid; v_type app_private.vehicle_types; vehicle app_private.vehicles;
  fields jsonb; custom jsonb; documents jsonb; driver uuid; v_hours_worked numeric;
begin
  scope:=app_private.require_workspace(p_grant);
  if scope.role='supervisor' and p_action='switch_decision' then
    select s.driver_grant into requested_driver from app_private.vehicle_switches s
    where s.id=(p_data->>'request')::uuid and s.company_id=scope.company_id;
    if requested_driver is null or not app_private.supervisor_has_driver(scope,requested_driver) then
      raise exception 'This vehicle switch is outside your crew.' using errcode='42501';
    end if;
  end if;
  if p_action='evening' then
    begin v_hours_worked:=nullif(p_data->>'hoursWorked','')::numeric;
    exception when others then raise exception 'Enter valid non-negative hours worked.' using errcode='22023'; end;
    if v_hours_worked<0 or v_hours_worked::text in ('NaN','Infinity','-Infinity') then
      raise exception 'Enter valid non-negative hours worked.' using errcode='22023';
    end if;
    target:=app_private.fleet_save(p_grant,p_action,p_id,p_data);
    update app_private.vehicle_days set hours_worked=v_hours_worked
      where id=target and company_id=scope.company_id;
    return target;
  end if;
  if p_action not in ('type','vehicle') then return app_private.fleet_save(p_grant,p_action,p_id,p_data); end if;

  perform pg_advisory_xact_lock(hashtextextended(scope.company_id::text,5));
  if exists(select 1 from app_private.fleet_operations where grant_id=p_grant and operation=p_id) then
    return app_private.fleet_save(p_grant,p_action,p_id,p_data);
  end if;
  if p_action='type' then
    perform app_private.require_workspace(p_grant,array['owner']::public.workspace_role[]);
    fields:=coalesce(p_data->'fields','[]');
    perform app_private.validate_vehicle_schema(fields);
    target:=app_private.fleet_save(p_grant,p_action,p_id,p_data);
    update app_private.vehicle_types set fields_schema=fields where id=target and company_id=scope.company_id;
    return target;
  end if;
  perform app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  select * into v_type from app_private.vehicle_types where id=(p_data->>'type')::uuid and company_id=scope.company_id;
  if v_type.id is null then raise exception 'Choose a vehicle type from this company.' using errcode='42501'; end if;
  if length(coalesce(btrim(p_data->>'name'),''))>100 then raise exception 'Keep the vehicle name to 100 characters.' using errcode='22023'; end if;
  driver:=nullif(p_data->>'driver','')::uuid;
  custom:=coalesce(p_data->'customValues','{}');
  documents:=coalesce(p_data->'documentDates','{}');
  perform app_private.validate_vehicle_fields(v_type.fields_schema,custom);
  perform app_private.validate_vehicle_documents(documents);
  target:=app_private.fleet_save(p_grant,p_action,p_id,p_data);
  update app_private.vehicles set custom_values=custom,document_dates=documents
    where id=target and company_id=scope.company_id returning * into vehicle;
  if driver is not null then perform app_private.set_vehicle_driver(scope,gen_random_uuid(),vehicle,driver); end if;
  if coalesce(p_data->>'status','ACTIVE')<>'ACTIVE' then
    if driver is not null then raise exception 'An inactive or maintenance vehicle cannot have a new driver assignment.' using errcode='22023'; end if;
    perform public.update_vehicle(p_grant,target,vehicle.name,p_data->>'status');
  end if;
  return target;
end $$;

revoke all on function public.fleet_save(uuid,text,uuid,jsonb) from public,anon;
grant execute on function public.fleet_save(uuid,text,uuid,jsonb) to authenticated;

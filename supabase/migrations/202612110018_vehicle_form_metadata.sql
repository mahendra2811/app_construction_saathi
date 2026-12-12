alter table app_private.vehicle_types add column fields_schema jsonb not null default '[]';
alter table app_private.vehicles add column custom_values jsonb not null default '{}';
alter table app_private.vehicles add column document_dates jsonb not null default '{}';

create function app_private.validate_vehicle_fields(p_schema jsonb,p_values jsonb) returns void
language plpgsql immutable set search_path='' as $$
declare field jsonb; field_key text; value text; choice jsonb;
begin
  if jsonb_typeof(p_schema) is distinct from 'array' or jsonb_typeof(p_values) is distinct from 'object' then
    raise exception 'Enter valid vehicle fields.' using errcode='22023';
  end if;
  if exists(select 1 from jsonb_object_keys(p_values) k where not exists(select 1 from jsonb_array_elements(p_schema) f where f->>'key'=k)) then
    raise exception 'A vehicle field is no longer available. Refresh and try again.' using errcode='22023';
  end if;
  for field in select jsonb_array_elements(p_schema) loop
    field_key:=field->>'key';
    value:=nullif(btrim(p_values->>field_key),'');
    if value is null and (field->>'required')::boolean then
      raise exception 'Enter %.',field->>'label' using errcode='22023';
    end if;
    if value is not null and (jsonb_typeof(p_values->field_key)<>'string' or length(value)>120) then
      raise exception 'Enter a value of up to 120 characters for %.',field->>'label' using errcode='22023';
    end if;
    if value is not null and field->>'type'='number' and value !~ '^-?[0-9]{1,13}(\.[0-9]{1,3})?$' then
      raise exception 'Enter a number with up to three decimal places for %.',field->>'label' using errcode='22023';
    end if;
    if value is not null and field->>'type'='select' then
      select v into choice from jsonb_array_elements(field->'options') v where v#>>'{}'=value;
      if choice is null then raise exception 'Choose an available option for %.',field->>'label' using errcode='22023'; end if;
    end if;
  end loop;
end $$;

create function app_private.validate_vehicle_schema(p_schema jsonb) returns void
language plpgsql immutable set search_path='' as $$
declare field jsonb;
begin
  if jsonb_typeof(p_schema) is distinct from 'array' then raise exception 'Enter a valid vehicle field list.' using errcode='22023'; end if;
  if jsonb_array_length(p_schema)>12 or
    (select count(distinct f->>'key') from jsonb_array_elements(p_schema) f)<>jsonb_array_length(p_schema) then
    raise exception 'Use up to 12 vehicle fields with unique keys.' using errcode='22023';
  end if;
  for field in select jsonb_array_elements(p_schema) loop
    if coalesce(field->>'key','') !~ '^[a-z][a-z0-9_]{0,39}$' or jsonb_typeof(field->'label') is distinct from 'string'
      or length(btrim(field->>'label')) not between 1 and 60 or coalesce(field->>'type','') not in ('text','number','select')
      or jsonb_typeof(field->'required') is distinct from 'boolean' then
      raise exception 'Each vehicle field needs a key, label and type.' using errcode='22023';
    end if;
    if field->>'type'='select' then
      if jsonb_typeof(field->'options') is distinct from 'array' then raise exception 'Enter the allowed choices for %.',field->>'label' using errcode='22023'; end if;
      if jsonb_array_length(field->'options') not between 1 and 20 or
        exists(select 1 from jsonb_array_elements(field->'options') v where jsonb_typeof(v)<>'string' or length(btrim(v#>>'{}')) not between 1 and 60) then
        raise exception 'Enter 1 to 20 valid choices for %.',field->>'label' using errcode='22023';
      end if;
    end if;
  end loop;
end $$;

create function app_private.validate_vehicle_documents(p_docs jsonb) returns void
language plpgsql immutable set search_path='' as $$
declare entry record;
begin
  if jsonb_typeof(p_docs) is distinct from 'object' then raise exception 'Enter valid document dates.' using errcode='22023'; end if;
  for entry in select key,value from jsonb_each(p_docs) loop
    if entry.key not in ('RC','INSURANCE','PUC','FITNESS','PERMIT') or jsonb_typeof(entry.value)<>'string' or
      (entry.value#>>'{}') !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' then raise exception 'Enter a valid expiry date.' using errcode='22023'; end if;
    perform (entry.value#>>'{}')::date;
  end loop;
end $$;

create or replace function public.fleet_save(p_grant uuid,p_action text,p_id uuid,p_data jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; requested_driver uuid; target uuid; v_type app_private.vehicle_types; vehicle app_private.vehicles;
  fields jsonb; custom jsonb; documents jsonb; driver uuid;
begin
  scope:=app_private.require_workspace(p_grant);
  if scope.role='supervisor' and p_action='switch_decision' then
    select s.driver_grant into requested_driver from app_private.vehicle_switches s
    where s.id=(p_data->>'request')::uuid and s.company_id=scope.company_id;
    if requested_driver is null or not app_private.supervisor_has_driver(scope,requested_driver) then
      raise exception 'This vehicle switch is outside your crew.' using errcode='42501';
    end if;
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

create function public.update_vehicle_form(p_grant uuid,p_vehicle uuid,p_data jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; vehicle app_private.vehicles; v_type app_private.vehicle_types;
  reg text; custom jsonb; documents jsonb;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  perform pg_advisory_xact_lock(hashtextextended(scope.company_id::text,5));
  vehicle:=app_private.vehicle_in_scope(scope,p_vehicle);
  select * into v_type from app_private.vehicle_types where id=vehicle.type_id and company_id=scope.company_id;
  reg:=upper(btrim(p_data->>'registration'));
  if reg is null or length(reg) not between 1 and 40 then raise exception 'Enter a registration of up to 40 characters.' using errcode='22023'; end if;
  custom:=coalesce(p_data->'customValues',vehicle.custom_values);
  documents:=coalesce(p_data->'documentDates',vehicle.document_dates);
  perform app_private.validate_vehicle_fields(v_type.fields_schema,custom);
  perform app_private.validate_vehicle_documents(documents);
  perform public.update_vehicle(p_grant,p_vehicle,btrim(p_data->>'name'),p_data->>'status');
  update app_private.vehicles set registration=reg,custom_values=custom,document_dates=documents
    where id=p_vehicle and company_id=scope.company_id;
  insert into app_private.audit(company_id,actor_id,action,target_id) values(scope.company_id,auth.uid(),'fleet.vehicle_form_updated',p_vehicle);
end $$;

revoke execute on function app_private.validate_vehicle_fields(jsonb,jsonb),app_private.validate_vehicle_schema(jsonb),
  app_private.validate_vehicle_documents(jsonb) from public,anon,authenticated;
revoke all on function public.update_vehicle_form(uuid,uuid,jsonb) from public,anon;
grant execute on function public.update_vehicle_form(uuid,uuid,jsonb) to authenticated;

create or replace function public.fleet_snapshot_period(p_grant uuid,p_site uuid default null,p_from date default null,p_to date default null) returns jsonb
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
    'types',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'name',t.name,'tracking',t.tracking,'fields',t.fields_schema) order by t.name) from app_private.vehicle_types t where t.company_id=scope.company_id),'[]'),
    'vehicles',coalesce((select jsonb_agg((to_jsonb(v)-'company_id'-'custom_values'-'document_dates')||jsonb_build_object(
      'tracking',t.tracking,'driver_grant',a.driver_grant,'typeId',v.type_id,
      'customValues',case when scope.role<>'driver' or a.driver_grant=scope.id then v.custom_values else '{}'::jsonb end,
      'documentDates',case when scope.role<>'driver' or a.driver_grant=scope.id then v.document_dates else '{}'::jsonb end) order by v.registration)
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

create or replace function public.fleet_snapshot(p_grant uuid,p_site uuid default null)
returns jsonb language sql stable security invoker set search_path='' as $$
  select public.fleet_snapshot_period(p_grant,p_site,null,null)
$$;

-- Keep the Android and TechBuilder material forms on the same 0.01 quantity
-- precision while retaining the existing stock and idempotency checks.
create or replace function public.save_material_movement(p_grant uuid,p_id uuid,p_site uuid,p_kind text,p_material uuid,p_quantity numeric,
  p_date date,p_counterpart uuid default null,p_dispatch uuid default null,p_remark text default null)
returns uuid language plpgsql security definer set search_path = '' as $$
declare scope app_private.role_grants; current_site uuid; source app_private.material_movements; previous app_private.material_movements; balance numeric;
begin
  scope := app_private.require_workspace(p_grant,array['owner','site_manager','supervisor']::public.workspace_role[]);
  current_site := app_private.site_scope(scope,p_site);
  if p_kind='RECEIVE' then
    select * into source from app_private.material_movements where id=p_dispatch and company_id=scope.company_id
       and counterpart_site_id=current_site and kind='DISPATCH' for update;
    if source.id is null then raise exception 'This dispatch is unavailable.' using errcode='42501'; end if;
    p_counterpart:=source.site_id;
    p_material:=source.material_id;
  elsif p_kind not in ('IN','CONSUME','DISPATCH') or p_dispatch is not null then
    raise exception 'Select a valid material movement.' using errcode='22023';
  end if;
  if p_id is null or p_quantity is null or p_quantity<=0 or p_quantity<>round(p_quantity,2)
    or p_date is null then
    raise exception 'Enter a valid date and quantity with up to two decimal places.' using errcode='22023';
  end if;
  if not exists(select 1 from app_private.materials m where m.id=p_material and m.company_id=scope.company_id and m.active
    and (m.site_id is null or m.site_id=current_site or p_kind in ('CONSUME','DISPATCH','RECEIVE'))) then
    raise exception 'This material is unavailable.' using errcode='42501';
  end if;
  if p_kind='DISPATCH' and (p_counterpart is null or p_counterpart=current_site or not exists (
      select 1 from app_private.sites s where s.id=p_counterpart and s.company_id=scope.company_id and s.active
  )) then raise exception 'Choose another active site.' using errcode='22023'; end if;
  perform pg_advisory_xact_lock(hashtextextended(current_site||':'||p_material,3));
  select * into previous from app_private.material_movements where id=p_id;
  if previous.id is not null then
    if (previous.actor_id,previous.company_id,previous.site_id) is distinct from (auth.uid(),scope.company_id,current_site) then
      raise exception 'This movement is unavailable.' using errcode='42501'; end if;
    if (previous.kind,previous.material_id,previous.quantity,previous.business_date,previous.counterpart_site_id,previous.dispatch_id,previous.remark)
      is distinct from (p_kind,p_material,p_quantity,p_date,p_counterpart,p_dispatch,p_remark) then
      raise exception 'This request was already saved with different details.' using errcode='22023'; end if;
    return p_id;
  end if;
  if length(coalesce(p_remark,''))>2000 then
    raise exception 'Keep the material notes to 2,000 characters.' using errcode='22023';
  end if;
  if exists(select 1 from app_private.materials m where m.id=p_material and m.company_id=scope.company_id and lower(btrim(m.name))='other')
    and nullif(btrim(p_remark),'') is null then
    raise exception 'Describe what this material is.' using errcode='22023';
  end if;
  perform app_private.check_business_date(scope,p_date);
  if p_kind in ('CONSUME','DISPATCH') then
    select coalesce(sum(case when kind in ('IN','RECEIVE') then quantity else -quantity end),0) into balance
      from app_private.material_movements where company_id=scope.company_id and site_id=current_site and material_id=p_material;
    if balance<p_quantity then raise exception 'The site does not have enough stock.' using errcode='23514'; end if;
  end if;
  insert into app_private.material_movements(id,company_id,site_id,material_id,kind,quantity,counterpart_site_id,dispatch_id,actor_id,business_date,remark)
  values(p_id,scope.company_id,current_site,p_material,p_kind,p_quantity,p_counterpart,p_dispatch,auth.uid(),p_date,p_remark);
  insert into app_private.audit(company_id,actor_id,action,target_id) values(scope.company_id,auth.uid(),'material.'||lower(p_kind),p_id);
  return p_id;
end $$;

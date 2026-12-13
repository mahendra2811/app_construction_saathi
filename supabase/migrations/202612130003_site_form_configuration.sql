create function public.site_form_configuration_save(p_grant uuid,p_forms jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid; form record; field record; allowed text[];
begin
  scope:=app_private.require_workspace(p_grant,array['site_manager']::public.workspace_role[]);
  site:=app_private.site_scope(scope,null);
  if site is null or jsonb_typeof(p_forms) is distinct from 'object'
    or exists(select 1 from jsonb_object_keys(p_forms) as keys(key) where key not in ('expense','expenseRequest','fuel','damage','progress','materialEntry','complaint','vehicleSwitch')) then
    raise exception 'Choose valid form settings.' using errcode='22023';
  end if;
  for form in select key,value from jsonb_each(p_forms) loop
    if jsonb_typeof(form.value) is distinct from 'object' or jsonb_typeof(form.value->'fields') is distinct from 'object' then
      raise exception 'Choose valid form fields.' using errcode='22023';
    end if;
    allowed:=case form.key
      when 'expense' then array['billPhoto','extraPhotos','remark','vendor']
      when 'expenseRequest' then array['billPhoto','extraPhotos','remark','voiceNote','vendor']
      when 'fuel' then array['receiptPhoto','odometer']
      when 'damage' then array['photos','note']
      when 'progress' then array['photo']
      when 'materialEntry' then array['photo','remark']
      when 'complaint' then array['photos']
      when 'vehicleSwitch' then array['note']
    end;
    if exists(select 1 from jsonb_object_keys(form.value->'fields') as keys(key) where not (key=any(allowed))) then
      raise exception 'This field cannot be configured in the selected form.' using errcode='22023';
    end if;
    for field in select key,value from jsonb_each(form.value->'fields') loop
      if jsonb_typeof(field.value) is distinct from 'object'
        or jsonb_typeof(field.value->'visible') is distinct from 'boolean'
        or jsonb_typeof(field.value->'required') is distinct from 'boolean'
        or exists(select 1 from jsonb_object_keys(field.value) as keys(key) where key not in ('visible','required')) then
        raise exception 'Each field needs Shown or Hidden and Required or Optional settings.' using errcode='22023';
      end if;
    end loop;
  end loop;
  update app_private.sites set form_policy=coalesce(form_policy,'{}'::jsonb)||jsonb_build_object('formsConfig',p_forms)
    where id=site and company_id=scope.company_id;
  insert into app_private.audit(company_id,actor_id,action,target_id)
  values(scope.company_id,auth.uid(),'site_form_configuration.updated',site);
end $$;

revoke all on function public.site_form_configuration_save(uuid,jsonb) from public,anon;
grant execute on function public.site_form_configuration_save(uuid,jsonb) to authenticated;

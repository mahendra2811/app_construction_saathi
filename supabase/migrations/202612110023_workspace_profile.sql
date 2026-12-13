create function public.workspace_profile(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; person app_private.people;
begin
  scope:=app_private.require_workspace(p_grant);
  select p.* into person from app_private.people p
    where p.company_id=scope.company_id and p.user_id=scope.user_id and p.active
      and (scope.site_id is null or p.site_id=scope.site_id)
    order by p.id limit 1;
  return jsonb_build_object(
    'name',(select coalesce(nullif(btrim(u.raw_user_meta_data->>'name'),''),person.name,u.email) from auth.users u where u.id=scope.user_id),
    'email',(select u.email from auth.users u where u.id=scope.user_id),
    'site',(select s.name from app_private.sites s where s.company_id=scope.company_id and s.id=coalesce(scope.site_id,person.site_id)),
    'person',case when person.id is not null then jsonb_build_object('id',person.id,'phone',person.phone,
      'guardianName',person.guardian_name,'guardianPhone',person.guardian_phone) end,
    'money',coalesce((select jsonb_agg(jsonb_build_object('id',x.id,'kind',x.kind,'date',x.business_date,
      'amountPaise',x.amount_paise::text,'state',x.state) order by x.business_date desc,x.id desc) from (
      select e.id,e.kind,e.business_date,e.amount_paise,e.state
      from app_private.money_entries e
      where e.company_id=scope.company_id and e.to_grant=scope.id and e.state<>'VOID'
        and (scope.site_id is null or e.site_id=scope.site_id)
      order by e.business_date desc,e.id desc limit 30
    ) x),'[]'));
end $$;

create function public.save_profile_guardian(p_grant uuid,p_person uuid,p_name text,p_phone text) returns void
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; person app_private.people; guardian text:=nullif(btrim(p_name),'');
begin
  scope:=app_private.require_workspace(p_grant);
  if guardian is null or length(guardian)>120 or coalesce(p_phone,'') !~ '^[0-9]{10}$' then
    raise exception 'Enter a guardian name and 10-digit mobile number.' using errcode='22023';
  end if;
  select * into person from app_private.people p
    where p.id=p_person and p.user_id=scope.user_id and p.company_id=scope.company_id and p.active
      and (scope.site_id is null or p.site_id=scope.site_id) for update;
  if person.id is null then raise exception 'Your linked member is unavailable in this workspace.' using errcode='42501'; end if;
  if person.guardian_name=guardian and person.guardian_phone=p_phone then return; end if;
  if person.guardian_name is not null or person.guardian_phone is not null then
    raise exception 'Ask your Site Manager to update your guardian details.' using errcode='42501';
  end if;
  update app_private.people set guardian_name=guardian,guardian_phone=p_phone where id=person.id;
  insert into app_private.audit(company_id,actor_id,action,target_id)
    values(scope.company_id,auth.uid(),'person.guardian_added',person.id);
end $$;

revoke all on function public.workspace_profile(uuid),public.save_profile_guardian(uuid,uuid,text,text) from public,anon;
grant execute on function public.workspace_profile(uuid),public.save_profile_guardian(uuid,uuid,text,text) to authenticated;

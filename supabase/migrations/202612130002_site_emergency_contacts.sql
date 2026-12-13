create table app_private.site_contacts (
  id uuid primary key,
  company_id uuid not null references app_private.companies(id) on delete cascade,
  site_id uuid not null references app_private.sites(id) on delete cascade,
  kind text not null check (kind in ('POLICE','AMBULANCE','HOSPITAL','FIRE','SITE_OFFICE','OTHER')),
  label text not null check (length(btrim(label)) between 1 and 100),
  phone text not null check (phone ~ '^\+?[0-9]{8,15}$'),
  position integer not null check (position between 0 and 19),
  created_at timestamptz not null default now(),
  unique (site_id,position)
);

alter table app_private.site_contacts enable row level security;

create function public.site_contacts_get(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','accountant','supervisor','driver','worker']::public.workspace_role[]);
  site:=app_private.site_scope(scope,null);
  if site is null then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',c.id,'kind',c.kind,'label',c.label,'phone',c.phone)
    order by c.position,c.id) from app_private.site_contacts c where c.company_id=scope.company_id and c.site_id=site),'[]'::jsonb);
end $$;

create function public.site_contacts_save(p_grant uuid,p_contacts jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid; item jsonb; pos integer:=0; contact_kind text; contact_label text; contact_phone text;
begin
  scope:=app_private.require_workspace(p_grant,array['site_manager']::public.workspace_role[]);
  site:=app_private.site_scope(scope,null);
  if site is null or jsonb_typeof(p_contacts) is distinct from 'array' or jsonb_array_length(p_contacts)>20 then
    raise exception 'Keep up to 20 valid site contacts.' using errcode='22023';
  end if;
  for item in select value from jsonb_array_elements(p_contacts) loop
    contact_kind:=item->>'kind'; contact_label:=btrim(coalesce(item->>'label','')); contact_phone:=regexp_replace(coalesce(item->>'phone',''),'[[:space:]()-]','','g');
    if contact_kind not in ('POLICE','AMBULANCE','HOSPITAL','FIRE','SITE_OFFICE','OTHER')
      or length(contact_label) not between 1 and 100 or contact_phone !~ '^\+?[0-9]{8,15}$' then
      raise exception 'Each contact needs a type, label, and valid phone number.' using errcode='22023';
    end if;
    pos:=pos+1;
  end loop;
  delete from app_private.site_contacts where company_id=scope.company_id and site_id=site;
  pos:=0;
  for item in select value from jsonb_array_elements(p_contacts) loop
    contact_kind:=item->>'kind'; contact_label:=btrim(item->>'label'); contact_phone:=regexp_replace(item->>'phone','[[:space:]()-]','','g');
    insert into app_private.site_contacts(id,company_id,site_id,kind,label,phone,position)
    values(gen_random_uuid(),scope.company_id,site,contact_kind,contact_label,contact_phone,pos);
    pos:=pos+1;
  end loop;
  insert into app_private.audit(company_id,actor_id,action,target_id)
  values(scope.company_id,auth.uid(),'site_contacts.updated',site);
end $$;

revoke all on function public.site_contacts_get(uuid),public.site_contacts_save(uuid,jsonb) from public,anon;
grant execute on function public.site_contacts_get(uuid),public.site_contacts_save(uuid,jsonb) to authenticated;

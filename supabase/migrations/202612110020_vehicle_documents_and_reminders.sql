alter table app_private.work_notices add column vehicle_due_date date;

create table app_private.vehicle_documents (
  id uuid primary key,
  vehicle_id uuid not null references app_private.vehicles,
  kind text not null check (kind in ('RC','INSURANCE','PUC','FITNESS','PERMIT','OTHER')),
  title text not null check (length(title) between 1 and 120),
  expires_on date,
  notes text check (length(notes)<=500),
  deleted_at timestamptz
);
create index vehicle_documents_vehicle on app_private.vehicle_documents(vehicle_id) where deleted_at is null;
alter table app_private.vehicle_documents enable row level security;

create table app_private.vehicle_reminders (
  id uuid primary key,
  vehicle_id uuid not null references app_private.vehicles,
  document_id uuid references app_private.vehicle_documents,
  kind text not null check (kind in ('EXPIRY','EMI','CUSTOM')),
  title text not null check (length(title) between 1 and 120),
  due_on date not null,
  recurrence text not null check (recurrence in ('ONCE','MONTHLY','YEARLY')),
  lead_days integer not null check (lead_days between 0 and 365),
  active boolean not null default true,
  last_notified_for date,
  deleted_at timestamptz
);
create index vehicle_reminders_vehicle on app_private.vehicle_reminders(vehicle_id,due_on) where deleted_at is null;
alter table app_private.vehicle_reminders enable row level security;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('vehicle-documents','vehicle-documents',false,5242880,array['application/pdf','image/jpeg','image/png']);

create function app_private.vehicle_document_allowed(p_path text) returns boolean
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; header text;
begin
  header:=(nullif(current_setting('request.headers',true),'')::jsonb)->>'x-workspace-grant';
  if header is null or p_path !~ '^[0-9a-f-]{36}/[0-9a-f-]{36}/[0-9a-f-]{36}$' then return false; end if;
  scope:=app_private.require_workspace(header::uuid,array['owner','site_manager']::public.workspace_role[]);
  return exists(select 1 from app_private.vehicle_documents d join app_private.vehicles v on v.id=d.vehicle_id
    where d.id=split_part(p_path,'/',3)::uuid and v.id=split_part(p_path,'/',2)::uuid
      and v.company_id=scope.company_id and v.company_id=split_part(p_path,'/',1)::uuid
      and (scope.site_id is null or v.site_id=scope.site_id) and d.deleted_at is null);
exception when invalid_text_representation or insufficient_privilege then return false;
end $$;
revoke all on function app_private.vehicle_document_allowed(text) from public,anon;
grant execute on function app_private.vehicle_document_allowed(text) to authenticated;
create policy vehicle_document_read on storage.objects for select to authenticated
  using(bucket_id='vehicle-documents' and app_private.vehicle_document_allowed(name));
create policy vehicle_document_upload on storage.objects for insert to authenticated
  with check(bucket_id='vehicle-documents' and app_private.vehicle_document_allowed(name));
create policy vehicle_document_replace on storage.objects for update to authenticated
  using(bucket_id='vehicle-documents' and app_private.vehicle_document_allowed(name))
  with check(bucket_id='vehicle-documents' and app_private.vehicle_document_allowed(name));
create policy vehicle_document_remove on storage.objects for delete to authenticated
  using(bucket_id='vehicle-documents' and app_private.vehicle_document_allowed(name));

create function public.save_vehicle_vault(p_grant uuid,p_vehicle uuid,p_id uuid,p_action text,p_data jsonb default '{}')
returns text language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; vehicle app_private.vehicles; title text; target uuid; linked uuid; kind text; repeat_cycle text;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  vehicle:=app_private.vehicle_in_scope(scope,p_vehicle);
  title:=btrim(p_data->>'title');
  kind:=p_data->>'kind';
  if p_id is null then raise exception 'Select a valid record.' using errcode='22023'; end if;
  if p_action in ('document','reminder') and (title is null or length(title) not between 1 and 120) then
    raise exception 'Enter a title with up to 120 characters.' using errcode='22023';
  end if;
  if p_action='document' then
    insert into app_private.vehicle_documents as d(id,vehicle_id,kind,title,expires_on,notes)
    values(p_id,vehicle.id,kind,title,nullif(p_data->>'expiresOn','')::date,nullif(btrim(p_data->>'notes'),''))
    on conflict(id) do update set kind=excluded.kind,title=excluded.title,expires_on=excluded.expires_on,notes=excluded.notes
    where d.vehicle_id=vehicle.id and d.deleted_at is null returning d.id into target;
  elsif p_action='reminder' then
    linked:=nullif(p_data->>'documentId','')::uuid;
    if linked is not null then
      perform 1 from app_private.vehicle_documents d where d.id=linked and d.vehicle_id=vehicle.id and d.deleted_at is null for update;
      if not found then raise exception 'Choose a document from this vehicle.' using errcode='22023'; end if;
    end if;
    repeat_cycle:=coalesce(p_data->>'recurrence','ONCE');
    if nullif(p_data->>'dueOn','') is null then raise exception 'Enter a reminder due date.' using errcode='22023'; end if;
    insert into app_private.vehicle_reminders as r(id,vehicle_id,document_id,kind,title,due_on,recurrence,lead_days,active)
    values(p_id,vehicle.id,linked,kind,title,(p_data->>'dueOn')::date,repeat_cycle,
      coalesce((p_data->>'leadDays')::integer,7),coalesce((p_data->>'active')::boolean,true))
    on conflict(id) do update set document_id=excluded.document_id,kind=excluded.kind,title=excluded.title,due_on=excluded.due_on,
      recurrence=excluded.recurrence,lead_days=excluded.lead_days,active=excluded.active
    where r.vehicle_id=vehicle.id and r.deleted_at is null returning r.id into target;
  elsif p_action='delete_document' then
    update app_private.vehicle_documents d set deleted_at=coalesce(d.deleted_at,now())
      where d.id=p_id and d.vehicle_id=vehicle.id returning d.id into target;
    update app_private.vehicle_reminders set document_id=null where vehicle_id=vehicle.id and document_id=target;
  elsif p_action='delete_reminder' then
    update app_private.vehicle_reminders r set deleted_at=coalesce(r.deleted_at,now())
      where r.id=p_id and r.vehicle_id=vehicle.id returning r.id into target;
  else
    raise exception 'Choose a supported vehicle action.' using errcode='22023';
  end if;
  if target is null then raise exception 'This record is unavailable for this vehicle.' using errcode='42501'; end if;
  insert into app_private.audit(company_id,actor_id,action,target_id)
  values(scope.company_id,auth.uid(),'fleet.'||p_action,target);
  return scope.company_id||'/'||vehicle.id||'/'||target;
exception when check_violation or not_null_violation then
  raise exception 'Check the vehicle document or reminder fields.' using errcode='22023';
end $$;

create function public.vehicle_vault(p_grant uuid,p_vehicle uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; vehicle app_private.vehicles;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  vehicle:=app_private.vehicle_in_scope(scope,p_vehicle);
  return jsonb_build_object('documents',coalesce((select jsonb_agg(jsonb_build_object('id',d.id,'title',d.title,'kind',d.kind,
    'expiresOn',d.expires_on,'notes',d.notes,'path',o.name) order by d.title,d.id)
    from app_private.vehicle_documents d left join storage.objects o on o.bucket_id='vehicle-documents'
      and o.name=scope.company_id||'/'||vehicle.id||'/'||d.id
    where d.vehicle_id=vehicle.id and d.deleted_at is null),'[]'),
    'reminders',coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'title',r.title,'kind',r.kind,'dueOn',r.due_on,
      'recurrence',r.recurrence,'leadDays',r.lead_days,'active',r.active,'documentId',r.document_id) order by r.due_on,r.id)
    from app_private.vehicle_reminders r where r.vehicle_id=vehicle.id and r.deleted_at is null),'[]'));
end $$;

create function public.fleet_due_reminders(p_grant uuid,p_site uuid default null,p_days integer default 90)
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
  with candidates as (
    select r.id,r.title,r.due_on,r.recurrence,v.site_id,v.registration
    from app_private.vehicle_reminders r join app_private.vehicles v on v.id=r.vehicle_id
    where v.company_id=scope.company_id and (site is null or v.site_id=site) and r.active and r.deleted_at is null
      and r.due_on-r.lead_days<=today and r.last_notified_for is distinct from r.due_on
    order by r.due_on,r.id limit 500 for update of r skip locked
  ), notices as (
    insert into app_private.work_notices(company_id,grant_id,record_id,message,vehicle_due_date)
    select scope.company_id,g.id,c.id,c.registration||' · '||c.title||' due '||c.due_on,c.due_on
    from candidates c join app_private.role_grants g on g.company_id=scope.company_id
      join app_private.memberships m using(company_id,user_id)
    where g.active and m.active and (g.role='owner' or (g.role='site_manager' and g.site_id=c.site_id))
    on conflict do nothing
  )
  update app_private.vehicle_reminders r set last_notified_for=c.due_on,
    due_on=case c.recurrence when 'MONTHLY' then (c.due_on+interval '1 month')::date
      when 'YEARLY' then (c.due_on+interval '1 year')::date else c.due_on end
  from candidates c where r.id=c.id;
  return result;
end $$;

revoke all on function public.save_vehicle_vault(uuid,uuid,uuid,text,jsonb),public.vehicle_vault(uuid,uuid),
  public.fleet_due_reminders(uuid,uuid,integer) from public,anon;
grant execute on function public.save_vehicle_vault(uuid,uuid,uuid,text,jsonb),public.vehicle_vault(uuid,uuid),
  public.fleet_due_reminders(uuid,uuid,integer) to authenticated;

create or replace function public.open_notice(p_grant uuid,p_notice uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  scope app_private.role_grants;
  field_notice app_private.notifications;
  work_notice app_private.work_notices;
  item app_private.field_records;
  expense app_private.expense_requests;
  fuel app_private.fuel_issues;
  photos jsonb;
begin
  scope:=app_private.require_workspace(p_grant);
  select * into field_notice from app_private.notifications n where n.id=p_notice and n.grant_id=scope.id and n.company_id=scope.company_id;
  if field_notice.id is not null then
    select * into item from app_private.field_records f where f.id=field_notice.record_id and f.company_id=scope.company_id
      and app_private.field_visible(scope,f);
    if item.id is null then raise exception 'This record is no longer available.' using errcode='42501'; end if;
    select coalesce(jsonb_agg(p.path order by p.slot),'[]') into photos
    from app_private.field_photos p join storage.objects o on o.name=p.path and o.bucket_id='field-evidence'
    where p.record_id=item.id;
    update app_private.notifications set read_at=coalesce(read_at,now()) where id=p_notice;
    return jsonb_build_object('message',field_notice.message,'kind',item.kind,'number',item.number,'date',item.business_date,
      'status',item.status,'text',item.text,'resolution',item.resolution_note,'photos',photos);
  end if;
  select * into work_notice from app_private.work_notices n where n.id=p_notice and n.grant_id=scope.id and n.company_id=scope.company_id;
  if work_notice.id is null then raise exception 'This notification is unavailable.' using errcode='42501'; end if;
  if work_notice.message in ('Expense request needs a decision','Expense approved','Expense rejected','Expense request withdrawn') then
    select * into expense from app_private.expense_requests e where e.id=work_notice.record_id and e.company_id=scope.company_id
      and (scope.site_id is null or e.site_id=scope.site_id) and (scope.role in ('owner','accountant') or e.grant_id=scope.id);
    if expense.id is null then raise exception 'This expense is no longer available.' using errcode='42501'; end if;
    update app_private.work_notices set read_at=coalesce(read_at,now()) where id=p_notice;
    return jsonb_build_object('message',work_notice.message,'kind','expense','date',expense.business_date,'status',expense.status,
      'text',expense.note,'resolution',expense.decision_note,'amountPaise',expense.amount_paise::text,'recordId',expense.id,'photos','[]'::jsonb);
  end if;
  if work_notice.vehicle_due_date is not null then
    if scope.role not in ('owner','site_manager') or not exists (
      select 1 from app_private.vehicle_reminders r join app_private.vehicles v on v.id=r.vehicle_id
      where r.id=work_notice.record_id and v.company_id=scope.company_id and (scope.site_id is null or v.site_id=scope.site_id)
    ) then raise exception 'This vehicle reminder is unavailable.' using errcode='42501'; end if;
    update app_private.work_notices set read_at=coalesce(read_at,now()) where id=p_notice;
    return jsonb_build_object('message',work_notice.message,'kind','vehicle_reminder','date',work_notice.vehicle_due_date,
      'status',case when work_notice.vehicle_due_date<(now() at time zone 'Asia/Kolkata')::date then 'OVERDUE' else 'DUE' end,
      'photos','[]'::jsonb);
  end if;
  select * into fuel from app_private.fuel_issues f where f.id=work_notice.record_id and f.company_id=scope.company_id
    and f.voided_at is null and (scope.site_id is null or f.site_id=scope.site_id)
    and (scope.role in ('owner','accountant','site_manager','supervisor') or f.driver_grant=scope.id);
  if fuel.id is null then raise exception 'This diesel issuance is no longer available.' using errcode='42501'; end if;
  update app_private.work_notices set read_at=coalesce(read_at,now()) where id=p_notice;
  return jsonb_build_object('message',work_notice.message,'kind','fuel','date',fuel.business_date,'status',fuel.ack,'text',fuel.note,
    'resolution',fuel.ack_note,'litres',fuel.litres,'recordId',fuel.id,'photos','[]'::jsonb);
end $$;

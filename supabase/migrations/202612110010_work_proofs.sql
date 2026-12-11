create table app_private.work_proofs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references app_private.companies,
  grant_id uuid not null references app_private.role_grants,
  kind text not null check(kind in ('request','expense','transfer','purchase','issue','fill')),
  record_id uuid not null,
  path text not null unique,
  unique(kind,record_id)
);
alter table app_private.work_proofs enable row level security;

create function app_private.proof_scope(p_scope app_private.role_grants,p_kind text,p_record uuid,p_write boolean)
returns boolean language plpgsql stable set search_path='' as $$
declare
  company uuid;
  site uuid;
  originating_grant uuid;
  recipient uuid;
  sender uuid;
  state text;
begin
  case p_kind
    when 'request' then
      select r.company_id,r.site_id,r.grant_id,r.status into company,site,originating_grant,state
      from app_private.expense_requests r where r.id=p_record;
    when 'expense','transfer' then
      select e.company_id,e.site_id,e.grant_id,e.state,e.to_grant,e.from_grant into company,site,originating_grant,state,recipient,sender
      from app_private.money_entries e where e.id=p_record
      and ((p_kind='expense' and e.kind='EXPENSE') or (p_kind='transfer' and e.kind in ('WORK','SALARY','PERSONAL')));
    when 'purchase' then
      select b.company_id,b.site_id,b.grant_id,case when b.voided_at is null then 'OPEN' else 'VOID' end into company,site,originating_grant,state
      from app_private.fuel_batches b where b.id=p_record;
    when 'issue' then
      select i.company_id,i.site_id,i.grant_id,case when i.voided_at is not null then 'VOID' else coalesce(i.review,'OPEN') end,i.driver_grant
       into company,site,originating_grant,state,recipient from app_private.fuel_issues i where i.id=p_record;
    when 'fill' then
      select f.company_id,f.site_id,f.grant_id,coalesce(f.review,'OPEN') into company,site,originating_grant,state
      from app_private.fuel_fills f where f.id=p_record;
    else return false;
  end case;
  if company is distinct from p_scope.company_id or (p_scope.site_id is not null and site is distinct from p_scope.site_id) then return false; end if;
  if p_write then
    return originating_grant=p_scope.id and state in ('PENDING','OPEN','FLAGGED')
      and (select photos_enabled from app_private.companies where id=p_scope.company_id);
  end if;
  return p_scope.id in (originating_grant,recipient,sender)
    or case
      when p_kind='request' then p_scope.role in ('owner','accountant')
      when p_kind in ('expense','transfer') then p_scope.role in ('owner','site_manager','accountant')
      else p_scope.role in ('owner','site_manager','accountant','supervisor')
    end;
end $$;

create function public.reserve_proof(p_grant uuid,p_kind text,p_record uuid) returns text
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; object_path text;
begin
  scope:=app_private.require_workspace(p_grant);
  if not coalesce(app_private.proof_scope(scope,p_kind,p_record,true),false) then
    if coalesce(app_private.proof_scope(scope,p_kind,p_record,false),false) then
      select path into object_path from app_private.work_proofs where kind=p_kind and record_id=p_record and grant_id=p_grant;
      if object_path is not null and exists(select 1 from storage.objects where bucket_id='field-evidence' and name=object_path) then return object_path; end if;
    end if;
    raise exception 'Proof cannot be changed on this record.' using errcode='42501';
  end if;
  object_path:=scope.company_id||'/proof/'||p_kind||'/'||p_record||'.jpg';
  insert into app_private.work_proofs(company_id,grant_id,kind,record_id,path) values(scope.company_id,p_grant,p_kind,p_record,object_path)
    on conflict (kind,record_id) do nothing;
  return object_path;
end $$;

create function public.record_proof(p_grant uuid,p_kind text,p_record uuid) returns text
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; result text;
begin
  scope:=app_private.require_workspace(p_grant);
  if not coalesce(app_private.proof_scope(scope,p_kind,p_record,false),false) then
    raise exception 'This proof is unavailable.' using errcode='42501';
  end if;
  select p.path into result from app_private.work_proofs p join storage.objects o on o.bucket_id='field-evidence' and o.name=p.path
  where p.kind=p_kind and p.record_id=p_record;
  return result;
end $$;

create or replace function app_private.evidence_allowed(p_path text,p_write boolean)
returns boolean language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; record app_private.field_records; proof app_private.work_proofs; grant_header text;
begin
  grant_header:=(nullif(current_setting('request.headers',true),'')::jsonb)->>'x-workspace-grant';
  if grant_header is null then return false; end if;
  scope:=app_private.require_workspace(grant_header::uuid);
  select r.* into record from app_private.field_photos p join app_private.field_records r on r.id=p.record_id where p.path=p_path;
  if record.id is not null then
    if p_write then return record.actor_grant=scope.id and record.status='OPEN'
      and (select photos_enabled from app_private.companies where id=scope.company_id); end if;
    return app_private.field_visible(scope,record);
  end if;
  select * into proof from app_private.work_proofs p where p.path=p_path and p.company_id=scope.company_id;
  if proof.id is null then return false; end if;
  return coalesce(app_private.proof_scope(scope,proof.kind,proof.record_id,p_write),false);
exception when invalid_text_representation or insufficient_privilege then return false;
end $$;

revoke all on function app_private.proof_scope(app_private.role_grants,text,uuid,boolean) from public,anon,authenticated;
revoke all on function public.reserve_proof(uuid,text,uuid),public.record_proof(uuid,text,uuid) from public,anon;
grant execute on function public.reserve_proof(uuid,text,uuid),public.record_proof(uuid,text,uuid) to authenticated;

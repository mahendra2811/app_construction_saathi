create table app_private.release_flags (
  key text primary key,
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table app_private.release_flags enable row level security;
revoke all on app_private.release_flags from public, anon, authenticated;
insert into app_private.release_flags(key, enabled) values ('photo_uploads', false);

create function app_private.photo_uploads_enabled() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select f.enabled from app_private.release_flags f where f.key = 'photo_uploads'), false)
$$;
revoke all on function app_private.photo_uploads_enabled() from public, anon;
-- Storage policies run as the signed-in role. That role still has no access to
-- the app_private schema by name, matching the existing evidence_allowed grant.
grant execute on function app_private.photo_uploads_enabled() to authenticated;

-- The app reads this before it renders any photo control.
create function public.photo_upload_policy(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_scope app_private.role_grants;
begin
  v_scope := app_private.require_workspace(p_grant);
  return jsonb_build_object(
    'enabled', app_private.photo_uploads_enabled()
      and coalesce((select c.photos_enabled from app_private.companies c where c.id = v_scope.company_id), false),
    'maxInputBytes', 20971520, 'maxUploadBytes', 2097152, 'maxDimension', 1920);
end $$;
revoke all on function public.photo_upload_policy(uuid) from public, anon;
grant execute on function public.photo_upload_policy(uuid) to authenticated;

-- Field record photos: the trigger now asks the flag.
create or replace function app_private.reject_new_field_photos() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not app_private.photo_uploads_enabled() then
    raise exception 'Photo uploads are currently disabled.' using errcode = '42501';
  end if;
  return new;
end $$;

-- Storage writes: flag first, then the existing company, record and role checks.
drop policy field_evidence_upload on storage.objects;
create policy field_evidence_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'field-evidence' and app_private.photo_uploads_enabled()
    and app_private.evidence_allowed(name, true));
drop policy field_evidence_replace on storage.objects;
create policy field_evidence_replace on storage.objects for update to authenticated
  using (bucket_id = 'field-evidence' and app_private.photo_uploads_enabled()
    and app_private.evidence_allowed(name, true))
  with check (bucket_id = 'field-evidence' and app_private.photo_uploads_enabled()
    and app_private.evidence_allowed(name, true));

create or replace function public.record_proof_upload_allowed(p_grant uuid, p_kind text, p_record uuid)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare v_scope app_private.role_grants;
begin
  v_scope := app_private.require_workspace(p_grant);
  return app_private.photo_uploads_enabled()
    and coalesce(app_private.proof_scope(v_scope, p_kind, p_record, true), false);
end $$;

create or replace function public.reserve_proof(p_grant uuid, p_kind text, p_record uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare v_scope app_private.role_grants; v_path text;
begin
  v_scope := app_private.require_workspace(p_grant);
  if not app_private.photo_uploads_enabled() then
    raise exception 'Photo uploads are currently disabled.' using errcode = '42501';
  end if;
  if not coalesce(app_private.proof_scope(v_scope, p_kind, p_record, true), false) then
    -- A retry after a finished upload returns the same path.
    if coalesce(app_private.proof_scope(v_scope, p_kind, p_record, false), false) then
      select w.path into v_path from app_private.work_proofs w
      join storage.objects o on o.bucket_id = 'field-evidence' and o.name = w.path
      where w.kind = p_kind and w.record_id = p_record and w.grant_id = p_grant;
      if v_path is not null then return v_path; end if;
    end if;
    raise exception 'Proof cannot be changed on this record.' using errcode = '42501';
  end if;
  v_path := v_scope.company_id || '/proof/' || p_kind || '/' || p_record || '.jpg';
  insert into app_private.work_proofs(company_id, grant_id, kind, record_id, path)
  values (v_scope.company_id, p_grant, p_kind, p_record, v_path)
  on conflict (kind, record_id) do nothing;
  return v_path;
end $$;

-- The old guard read a setting current PostgREST does not send, so it never fired.
-- The release flag is now the real gate; photos_enabled is the Owner's own preference.
drop trigger guard_record_evidence_policy on app_private.companies;
drop function app_private.guard_record_evidence_policy();
notify pgrst, 'reload schema';

-- Pause every photo upload path while retaining authorized reads of existing evidence.

-- Record forms must not be able to create photo metadata, even if a company flag
-- is changed by a privileged operator or a client calls an RPC directly.
create function app_private.reject_new_field_photos()
returns trigger language plpgsql set search_path = '' as $$
begin
  raise exception 'Photo uploads are currently disabled.' using errcode = '42501';
end $$;

create trigger disable_new_field_photos
before insert or update on app_private.field_photos
for each row execute function app_private.reject_new_field_photos();

-- Disallow direct Storage uploads/replacements to the record-evidence bucket.
drop policy if exists field_evidence_upload on storage.objects;
create policy field_evidence_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'field-evidence' and false);

drop policy if exists field_evidence_replace on storage.objects;
create policy field_evidence_replace on storage.objects for update to authenticated
  using (bucket_id = 'field-evidence' and false)
  with check (bucket_id = 'field-evidence' and false);

-- Existing vehicle documents remain readable; only new PDFs may be uploaded.
update storage.buckets
set allowed_mime_types = array['application/pdf']
where id = 'vehicle-documents';

-- Keep the legacy RPC callable for compatibility, but it can no longer reserve
-- a path for a new proof upload. Existing proof reads remain governed by RLS.
create or replace function public.reserve_proof(p_grant uuid, p_kind text, p_record uuid)
returns text language plpgsql security definer set search_path = '' as $$
begin
  perform app_private.require_workspace(p_grant);
  raise exception 'Photo uploads are currently disabled.' using errcode = '42501';
end $$;

create or replace function public.record_proof_upload_allowed(p_grant uuid, p_kind text, p_record uuid)
returns boolean language plpgsql stable security definer set search_path = '' as $$
begin
  perform app_private.require_workspace(p_grant);
  return false;
end $$;

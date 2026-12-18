-- Record evidence is opt-in and defaults off for every workspace. Only a
-- trusted operator can enable it after local/staging verification.
alter table app_private.companies
  alter column photos_enabled set default false;

update app_private.companies set photos_enabled = false
where photos_enabled is distinct from false;

-- The existing company settings RPC accepts client JSON. Block enabling the
-- feature through an authenticated client; a trusted operator may set the
-- flag directly in the project control plane after verification.
create function app_private.guard_record_evidence_policy()
returns trigger language plpgsql set search_path = '' as $$
declare request_role text := current_setting('request.jwt.claim.role', true);
begin
  if new.photos_enabled and not coalesce(old.photos_enabled,false)
    and request_role = 'authenticated' then
    raise exception 'Record evidence is disabled by the release policy.' using errcode='42501';
  end if;
  return new;
end $$;

create trigger guard_record_evidence_policy
before update of photos_enabled on app_private.companies
for each row execute function app_private.guard_record_evidence_policy();

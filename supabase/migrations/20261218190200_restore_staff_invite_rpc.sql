alter table app_private.invites
  add column if not exists person_id uuid references app_private.people(id);

create or replace function public.save_staff_and_invite(
  p_grant uuid,
  p_operation uuid,
  p_person jsonb,
  p_role public.workspace_role,
  p_access_site uuid
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  scope app_private.role_grants;
  person_id uuid;
  person_email text;
  invite_data jsonb;
begin
  scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  if p_person is null or jsonb_typeof(p_person) is distinct from 'object' then
    raise exception 'Enter valid staff details.' using errcode = '22023';
  end if;
  person_email := lower(btrim(p_person ->> 'email'));
  if person_email is null
    or person_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    or length(person_email) > 254 then
    raise exception 'Enter a valid staff email address.' using errcode = '22023';
  end if;
  if nullif(btrim(p_person ->> 'phone'), '') is null
    or length(btrim(p_person ->> 'phone')) not between 8 and 16
    or btrim(p_person ->> 'phone') !~ '^\+?[0-9]+$'
    or nullif(btrim(p_person ->> 'name'), '') is null then
    raise exception 'Enter the staff name and phone number.' using errcode = '22023';
  end if;
  if p_person ->> 'siteId' is null or p_person ->> 'siteId' = '' then
    raise exception 'Choose the staff member’s work site.' using errcode = '22023';
  end if;
  perform app_private.site_scope(scope, (p_person ->> 'siteId')::uuid);
  person_id := public.save_member_form(
    p_grant,
    p_operation,
    p_person || jsonb_build_object('email', person_email)
  );
  if not exists (
    select 1 from app_private.people p
    where p.id = person_id and p.company_id = scope.company_id
      and p.email = person_email and p.site_id = (p_person ->> 'siteId')::uuid
  ) then
    raise exception 'The staff record does not match the invitation details.' using errcode = '22023';
  end if;

  invite_data := public.create_invite(p_grant, person_email, p_role, p_access_site);
  update app_private.invites i
    set person_id = save_staff_and_invite.person_id
    where i.id = (invite_data ->> 'id')::uuid and i.company_id = scope.company_id;
  return invite_data || jsonb_build_object('person_id', person_id, 'company_id', scope.company_id);
end $$;

revoke all on function public.save_staff_and_invite(uuid,uuid,jsonb,public.workspace_role,uuid)
  from public, anon;
grant execute on function public.save_staff_and_invite(uuid,uuid,jsonb,public.workspace_role,uuid)
  to authenticated;

notify pgrst, 'reload schema';

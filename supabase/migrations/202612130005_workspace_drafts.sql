create table app_private.workspace_drafts (
  user_id uuid not null references auth.users on delete cascade,
  company_id uuid not null references app_private.companies on delete cascade,
  grant_id uuid not null references app_private.role_grants on delete cascade,
  kind text not null check (kind in ('progress','damage','complaint')),
  data jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 16384),
  updated_at timestamptz not null default now(),
  primary key (user_id, grant_id, kind)
);
alter table app_private.workspace_drafts enable row level security;
revoke all on app_private.workspace_drafts from public, anon, authenticated;

create function public.workspace_draft_get(p_grant uuid,p_kind text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  if p_kind is null or p_kind not in ('progress','damage','complaint') then
    raise exception 'This draft type is unavailable.' using errcode='22023';
  end if;
  scope := app_private.require_workspace(p_grant);
  return (select d.data from app_private.workspace_drafts d
    where d.user_id=auth.uid() and d.company_id=scope.company_id and d.grant_id=scope.id and d.kind=p_kind);
end $$;

create function public.workspace_draft_save(p_grant uuid,p_kind text,p_data jsonb)
returns timestamptz language plpgsql security definer set search_path = '' as $$
declare scope app_private.role_grants; saved_at timestamptz;
begin
  if p_kind is null or p_kind not in ('progress','damage','complaint') then
    raise exception 'This draft type is unavailable.' using errcode='22023';
  end if;
  if p_data is null or jsonb_typeof(p_data)<>'object' or octet_length(p_data::text)>16384
    or p_data ? 'photos' then
    raise exception 'This draft contains unsupported data.' using errcode='22023';
  end if;
  scope := app_private.require_workspace(p_grant);
  insert into app_private.workspace_drafts(user_id,company_id,grant_id,kind,data,updated_at)
    values(auth.uid(),scope.company_id,scope.id,p_kind,p_data,now())
    on conflict(user_id,grant_id,kind) do update set data=excluded.data,updated_at=excluded.updated_at
    returning updated_at into saved_at;
  return saved_at;
end $$;

create function public.workspace_draft_delete(p_grant uuid,p_kind text)
returns void language plpgsql security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  if p_kind is null or p_kind not in ('progress','damage','complaint') then
    raise exception 'This draft type is unavailable.' using errcode='22023';
  end if;
  scope := app_private.require_workspace(p_grant);
  delete from app_private.workspace_drafts d
    where d.user_id=auth.uid() and d.company_id=scope.company_id and d.grant_id=scope.id and d.kind=p_kind;
end $$;

revoke all on function public.workspace_draft_get(uuid,text) from public, anon;
revoke all on function public.workspace_draft_save(uuid,text,jsonb) from public, anon;
revoke all on function public.workspace_draft_delete(uuid,text) from public, anon;
grant execute on function public.workspace_draft_get(uuid,text) to authenticated;
grant execute on function public.workspace_draft_save(uuid,text,jsonb) to authenticated;
grant execute on function public.workspace_draft_delete(uuid,text) to authenticated;

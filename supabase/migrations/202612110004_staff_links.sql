create function public.set_person_login(p_grant uuid,p_person uuid,p_user uuid default null) returns void
language plpgsql security definer set search_path = '' as $$
declare scope app_private.role_grants; person app_private.people;
begin
  scope:=app_private.require_workspace(p_grant,array['owner']::public.workspace_role[]);
  select * into person from app_private.people p where p.company_id=scope.company_id and p.id=p_person and p.active for update;
  if person.id is null or (p_user is not null and not exists(
    select 1 from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
    where g.company_id=scope.company_id and g.user_id=p_user and g.active and m.active and (g.site_id is null or g.site_id=person.site_id)
  )) then raise exception 'The person or login is unavailable at this site.' using errcode='42501'; end if;
  if person.user_id is not distinct from p_user then return; end if;
  if p_user is not null then
    perform pg_advisory_xact_lock(hashtextextended(scope.company_id||':'||p_user,4));
    if exists(select 1 from app_private.people p where p.company_id=scope.company_id and p.active and p.id<>p_person and p.user_id=p_user) then
      raise exception 'This login is already linked to another person.' using errcode='23505';
    end if;
  end if;
  update app_private.people set user_id=p_user where id=p_person;
  insert into app_private.audit(company_id,actor_id,action,target_id)
  values(scope.company_id,auth.uid(),case when p_user is null then 'person.login_unlinked' else 'person.login_linked' end,p_person);
end $$;
revoke all on function public.set_person_login(uuid,uuid,uuid) from public,anon;
grant execute on function public.set_person_login(uuid,uuid,uuid) to authenticated;

-- Match the TechBuilder Khata hub permissions and provide a complete, scoped
-- "Who holds what" read for the mobile app.
create or replace function public.money_rollup(p_grant uuid,p_site uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','accountant']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  return coalesce((
    select jsonb_agg(jsonb_build_object(
      'id',person.user_id,'name',person.name,
      'role',person.role,
      'received',person.received::text,'given',person.given::text,
      'spent',person.spent::text,'balance',(person.received-person.given-person.funded_spent)::text
    ) order by person.name,person.user_id)
    from (
      select p.user_id,p.name,
        (array_agg(p.role order by case p.role when 'owner' then 5 when 'accountant' then 4 when 'site_manager' then 3 when 'supervisor' then 2 else 1 end desc))[1] role,
        sum(p.received)::bigint received,sum(p.given)::bigint given,sum(p.spent)::bigint spent,
        sum(case when p.role='supervisor' then 0 else p.spent end)::bigint funded_spent
      from (
        select g.user_id,g.role,coalesce(nullif(u.raw_user_meta_data->>'name',''),u.email) name,
          coalesce(x.received,0)::bigint received,coalesce(x.given,0)::bigint given,coalesce(x.spent,0)::bigint spent
        from app_private.role_grants g
        join app_private.memberships m using(company_id,user_id)
        join auth.users u on u.id=g.user_id
        left join lateral (
          select
            coalesce(sum(e.amount_paise) filter(where e.kind='WORK' and e.to_grant=g.id),0) received,
            coalesce(sum(e.amount_paise) filter(where e.kind='WORK' and e.from_grant=g.id),0) given,
            coalesce(sum(e.amount_paise) filter(where e.kind='EXPENSE' and e.method='CASH' and e.grant_id=g.id),0) spent
          from app_private.money_entries e
          where e.company_id=scope.company_id and e.state<>'VOID' and (site is null or e.site_id=site)
        ) x on true
        where g.company_id=scope.company_id and g.active and m.active
          and (site is null or g.site_id=site)
      ) p
      group by p.user_id,p.name
    ) person
  ),'[]');
end $$;
revoke all on function public.money_rollup(uuid,uuid) from public,anon;
grant execute on function public.money_rollup(uuid,uuid) to authenticated;

-- Site Managers can decide expense requests in TechBuilder's Khata approvals page.
do $$
declare definition text;
begin
  select pg_get_functiondef('public.money_save(uuid,text,uuid,jsonb)'::regprocedure) into definition;
  if position('array[''owner'',''accountant'']::public.workspace_role[]' in definition)>0 then
    definition:=replace(definition,
      'array[''owner'',''accountant'']::public.workspace_role[]',
      'array[''owner'',''site_manager'',''accountant'']::public.workspace_role[]');
    execute definition;
  elsif position('array[''owner'',''site_manager'',''accountant'']::public.workspace_role[]' in definition)=0 then
    raise exception 'Could not locate the expected money approval permission check.';
  end if;
end $$;

-- A Site Manager's approvals queue contains requests from the whole site, not only their own.
do $$
declare definition text;
begin
  select pg_get_functiondef('public.money_snapshot_period(uuid,uuid,uuid,date,uuid,date,date)'::regprocedure) into definition;
  if position('scope.role in (''owner'',''accountant'') or x.grant_id=scope.id' in definition)>0 then
    definition:=replace(definition,
      'scope.role in (''owner'',''accountant'') or x.grant_id=scope.id',
      'scope.role in (''owner'',''site_manager'',''accountant'') or x.grant_id=scope.id');
    execute definition;
  elsif position('scope.role in (''owner'',''site_manager'',''accountant'') or x.grant_id=scope.id' in definition)=0 then
    raise exception 'Could not locate the expected money request visibility check.';
  end if;
end $$;

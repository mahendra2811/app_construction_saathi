create table app_private.work_notices (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references app_private.companies,
  grant_id uuid not null references app_private.role_grants,
  record_id uuid not null,
  message text not null,
  created_at timestamptz not null default now(),
  read_at timestamptz,
  unique(grant_id,record_id,message)
);
create index work_notices_grant on app_private.work_notices(grant_id,created_at desc,id desc);
alter table app_private.work_notices enable row level security;

create function app_private.expense_notice() returns trigger language plpgsql set search_path='' as $$
begin
  if tg_op='INSERT' then
    insert into app_private.work_notices(company_id,grant_id,record_id,message)
    select new.company_id,g.id,new.id,'Expense request needs a decision'
    from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
    where g.company_id=new.company_id and g.role in ('owner','accountant') and g.active and m.active
      and g.user_id<>new.requested_by and (g.site_id is null or g.site_id=new.site_id)
    on conflict do nothing;
  elsif new.status is distinct from old.status then
    insert into app_private.work_notices(company_id,grant_id,record_id,message)
    values(new.company_id,new.grant_id,new.id,case new.status when 'APPROVED' then 'Expense approved'
      when 'REJECTED' then 'Expense rejected' else 'Expense request withdrawn' end)
    on conflict do nothing;
  end if;
  return new;
end $$;
create trigger expense_notice after insert or update of status on app_private.expense_requests
for each row execute function app_private.expense_notice();

create function app_private.fuel_notice() returns trigger language plpgsql set search_path='' as $$
begin
  if tg_op='INSERT' and new.driver_grant is not null then
    insert into app_private.work_notices(company_id,grant_id,record_id,message)
    values(new.company_id,new.driver_grant,new.id,'Diesel issued to your vehicle') on conflict do nothing;
  elsif tg_op='UPDATE' and new.ack='FLAGGED' and new.ack is distinct from old.ack then
    insert into app_private.work_notices(company_id,grant_id,record_id,message)
    select new.company_id,g.id,new.id,'Driver flagged a diesel issuance'
    from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
    where g.company_id=new.company_id and g.active and m.active
      and (g.id=new.grant_id or (g.role in ('owner','site_manager','accountant') and (g.site_id is null or g.site_id=new.site_id)))
    on conflict do nothing;
  end if;
  return new;
end $$;
create trigger fuel_notice after insert or update of ack on app_private.fuel_issues
for each row execute function app_private.fuel_notice();

create or replace function public.field_notifications(p_grant uuid,p_read uuid default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants;
begin
  scope:=app_private.require_workspace(p_grant);
  if p_read is not null then
    update app_private.notifications set read_at=coalesce(read_at,now()) where id=p_read and grant_id=scope.id;
    update app_private.work_notices set read_at=coalesce(read_at,now()) where id=p_read and grant_id=scope.id;
  end if;
  return coalesce((select jsonb_agg(to_jsonb(n) order by n.created_at desc,n.id desc) from (
    select * from (
      select id,record_id,message,created_at,read_at from app_private.notifications where grant_id=scope.id
      union all select id,record_id,message,created_at,read_at from app_private.work_notices where grant_id=scope.id
    ) notices order by created_at desc,id desc limit 40
  ) n),'[]');
end $$;

create or replace function public.workspace_home(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant);
  return jsonb_build_object(
    'companyName', (select name from app_private.companies where id=scope.company_id),
    'role', scope.role,
    'siteName', (select name from app_private.sites where id=scope.site_id),
    'unread', (select count(*) from app_private.notifications where grant_id=scope.id and read_at is null)
      + (select count(*) from app_private.work_notices where grant_id=scope.id and read_at is null),
    'openComplaints', (select count(*) from app_private.field_records f where f.company_id=scope.company_id
      and f.kind='complaint' and f.status='OPEN' and app_private.field_visible(scope,f)),
    'siteCount',case when scope.role='owner' then
      (select count(*) from app_private.sites where company_id=scope.company_id and active) end
  );
end $$;
revoke all on function app_private.expense_notice(),app_private.fuel_notice() from public,anon,authenticated;

create function public.salary_bill(p_grant uuid,p_site uuid,p_from date,p_to date) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','accountant']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  if p_from is null or p_to is null or p_from>p_to or p_to-p_from>366 then
    raise exception 'Choose a salary billing period of one year or less.' using errcode='22023';
  end if;
  return jsonb_build_object(
    'total',(select coalesce(sum(e.amount_paise),0)::text from app_private.money_entries e
      where e.company_id=scope.company_id and (site is null or e.site_id=site) and e.kind='SALARY'
        and e.state<>'VOID' and e.business_date between p_from and p_to),
    'rows',coalesce((select jsonb_agg(jsonb_build_object('id',e.to_grant,'name',e.name,'rate',e.rate,'paid',e.paid) order by e.name,e.to_grant)
      from (select m.to_grant,coalesce(p.name,u.raw_user_meta_data->>'name',u.email) name,
        (select r.rate_paise::text from app_private.salary_rates r where r.person_id=p.id and r.effective_date<=p_to order by r.effective_date desc limit 1) rate,
        sum(m.amount_paise)::text paid
        from app_private.money_entries m join app_private.role_grants g on g.id=m.to_grant join auth.users u on u.id=g.user_id
        left join app_private.people p on p.id=m.person_id
        where m.company_id=scope.company_id and (site is null or m.site_id=site) and m.kind='SALARY'
          and m.state<>'VOID' and m.business_date between p_from and p_to
        group by m.to_grant,p.id,u.id) e),'[]')
  );
end $$;
revoke all on function public.salary_bill(uuid,uuid,date,date) from public,anon;
grant execute on function public.salary_bill(uuid,uuid,date,date) to authenticated;

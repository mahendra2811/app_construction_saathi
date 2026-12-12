alter table app_private.people add column reference text check(length(reference)<=200);

create table app_private.member_onboarding_operations (
  grant_id uuid not null references app_private.role_grants,
  operation uuid not null,
  payload jsonb not null,
  person_id uuid not null references app_private.people,
  primary key(grant_id,operation)
);
alter table app_private.member_onboarding_operations enable row level security;

create table app_private.member_pay_records (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null,
  site_id uuid not null,
  person_id uuid not null,
  pay_period text not null check (pay_period in ('DAILY','MONTHLY','YEARLY')),
  amount_paise bigint not null check(amount_paise>0),
  owner_only boolean not null default false,
  grant_id uuid not null references app_private.role_grants,
  effective_date date not null,
  created_at timestamptz not null default now(),
  foreign key(company_id,site_id,person_id) references app_private.people(company_id,site_id,id)
);
alter table app_private.member_pay_records enable row level security;
create index member_pay_history on app_private.member_pay_records(company_id,site_id,person_id,effective_date desc,created_at desc);

create function public.save_member_form(p_grant uuid,p_operation uuid,p_data jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; person uuid; site uuid; crew uuid; previous app_private.member_onboarding_operations;
reference_note text; pay_period text; amount bigint; private_pay boolean;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  if p_operation is null or jsonb_typeof(p_data) is distinct from 'object' then
    raise exception 'Enter valid member details.' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_grant||':'||p_operation,17));
  select * into previous from app_private.member_onboarding_operations where grant_id=p_grant and operation=p_operation;
  if previous.person_id is not null then
    if previous.payload is distinct from p_data then raise exception 'This member form was already saved with different details.' using errcode='22023'; end if;
    return previous.person_id;
  end if;
  site:=app_private.site_scope(scope,nullif(p_data->>'siteId','')::uuid);
  crew:=nullif(p_data->>'crewId','')::uuid;
  reference_note:=nullif(btrim(p_data->>'reference'),'');
  pay_period:=nullif(p_data->>'payPeriod','');
  amount:=nullif(p_data->>'payAmountPaise','')::bigint;
  private_pay:=coalesce((p_data->>'ownerOnly')::boolean,false);
  if length(coalesce(reference_note,''))>200 or length(coalesce(btrim(p_data->>'remark'),''))>200 then
    raise exception 'Keep notes and reference to 200 characters each.' using errcode='22023';
  end if;
  if (amount is not null or pay_period is not null or private_pay)
    and (amount is null or amount<=0 or coalesce(pay_period,'') not in ('DAILY','MONTHLY','YEARLY')) then
    raise exception 'Enter a positive pay amount and select a pay period.' using errcode='22023';
  end if;
  if private_pay and scope.role<>'owner' then raise exception 'Only the Owner can record Owner-only pay.' using errcode='42501'; end if;
  if crew is not null then
    perform 1 from app_private.crews where id=crew and company_id=scope.company_id and site_id=site and active for update;
    if not found then raise exception 'Choose an active crew at the same site.' using errcode='42501'; end if;
  end if;
  person:=public.company_admin_save(p_grant,'person',p_data);
  update app_private.people set reference=reference_note where id=person and company_id=scope.company_id and site_id=site;
  if crew is not null then
    insert into app_private.crew_people(company_id,site_id,crew_id,person_id)
    values(scope.company_id,site,crew,person) on conflict do nothing;
  end if;
  if amount is not null then
    insert into app_private.member_pay_records(company_id,site_id,person_id,pay_period,amount_paise,owner_only,grant_id,effective_date)
    values(scope.company_id,site,person,pay_period,amount,private_pay,scope.id,app_private.business_date_now(scope.company_id));
  end if;
  insert into app_private.member_onboarding_operations values(scope.id,p_operation,p_data,person);
  return person;
end $$;

create function public.member_pay_history(p_grant uuid,p_person uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  select p.site_id into site from app_private.people p where p.company_id=scope.company_id and p.id=p_person
    and (scope.site_id is null or p.site_id=scope.site_id);
  if site is null then raise exception 'This member is unavailable in your workspace.' using errcode='42501'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id',r.id,'period',r.pay_period,'amountPaise',r.amount_paise::text,
    'ownerOnly',r.owner_only,'date',r.effective_date) order by r.effective_date desc,r.created_at desc,r.id)
    from (select x.* from app_private.member_pay_records x where x.company_id=scope.company_id and x.site_id=site and x.person_id=p_person
      and (scope.role='owner' or not x.owner_only) order by x.effective_date desc,x.created_at desc,x.id limit 30) r),'[]');
end $$;

revoke all on function public.save_member_form(uuid,uuid,jsonb), public.member_pay_history(uuid,uuid) from public,anon;
grant execute on function public.save_member_form(uuid,uuid,jsonb), public.member_pay_history(uuid,uuid) to authenticated;

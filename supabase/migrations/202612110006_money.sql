alter table app_private.role_grants add column khata_enabled boolean not null default true;
create table app_private.vendors (
  id uuid primary key,
  company_id uuid not null references app_private.companies,
  site_id uuid,
  name text not null check(length(btrim(name)) between 1 and 120),
  phone text check(phone ~ '^[+]?[0-9]{8,15}$'),
  sells text,
  active boolean not null default true,
  unique(company_id,id),
  foreign key(company_id,site_id) references app_private.sites(company_id,id)
);
alter table app_private.fuel_fills add foreign key(company_id,vendor_id) references app_private.vendors(company_id,id);
create table app_private.salary_rates (
  id uuid primary key,
  company_id uuid not null,
  person_id uuid not null,
  site_id uuid not null,
  effective_date date not null,
  rate_paise bigint not null check(rate_paise>0),
  grant_id uuid not null references app_private.role_grants,
  foreign key(company_id,site_id,person_id) references app_private.people(company_id,site_id,id),
  unique(person_id,effective_date)
);
create table app_private.expense_requests (
  id uuid primary key,
  company_id uuid not null,
  site_id uuid not null,
  grant_id uuid not null references app_private.role_grants,
  requested_by uuid not null references auth.users,
  amount_paise bigint not null check(amount_paise>0),
  category text not null check(category in ('FOOD','SUPPLIES','TRANSPORT','LABOUR','REPAIR','MISC')),
  note text,
  business_date date not null,
  status text not null default 'PENDING' check(status in ('PENDING','APPROVED','REJECTED','CANCELLED')),
  decided_by uuid references auth.users,
  decided_at timestamptz,
  decision_note text,
  foreign key(company_id,site_id) references app_private.sites(company_id,id)
);
create index expense_request_scope on app_private.expense_requests(company_id,site_id,status,business_date desc);
create table app_private.money_entries (
  id uuid primary key,
  company_id uuid not null,
  site_id uuid not null,
  kind text not null check(kind in ('EXPENSE','WORK','SALARY','PERSONAL','VENDOR_PAYMENT','VENDOR_RECEIPT')),
  amount_paise bigint not null check(amount_paise>0),
  business_date date not null,
  created_at timestamptz not null default now(),
  entered_by uuid not null references auth.users,
  grant_id uuid not null references app_private.role_grants,
  from_grant uuid references app_private.role_grants,
  to_grant uuid references app_private.role_grants,
  person_id uuid,
  vendor_id uuid,
  category text check(category in ('FOOD','SUPPLIES','TRANSPORT','LABOUR','REPAIR','MISC')),
  method text not null check(method in ('CASH','UPI_BANK','VENDOR_CREDIT')),
  note text,
  state text not null default 'PENDING' check(state in ('PENDING','VERIFIED','FLAGGED','VOID')),
  verified_by uuid references auth.users,
  verified_at timestamptz,
  review_note text,
  foreign key(company_id,site_id) references app_private.sites(company_id,id),
  foreign key(company_id,site_id,person_id) references app_private.people(company_id,site_id,id),
  foreign key(company_id,vendor_id) references app_private.vendors(company_id,id),
  check((kind='EXPENSE')=(category is not null)),
  check((kind in ('WORK','SALARY','PERSONAL'))=(from_grant is not null and to_grant is not null)),
  check(from_grant is distinct from to_grant or from_grant is null),
  check((method='VENDOR_CREDIT' or kind in ('VENDOR_PAYMENT','VENDOR_RECEIPT'))=(vendor_id is not null))
);
create index money_read_scope on app_private.money_entries(company_id,site_id,business_date desc,created_at desc,id);
create table app_private.money_operations (
  grant_id uuid not null references app_private.role_grants,
  operation uuid not null,
  action text not null,
  input jsonb not null,
  result uuid not null,
  primary key(grant_id,operation)
);

alter table app_private.vendors enable row level security;
alter table app_private.salary_rates enable row level security;
alter table app_private.expense_requests enable row level security;
alter table app_private.money_entries enable row level security;
alter table app_private.money_operations enable row level security;

create function app_private.money_rank(p_role public.workspace_role) returns integer
language sql immutable set search_path='' as $$
  select case p_role when 'owner' then 5 when 'accountant' then 4 when 'site_manager' then 3 when 'supervisor' then 2 else 1 end
$$;

create function app_private.vendor_in_scope(p_company uuid,p_site uuid,p_vendor uuid) returns boolean
language sql stable set search_path='' as $$
  select exists(select 1 from app_private.vendors v where v.id=p_vendor and v.company_id=p_company and v.active
    and (v.site_id is null or p_site is null or v.site_id=p_site))
$$;

create function app_private.fuel_credit_scope() returns trigger
language plpgsql set search_path='' as $$
begin
  if new.source='SHOP_CREDIT' and not app_private.vendor_in_scope(new.company_id,new.site_id,new.vendor_id) then
    raise exception 'This vendor is unavailable in the vehicle’s site.' using errcode='42501';
  end if;
  return new;
end $$;
create trigger fuel_credit_scope before insert on app_private.fuel_fills for each row execute function app_private.fuel_credit_scope();

create function public.money_save(p_grant uuid,p_action text,p_id uuid,p_data jsonb) returns uuid
language plpgsql security definer set search_path='' as $$
declare
  scope app_private.role_grants;
  other app_private.role_grants;
  sender app_private.role_grants;
  recipient app_private.role_grants;
  request app_private.expense_requests;
  entry app_private.money_entries;
  replay app_private.money_operations;
  site uuid;
  target uuid := p_id;
  day date := nullif(p_data->>'date','')::date;
  amount bigint := nullif(p_data->>'amountPaise','')::bigint;
  category text := nullif(p_data->>'category','');
  method text := coalesce(p_data->>'method','CASH');
  vendor uuid := nullif(p_data->>'vendor','')::uuid;
  person uuid := nullif(p_data->>'person','')::uuid;
  notes text := nullif(btrim(p_data->>'note'),'');
  decision text := p_data->>'decision';
  kind text := p_data->>'kind';
begin
  scope:=app_private.require_workspace(p_grant);
  if p_id is null or jsonb_typeof(p_data)<>'object' or length(coalesce(notes,''))>2000 then
    raise exception 'Enter valid transaction details.' using errcode='22023';
  end if;
  perform pg_advisory_xact_lock(hashtextextended(p_grant||':'||p_id,6));
  select * into replay from app_private.money_operations where grant_id=p_grant and operation=p_id;
  if replay.result is not null then
    if (replay.action,replay.input) is distinct from (p_action,p_data) then
      raise exception 'This request was already saved with different details.' using errcode='22023';
    end if;
    return replay.result;
  end if;
  case p_action
    when 'vendor','vendor_edit' then
      perform app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
      if p_action='vendor' then
        site:=app_private.site_scope(scope,nullif(p_data->>'site','')::uuid,true);
        insert into app_private.vendors(id,company_id,site_id,name,phone,sells)
          values(p_id,scope.company_id,site,btrim(p_data->>'name'),nullif(btrim(p_data->>'phone'),''),nullif(btrim(p_data->>'sells'),''));
      else
        update app_private.vendors set name=btrim(p_data->>'name'),phone=nullif(btrim(p_data->>'phone'),''),
          sells=nullif(btrim(p_data->>'sells'),'')
        where id=vendor and company_id=scope.company_id and (scope.site_id is null or site_id=scope.site_id) and active
        returning id into target;
        if target is null then raise exception 'This vendor cannot be changed in this workspace.' using errcode='42501'; end if;
      end if;
    when 'khata_access' then
      perform app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
      update app_private.role_grants set khata_enabled=(p_data->>'enabled')::boolean
      where id=(p_data->>'staff')::uuid and company_id=scope.company_id and role in ('worker','driver','supervisor')
        and (scope.site_id is null or site_id=scope.site_id) returning id into target;
      if target is null then raise exception 'This staff member is unavailable.' using errcode='42501'; end if;
    when 'salary_rate' then
      perform app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
      if amount is null or amount<=0 or day is null then raise exception 'Enter a rate and an effective date.' using errcode='22023'; end if;
      site:=app_private.site_scope(scope,nullif(p_data->>'site','')::uuid);
      if not exists(select 1 from app_private.people p where p.id=person and p.company_id=scope.company_id and p.site_id=site and p.active) then
        raise exception 'Choose an active person at the selected site.' using errcode='42501';
      end if;
      insert into app_private.salary_rates values(p_id,scope.company_id,person,site,day,amount,p_grant);
    when 'expense_request','direct_expense' then
      if p_action='expense_request' then
        perform app_private.require_workspace(p_grant,array['driver','worker','supervisor']::public.workspace_role[]);
        if not scope.khata_enabled then raise exception 'Khata requests are disabled for your role.' using errcode='42501'; end if;
      else perform app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]); end if;
      site:=app_private.site_scope(scope,nullif(p_data->>'site','')::uuid);
      perform app_private.check_business_date(scope,day);
      if amount is null or amount<=0 or category is null then raise exception 'Enter an amount and expense category.' using errcode='22023'; end if;
      if p_action='expense_request' then
        insert into app_private.expense_requests(id,company_id,site_id,grant_id,requested_by,amount_paise,category,note,business_date)
        values(p_id,scope.company_id,site,p_grant,auth.uid(),amount,category,notes,day);
      else
        if method not in ('CASH','VENDOR_CREDIT') or (method='VENDOR_CREDIT' and not app_private.vendor_in_scope(scope.company_id,site,vendor)) then
          raise exception 'Choose an eligible payment source.' using errcode='42501';
        end if;
        insert into app_private.money_entries(id,company_id,site_id,kind,amount_paise,business_date,entered_by,grant_id,category,method,vendor_id,note)
        values(p_id,scope.company_id,site,'EXPENSE',amount,day,auth.uid(),p_grant,category,method,vendor,notes);
      end if;
    when 'decide_expense' then
      select * into request from app_private.expense_requests r where r.id=(p_data->>'request')::uuid
        and r.company_id=scope.company_id and (scope.site_id is null or r.site_id=scope.site_id) for update;
      if request.id is null then raise exception 'The request is unavailable in this workspace.' using errcode='42501'; end if;
      if decision='CANCELLED' then
        if scope.id<>request.grant_id then raise exception 'You can only withdraw your own request.' using errcode='42501'; end if;
      else
        perform app_private.require_workspace(p_grant,array['owner','accountant']::public.workspace_role[]);
        if auth.uid()=request.requested_by then raise exception 'You cannot decide your own expense.' using errcode='42501'; end if;
        if coalesce(decision,'') not in ('APPROVED','REJECTED') or (decision='REJECTED' and notes is null) then
          raise exception 'Select a decision and give a reason for rejection.' using errcode='22023';
        end if;
      end if;
      if request.status<>'PENDING' then raise exception 'This request has already been decided.' using errcode='23514'; end if;
      if decision='APPROVED' then
        if not exists(select 1 from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
          where g.id=request.grant_id and g.active and m.active and g.khata_enabled) then
          raise exception 'This requester no longer has Khata access.' using errcode='42501';
        end if;
        insert into app_private.money_entries(id,company_id,site_id,kind,amount_paise,business_date,entered_by,grant_id,category,method,note,state,verified_by,verified_at)
        values(request.id,scope.company_id,request.site_id,'EXPENSE',request.amount_paise,request.business_date,request.requested_by,request.grant_id,
          coalesce(category,request.category),'CASH',request.note,'VERIFIED',auth.uid(),now());
      end if;
      update app_private.expense_requests set status=decision,decided_by=auth.uid(),decided_at=now(),decision_note=notes where id=request.id;
      target:=request.id;
    when 'transfer' then
      if amount is null or amount<=0 or coalesce(kind,'') not in ('WORK','SALARY','PERSONAL')
        or method not in ('CASH','UPI_BANK') or coalesce(decision,'') not in ('GIVE','RETURN') then
        raise exception 'Choose a valid transfer and amount.' using errcode='22023';
      end if;
      select g.* into other from app_private.role_grants g join app_private.memberships m using(company_id,user_id)
        where g.id=(p_data->>'recipient')::uuid and g.company_id=scope.company_id and g.active and m.active and g.user_id<>auth.uid();
      if other.id is null then raise exception 'This recipient is unavailable.' using errcode='42501'; end if;
      site:=app_private.site_scope(scope,coalesce(nullif(p_data->>'site','')::uuid,other.site_id));
      if other.site_id is not null and other.site_id<>site then raise exception 'This recipient belongs to another site.' using errcode='42501'; end if;
      if kind='WORK' and (scope.role='supervisor' or other.role='supervisor') then
        raise exception 'Supervisors submit expense requests in Khata.' using errcode='42501';
      elsif kind<>'WORK' and (scope.role not in ('owner','site_manager','accountant') or decision<>'GIVE') then
        raise exception 'Only an authorized manager can give salary or personal money.' using errcode='42501';
      end if;
      sender:=scope; recipient:=other;
      if decision='RETURN' and app_private.money_rank(scope.role)>app_private.money_rank(other.role) then
        sender:=other; recipient:=scope;
      end if;
      if (decision='GIVE' and app_private.money_rank(sender.role)<=app_private.money_rank(recipient.role))
        or (decision='RETURN' and app_private.money_rank(sender.role)>=app_private.money_rank(recipient.role)) then
        raise exception 'Choose a recipient in the correct direction of the cash chain.' using errcode='42501';
      end if;
      if not recipient.khata_enabled and not (kind='SALARY' and scope.role='accountant') then
        raise exception 'This recipient cannot receive this payment.' using errcode='42501';
      end if;
      perform app_private.check_business_date(scope,day,2147483647);
      if kind='SALARY' then
        select p.id into person from app_private.people p where p.company_id=scope.company_id and p.site_id=site and p.user_id=recipient.user_id and p.active;
      else person:=null; end if;
      insert into app_private.money_entries(id,company_id,site_id,kind,amount_paise,business_date,entered_by,grant_id,from_grant,to_grant,person_id,method,note,state,verified_by,verified_at)
      values(p_id,scope.company_id,site,kind,amount,day,auth.uid(),p_grant,sender.id,recipient.id,person,method,notes,
        case when scope.role='accountant' then 'VERIFIED' else 'PENDING' end,
        case when scope.role='accountant' then auth.uid() end,case when scope.role='accountant' then now() end);
    when 'vendor_payment' then
      perform app_private.require_workspace(p_grant,array['owner','site_manager','accountant']::public.workspace_role[]);
      site:=app_private.site_scope(scope,nullif(p_data->>'site','')::uuid);
      perform app_private.check_business_date(scope,day,2147483647);
      if not app_private.vendor_in_scope(scope.company_id,site,vendor) or coalesce(kind,'') not in ('VENDOR_PAYMENT','VENDOR_RECEIPT')
        or amount is null or amount<=0 or method not in ('CASH','UPI_BANK') then
        raise exception 'Choose a vendor and enter valid payment details.' using errcode='22023';
      end if;
      insert into app_private.money_entries(id,company_id,site_id,kind,amount_paise,business_date,entered_by,grant_id,method,vendor_id,note)
      values(p_id,scope.company_id,site,kind,amount,day,auth.uid(),p_grant,method,vendor,notes);
    when 'review','void' then
      select * into entry from app_private.money_entries e where e.id=(p_data->>'entry')::uuid and e.company_id=scope.company_id
        and (scope.site_id is null or e.site_id=scope.site_id) for update;
      if entry.id is null then raise exception 'This entry is unavailable.' using errcode='42501'; end if;
      if p_action='review' then
        perform app_private.require_workspace(p_grant,array['accountant','owner']::public.workspace_role[]);
        if coalesce(decision,'') not in ('VERIFIED','FLAGGED') or (decision='FLAGGED' and notes is null) then
          raise exception 'Choose a review outcome and provide a reason when flagging.' using errcode='22023';
        end if;
      else
        perform app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
        if notes is null then raise exception 'Enter a reason for voiding this entry.' using errcode='22023'; end if;
        decision:='VOID';
      end if;
      if entry.state in ('VERIFIED','VOID') then raise exception 'This verified or void entry is final.' using errcode='23514'; end if;
      update app_private.money_entries set state=decision,
        verified_by=case when decision='VERIFIED' then auth.uid() end,
        verified_at=case when decision='VERIFIED' then now() end,review_note=notes where id=entry.id;
      target:=entry.id;
    else raise exception 'This money action is unavailable.' using errcode='22023';
  end case;
  insert into app_private.money_operations values(p_grant,p_id,p_action,p_data,target);
  insert into app_private.audit(company_id,actor_id,action,target_id) values(scope.company_id,auth.uid(),'money.'||p_action,target);
  return target;
end $$;

create function public.money_snapshot(p_grant uuid,p_site uuid default null,p_vendor uuid default null,p_before date default null,p_before_id uuid default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid; desk boolean; received bigint; given bigint; spent bigint;
begin
  scope:=app_private.require_workspace(p_grant);
  site:=app_private.site_scope(scope,p_site,true);
  desk:=scope.role in ('owner','site_manager','accountant');
  if p_vendor is not null and (not desk or not app_private.vendor_in_scope(scope.company_id,site,p_vendor)) then
    raise exception 'This vendor ledger is unavailable.' using errcode='42501';
  end if;
  select coalesce(sum(e.amount_paise) filter(where e.kind='WORK' and e.to_grant=scope.id),0),
    coalesce(sum(e.amount_paise) filter(where e.kind='WORK' and e.from_grant=scope.id),0),
    coalesce(sum(e.amount_paise) filter(where e.kind='EXPENSE' and e.method='CASH' and e.grant_id=scope.id),0)
  into received,given,spent from app_private.money_entries e where e.company_id=scope.company_id and e.state<>'VOID' and (site is null or e.site_id=site);
  return jsonb_build_object(
    'sites',(public.field_bootstrap(p_grant,p_site)->'sites'),
    'khataEnabled',scope.khata_enabled,
    'balance',jsonb_build_object('received',received::text,'given',given::text,'spent',spent::text,
      'balance',(received-given-case when scope.role='supervisor' then 0 else spent end)::text),
    'vendors',case when desk or scope.role='driver' then coalesce((select jsonb_agg(
      jsonb_build_object('id',v.id,'name',v.name,'siteId',v.site_id,'phone',case when desk then v.phone end,'sells',v.sells) order by v.name,v.id)
      from app_private.vendors v where v.company_id=scope.company_id and v.active and (site is null or v.site_id is null or v.site_id=site)),'[]') else '[]' end,
    'vendorBalance',case when p_vendor is not null then (
      select (coalesce(sum(e.amount_paise) filter(where e.kind in ('EXPENSE','VENDOR_RECEIPT')),0)
        - coalesce(sum(e.amount_paise) filter(where e.kind='VENDOR_PAYMENT'),0)
        + coalesce((select sum(f.amount_paise) from app_private.fuel_fills f where f.company_id=scope.company_id and f.vendor_id=p_vendor and (site is null or f.site_id=site)),0))::text
      from app_private.money_entries e where e.company_id=scope.company_id and e.vendor_id=p_vendor and e.state<>'VOID' and (site is null or e.site_id=site)
    ) end,
    'people',case when desk then coalesce((select jsonb_agg(jsonb_build_object('id',p.id,'name',p.name,'siteId',p.site_id) order by p.name)
      from app_private.people p where p.company_id=scope.company_id and p.active and (site is null or p.site_id=site)),'[]') else '[]' end,
    'staff',coalesce((select jsonb_agg(jsonb_build_object('id',g.id,'role',g.role,'siteId',g.site_id,'khataEnabled',g.khata_enabled,
      'name',coalesce(nullif(u.raw_user_meta_data->>'name',''),case when desk then u.email else replace(initcap(g.role::text),'_',' ') end)) order by g.role,g.id)
      from app_private.role_grants g join app_private.memberships m using(company_id,user_id) join auth.users u on u.id=g.user_id
      where g.company_id=scope.company_id and g.active and m.active and g.user_id<>auth.uid()
      and (site is null or g.site_id is null or g.site_id=site) and (desk or g.role in ('owner','accountant','site_manager'))),'[]'),
    'requests',coalesce((select jsonb_agg((to_jsonb(r)-'company_id'-'requested_by'-'decided_by')||
      jsonb_build_object('amount_paise',r.amount_paise::text,'own',r.grant_id=scope.id,'can_decide',r.requested_by<>auth.uid()) order by r.business_date desc,r.id)
      from (select x.* from app_private.expense_requests x where x.company_id=scope.company_id and (site is null or x.site_id=site)
        and (scope.role in ('owner','accountant') or x.grant_id=scope.id) order by x.business_date desc,x.id limit 40) r),'[]'),
    'entries',coalesce((select jsonb_agg((to_jsonb(e)-'company_id'-'entered_by'-'verified_by')||
      jsonb_build_object('amount_paise',e.amount_paise::text,'own',e.grant_id=scope.id or e.from_grant=scope.id or e.to_grant=scope.id)
      order by e.business_date desc,e.id desc)
      from (select x.* from app_private.money_entries x where x.company_id=scope.company_id and (site is null or x.site_id=site)
        and (p_vendor is null or x.vendor_id=p_vendor)
        and (p_before is null or (x.business_date,x.id)<(p_before,p_before_id))
        and (desk or x.grant_id=scope.id or x.from_grant=scope.id or x.to_grant=scope.id)
        order by x.business_date desc,x.id desc limit 40) e),'[]'),
    'salaryRates',case when desk then coalesce((select jsonb_agg(jsonb_build_object('id',s.id,'name',p.name,'date',s.effective_date,'paise',s.rate_paise::text) order by s.effective_date desc,s.id)
      from app_private.salary_rates s join app_private.people p on p.id=s.person_id
      where s.company_id=scope.company_id and (site is null or s.site_id=site)),'[]') else '[]' end,
    'salaryPaid',case when desk then (select coalesce(sum(e.amount_paise),0)::text from app_private.money_entries e
      where e.company_id=scope.company_id and (site is null or e.site_id=site) and e.kind='SALARY' and e.state<>'VOID') end
  );
end $$;

revoke execute on all functions in schema app_private from public,anon,authenticated;
grant execute on function app_private.evidence_allowed(text,boolean) to authenticated;
revoke all on function public.money_save(uuid,text,uuid,jsonb),public.money_snapshot(uuid,uuid,uuid,date,uuid) from public,anon;
grant execute on function public.money_save(uuid,text,uuid,jsonb),public.money_snapshot(uuid,uuid,uuid,date,uuid) to authenticated;

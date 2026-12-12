-- Company defaults and optional per-site expense overrides.
alter table app_private.companies add column form_policy jsonb not null default '{}';
alter table app_private.sites add column form_policy jsonb not null default '{}';

alter table app_private.expense_requests
  add column method text not null default 'CASH' check (method in ('CASH', 'VENDOR_CREDIT')),
  add column vendor_id uuid,
  add column bill_no text check (length(bill_no) <= 120),
  add column subcategory text check (length(subcategory) <= 80),
  add foreign key (company_id, vendor_id) references app_private.vendors(company_id,id),
  add check ((method='VENDOR_CREDIT') = (vendor_id is not null));
alter table app_private.money_entries
  add column bill_no text check (length(bill_no) <= 120),
  add column subcategory text check (length(subcategory) <= 80);

create function app_private.default_form_policy() returns jsonb
language sql immutable set search_path='' as $$
  select '{"requestCapPaise":"200000","supervisorDirectLimitPaise":"2500000","requestBackdateDays":1,
     "roleBackdateDays":{"site_manager":7,"supervisor":1,"driver":2},
     "categories":[{"id":"FOOD","name":"Food","enabled":true},{"id":"SUPPLIES","name":"Supplies","enabled":true},
       {"id":"TRANSPORT","name":"Transport","enabled":true},{"id":"LABOUR","name":"Labour","enabled":true},
       {"id":"REPAIR","name":"Repair","enabled":true},{"id":"MISC","name":"Other","enabled":true}],
     "subcategories":[],"showNote":true,"showProof":true,"vendorCredit":true}'::jsonb
$$;

create function app_private.form_policy(p_company uuid,p_site uuid) returns jsonb
language sql stable set search_path='' as $$
  select app_private.default_form_policy() || c.form_policy || coalesce(s.form_policy,'{}')
    || jsonb_build_object('roleBackdateDays', (app_private.default_form_policy()->'roleBackdateDays')
      || coalesce(c.form_policy->'roleBackdateDays','{}'))
  from app_private.companies c left join app_private.sites s on s.company_id=c.id and s.id=p_site
  where c.id=p_company
$$;

create function app_private.business_date_now(p_company uuid) returns date
language sql stable set search_path='' as $$
  select ((statement_timestamp() at time zone 'Asia/Kolkata')::date
    + case when (statement_timestamp() at time zone 'Asia/Kolkata')::time >= c.cutoff then 1 else 0 end)
  from app_private.companies c where c.id=p_company
$$;

create or replace function app_private.check_business_date(p_scope app_private.role_grants,p_date date,p_limit integer default null)
returns void language plpgsql stable set search_path='' as $$
declare
  today date := app_private.business_date_now(p_scope.company_id);
  days_back integer := coalesce(p_limit,
    (app_private.form_policy(p_scope.company_id,p_scope.site_id)->'roleBackdateDays'->>p_scope.role::text)::integer);
begin
  if p_date is null or p_date>today then
    raise exception 'Choose a business date no later than the current business day.' using errcode='22023';
  end if;
  if days_back is not null and today-p_date>days_back then
    raise exception 'Your role can backdate this entry by up to % days.',days_back using errcode='42501';
  end if;
end $$;

create function public.form_policy_settings(p_grant uuid,p_site uuid default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid; overrides jsonb;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  if site is null then select form_policy into overrides from app_private.companies where id=scope.company_id;
  else select form_policy into overrides from app_private.sites where id=site and company_id=scope.company_id; end if;
  return jsonb_build_object('effective',app_private.form_policy(scope.company_id,site),'overrides',overrides);
end $$;

create function public.expense_policy_for_site(p_grant uuid,p_site uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants;
begin
  scope:=app_private.require_workspace(p_grant);
  return app_private.form_policy(scope.company_id,app_private.site_scope(scope,p_site));
end $$;

create function public.save_form_policy(p_grant uuid,p_site uuid,p_data jsonb) returns void
language plpgsql security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid; setting record; item jsonb; categories jsonb;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  if jsonb_typeof(p_data) is distinct from 'object' then
    raise exception 'Enter valid form settings.' using errcode='22023';
  end if;
  if scope.role='site_manager' and (site is null or p_data ? 'requestBackdateDays' or p_data ? 'roleBackdateDays') then
    raise exception 'Only the Owner can change company date windows.' using errcode='42501';
  end if;
  for setting in select key,value from jsonb_each(p_data) loop
    case setting.key
      when 'requestCapPaise','supervisorDirectLimitPaise' then
        if jsonb_typeof(setting.value)<>'string' or (setting.value#>>'{}') !~ '^[0-9]{1,15}$' then
          raise exception 'Enter a valid expense limit.' using errcode='22023';
        end if;
      when 'requestBackdateDays' then
        if site is not null or jsonb_typeof(setting.value)<>'number' or (setting.value#>>'{}') !~ '^[0-9]{1,3}$' or (setting.value#>>'{}')::integer>366 then
          raise exception 'Use a company request window from 0 to 366 days.' using errcode='22023';
        end if;
      when 'roleBackdateDays' then
        if site is not null or jsonb_typeof(setting.value)<>'object' then
          raise exception 'Set role windows in company settings.' using errcode='22023';
        end if;
        if exists(select 1 from jsonb_each(setting.value) x where x.key not in ('site_manager','supervisor','driver','worker')
          or case when jsonb_typeof(x.value)='null' then false when jsonb_typeof(x.value)='number' and (x.value#>>'{}') ~ '^[0-9]{1,3}$'
                  then (x.value#>>'{}')::integer>366 else true end) then
          raise exception 'Use a role window from 0 to 366 days or select no limit.' using errcode='22023';
        end if;
      when 'showNote','showProof','vendorCredit' then
        if jsonb_typeof(setting.value)<>'boolean' then raise exception 'Choose on or off for this field.' using errcode='22023'; end if;
      when 'categories','subcategories' then
        if jsonb_typeof(setting.value)<>'array' then raise exception 'Enter a valid category list.' using errcode='22023'; end if;
      else raise exception 'This form setting is unavailable.' using errcode='22023';
    end case;
  end loop;

  categories:=coalesce(p_data->'categories',app_private.default_form_policy()->'categories');
  if jsonb_array_length(categories)<>6 or
    (select count(distinct x->>'id') from jsonb_array_elements(categories) x)<>6
    or exists(select 1 from jsonb_array_elements(categories) x where
      coalesce(x->>'id','') not in ('FOOD','SUPPLIES','TRANSPORT','LABOUR','REPAIR','MISC')
      or jsonb_typeof(x->'name') is distinct from 'string' or length(btrim(x->>'name')) not between 1 and 60
      or jsonb_typeof(x->'enabled') is distinct from 'boolean')
    or not exists(select 1 from jsonb_array_elements(categories) x where x->'enabled'='true'::jsonb) then
    raise exception 'Keep all six category codes and enable at least one expense category.' using errcode='22023';
  end if;
  if jsonb_array_length(coalesce(p_data->'subcategories','[]'))>60 then
    raise exception 'Keep the expense subcategory list to 60 items.' using errcode='22023';
  end if;
  for item in select value from jsonb_array_elements(coalesce(p_data->'subcategories','[]')) loop
    if jsonb_typeof(item->'name') is distinct from 'string' or length(btrim(item->>'name')) not between 1 and 80
      or coalesce(item->>'category','') not in ('FOOD','SUPPLIES','TRANSPORT','LABOUR','REPAIR','MISC') then
      raise exception 'Each subcategory needs a name and a valid category.' using errcode='22023';
    end if;
  end loop;

  if site is null then update app_private.companies set form_policy=p_data where id=scope.company_id;
  else update app_private.sites set form_policy=p_data where id=site and company_id=scope.company_id; end if;
  insert into app_private.audit(company_id,actor_id,action,target_id)
  values(scope.company_id,auth.uid(),'form_policy.updated',coalesce(site,scope.company_id));
end $$;

create function app_private.validate_expense_category(p_policy jsonb,p_category text,p_subcategory text) returns void
language plpgsql stable set search_path='' as $$
begin
  if not exists(select 1 from jsonb_array_elements(p_policy->'categories') c where c->>'id'=p_category and c->'enabled'='true'::jsonb) then
    raise exception 'Choose an enabled expense category.' using errcode='22023';
  end if;
  if p_subcategory is not null and not exists(select 1 from jsonb_array_elements(p_policy->'subcategories') s where s->>'category'=p_category and s->>'name'=p_subcategory) then
    raise exception 'Choose a subcategory from the selected category.' using errcode='22023';
  end if;
end $$;

create or replace function public.money_save(p_grant uuid,p_action text,p_id uuid,p_data jsonb) returns uuid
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
  policy jsonb;
  window_days integer;
  bill text := nullif(btrim(p_data->>'billNo'),'');
  subcategory text := nullif(btrim(p_data->>'subcategory'),'');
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
      else
        perform app_private.require_workspace(p_grant,array['owner','site_manager','supervisor']::public.workspace_role[]);
      end if;
      if scope.role in ('worker','driver','supervisor') and not scope.khata_enabled then
        raise exception 'Khata expenses are disabled for your role.' using errcode='42501';
      end if;
      site:=app_private.site_scope(scope,nullif(p_data->>'site','')::uuid);
      policy:=app_private.form_policy(scope.company_id,site);
      window_days:=case when p_action='expense_request' and scope.role in ('worker','driver')
        then (policy->>'requestBackdateDays')::integer
        else (policy->'roleBackdateDays'->>scope.role::text)::integer end;
      perform app_private.check_business_date(scope,day,coalesce(window_days,2147483647));
      if amount is null or amount<=0 or length(coalesce(bill,''))>120 then
        raise exception 'Enter a positive amount and a bill number of up to 120 characters.' using errcode='22023';
      end if;
      perform app_private.validate_expense_category(policy,category,subcategory);
      if p_action='expense_request' and scope.role in ('worker','driver') and amount>(policy->>'requestCapPaise')::bigint then
        raise exception 'This amount exceeds your expense request limit.' using errcode='22023';
      end if;
      if p_action='direct_expense' and scope.role='supervisor' and amount>(policy->>'supervisorDirectLimitPaise')::bigint then
        raise exception 'This amount needs approval. Submit it as an expense request.' using errcode='22023';
      end if;
      if method not in ('CASH','VENDOR_CREDIT') or (method='VENDOR_CREDIT' and
        (not (policy->>'vendorCredit')::boolean or not app_private.vendor_in_scope(scope.company_id,site,vendor)))
        or (method='CASH' and vendor is not null) then
        raise exception 'Choose an eligible payment source and vendor.' using errcode='42501';
      end if;
      if not (policy->>'showNote')::boolean then notes:=null; end if;
      if p_action='expense_request' then
        insert into app_private.expense_requests(id,company_id,site_id,grant_id,requested_by,amount_paise,category,note,business_date,method,vendor_id,bill_no,subcategory)
        values(p_id,scope.company_id,site,scope.id,auth.uid(),amount,category,notes,day,method,vendor,bill,subcategory);
      else
        insert into app_private.money_entries(id,company_id,site_id,kind,amount_paise,business_date,entered_by,grant_id,category,method,vendor_id,note,bill_no,subcategory)
        values(p_id,scope.company_id,site,'EXPENSE',amount,day,auth.uid(),p_grant,category,method,vendor,notes,bill,subcategory);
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
        if request.method='VENDOR_CREDIT' and not app_private.vendor_in_scope(scope.company_id,request.site_id,request.vendor_id) then
          raise exception 'The requested vendor is no longer available at this site.' using errcode='42501';
        end if;
        if category is not null then
          perform app_private.validate_expense_category(app_private.form_policy(scope.company_id,request.site_id),category,null);
        end if;
        insert into app_private.money_entries(id,company_id,site_id,kind,amount_paise,business_date,entered_by,grant_id,category,method,note,state,verified_by,verified_at,vendor_id,bill_no,subcategory)
        values(request.id,scope.company_id,request.site_id,'EXPENSE',request.amount_paise,request.business_date,request.requested_by,request.grant_id,
          coalesce(category,request.category),request.method,request.note,'VERIFIED',auth.uid(),now(),request.vendor_id,request.bill_no,
          case when category is null or category=request.category then request.subcategory end);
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

create function public.money_snapshot_period(p_grant uuid,p_site uuid default null,p_vendor uuid default null,p_before date default null,p_before_id uuid default null,p_from date default null,p_to date default null)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid; desk boolean; received bigint; given bigint; spent bigint;
begin
  scope:=app_private.require_workspace(p_grant);
  site:=app_private.site_scope(scope,p_site,true);
  if (p_from is null) <> (p_to is null) or p_to<p_from or p_to-p_from>366 then
    raise exception 'Choose a valid period of up to 367 days.' using errcode='22023';
  end if;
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
    'expensePolicy',app_private.form_policy(scope.company_id,site),
    'businessDate',app_private.business_date_now(scope.company_id),
    'balance',jsonb_build_object('received',received::text,'given',given::text,'spent',spent::text,
      'balance',(received-given-case when scope.role='supervisor' then 0 else spent end)::text),
    'vendors',case when desk or scope.khata_enabled then coalesce((select jsonb_agg(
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
        and (p_from is null or x.business_date between p_from and p_to)
        and (scope.role in ('owner','accountant') or x.grant_id=scope.id) order by x.business_date desc,x.id limit 40) r),'[]'),
    'entries',coalesce((select jsonb_agg((to_jsonb(e)-'company_id'-'entered_by'-'verified_by')||
      jsonb_build_object('amount_paise',e.amount_paise::text,'own',e.grant_id=scope.id or e.from_grant=scope.id or e.to_grant=scope.id)
      order by e.business_date desc,e.id desc)
      from (select x.* from app_private.money_entries x where x.company_id=scope.company_id and (site is null or x.site_id=site)
        and (p_vendor is null or x.vendor_id=p_vendor)
        and (p_from is null or x.business_date between p_from and p_to)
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

create or replace function public.money_snapshot(p_grant uuid,p_site uuid default null,p_vendor uuid default null,p_before date default null,p_before_id uuid default null)
returns jsonb language sql stable security invoker set search_path='' as $$
  select public.money_snapshot_period(p_grant,p_site,p_vendor,p_before,p_before_id,null,null)
$$;

revoke execute on function app_private.default_form_policy(),app_private.form_policy(uuid,uuid),app_private.business_date_now(uuid),
  app_private.validate_expense_category(jsonb,text,text) from public,anon,authenticated;
revoke all on function public.form_policy_settings(uuid,uuid),public.save_form_policy(uuid,uuid,jsonb),
  public.money_snapshot_period(uuid,uuid,uuid,date,uuid,date,date),public.expense_policy_for_site(uuid,uuid) from public,anon;
grant execute on function public.form_policy_settings(uuid,uuid),public.save_form_policy(uuid,uuid,jsonb),
  public.money_snapshot_period(uuid,uuid,uuid,date,uuid,date,date),public.expense_policy_for_site(uuid,uuid) to authenticated;

create or replace function app_private.proof_scope(p_scope app_private.role_grants,p_kind text,p_record uuid,p_write boolean)
returns boolean language plpgsql stable set search_path='' as $$
declare
  company uuid;
  site uuid;
  originating_grant uuid;
  recipient uuid;
  sender uuid;
  state text;
begin
  case p_kind
    when 'request' then
      select r.company_id,r.site_id,r.grant_id,r.status into company,site,originating_grant,state
      from app_private.expense_requests r where r.id=p_record;
    when 'expense','transfer' then
      select e.company_id,e.site_id,e.grant_id,e.state,e.to_grant,e.from_grant into company,site,originating_grant,state,recipient,sender
      from app_private.money_entries e where e.id=p_record
      and ((p_kind='expense' and e.kind='EXPENSE') or (p_kind='transfer' and e.kind in ('WORK','SALARY','PERSONAL')));
    when 'purchase' then
      select b.company_id,b.site_id,b.grant_id,case when b.voided_at is null then 'OPEN' else 'VOID' end into company,site,originating_grant,state
      from app_private.fuel_batches b where b.id=p_record;
    when 'issue' then
      select i.company_id,i.site_id,i.grant_id,case when i.voided_at is not null then 'VOID' else coalesce(i.review,'OPEN') end,i.driver_grant
       into company,site,originating_grant,state,recipient from app_private.fuel_issues i where i.id=p_record;
    when 'fill' then
      select f.company_id,f.site_id,f.grant_id,coalesce(f.review,'OPEN') into company,site,originating_grant,state
      from app_private.fuel_fills f where f.id=p_record;
    else return false;
  end case;
  if company is distinct from p_scope.company_id or (p_scope.site_id is not null and site is distinct from p_scope.site_id) then return false; end if;
  if p_write then
    return originating_grant=p_scope.id and state in ('PENDING','OPEN','FLAGGED')
      and (select photos_enabled from app_private.companies where id=p_scope.company_id)
      and (p_kind not in ('request','expense') or (app_private.form_policy(p_scope.company_id,site)->>'showProof')::boolean);
  end if;
  return p_scope.id in (originating_grant,recipient,sender)
    or case
      when p_kind='request' then p_scope.role in ('owner','accountant') or (p_scope.role='site_manager' and state='APPROVED')
      when p_kind in ('expense','transfer') then p_scope.role in ('owner','site_manager','accountant')
      else p_scope.role in ('owner','site_manager','accountant','supervisor')
    end;
end $$;

create or replace function public.record_proof(p_grant uuid,p_kind text,p_record uuid) returns text
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; result text;
begin
  scope:=app_private.require_workspace(p_grant);
  if not coalesce(app_private.proof_scope(scope,p_kind,p_record,false),false) then
    raise exception 'This proof is unavailable.' using errcode='42501';
  end if;
  select p.path into result from app_private.work_proofs p join storage.objects o on o.bucket_id='field-evidence' and o.name=p.path
  where p.record_id=p_record and (p.kind=p_kind or (p_kind='expense' and p.kind='request'))
  order by (p.kind=p_kind) desc limit 1;
  return result;
end $$;

create or replace function public.launch_report(p_grant uuid,p_site uuid,p_from date,p_to date,p_sections text[])
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; site uuid; sheets jsonb:='[]'; rows jsonb; row_count integer; cap constant integer:=1000;
begin
  scope:=app_private.require_workspace(p_grant,array['owner','site_manager','accountant']::public.workspace_role[]);
  site:=app_private.site_scope(scope,p_site,true);
  if p_from is null or p_to is null or p_from>p_to or p_to-p_from>92 then
    raise exception 'Choose a report period of up to 93 days.' using errcode='22023';
  end if;
  if coalesce(cardinality(p_sections),0)=0 or array_position(p_sections,null) is not null
    or not (p_sections <@ array['field','materials','fleet','money']) then
    raise exception 'Choose at least one available report section.' using errcode='22023';
  end if;
  if scope.role='accountant' and p_sections && array['field','materials','fleet'] then
    raise exception 'This role can export the Money section.' using errcode='42501';
  end if;

  if 'field'=any(p_sections) then
    select count(*),coalesce(jsonb_agg(r.cells order by r.business_date,r.number),'[]') into row_count,rows from (
      select f.business_date,f.number,jsonb_build_array(f.business_date::text,coalesce(s.name,''),f.kind,f.number::text,f.status,f.text) cells
      from app_private.field_records f left join app_private.sites s on s.id=f.site_id and s.company_id=f.company_id
      where f.company_id=scope.company_id and f.kind in ('progress','damage') and (site is null or f.site_id=site)
        and f.business_date between p_from and p_to and app_private.field_visible(scope,f)
      order by f.business_date,f.number limit cap+1
    ) r;
    if row_count>cap then raise exception 'The Field section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Field work','headers',jsonb_build_array('Business date','Site','Type','Reference','Status','Details'),'rows',rows));
  end if;

  if 'materials'=any(p_sections) then
    select count(*),coalesce(jsonb_agg(r.cells order by r.business_date,r.id),'[]') into row_count,rows from (
      select a.business_date,a.id,jsonb_build_array(a.business_date::text,s.name,m.name,a.kind,a.quantity::text,m.unit,coalesce(a.remark,'')) cells
      from app_private.material_movements a join app_private.sites s on s.id=a.site_id and s.company_id=a.company_id
      join app_private.materials m on m.company_id=a.company_id and m.id=a.material_id
      where a.company_id=scope.company_id and (site is null or a.site_id=site) and a.business_date between p_from and p_to
      order by a.business_date,a.id limit cap+1
    ) r;
    if row_count>cap then raise exception 'The Materials section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Materials','headers',jsonb_build_array('Business date','Site','Material','Movement','Quantity','Unit','Notes'),'rows',rows));
  end if;

  if 'fleet'=any(p_sections) then
    select count(*),coalesce(jsonb_agg(r.cells order by r.business_date,r.id),'[]') into row_count,rows from (
      select d.business_date,d.id,jsonb_build_array(d.business_date::text,s.name,v.registration,t.tracking,d.start_reading::text,d.end_reading::text,d.start_hours::text,d.end_hours::text,d.loads::text) cells
      from app_private.vehicle_days d join app_private.vehicles v on v.id=d.vehicle_id and v.company_id=d.company_id
      join app_private.vehicle_types t on t.id=v.type_id and t.company_id=v.company_id
      join app_private.sites s on s.id=d.site_id and s.company_id=d.company_id
      where d.company_id=scope.company_id and (site is null or d.site_id=site) and d.business_date between p_from and p_to
      order by d.business_date,d.id limit cap+1
    ) r;
    if row_count>cap then raise exception 'The Fleet section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Fleet readings','headers',jsonb_build_array('Business date','Site','Registration','Meter type','Morning main','Evening main','Morning hours','Evening hours','Loads'),'rows',rows));
    select count(*),coalesce(jsonb_agg(r.cells order by r.business_date,r.id),'[]') into row_count,rows from (
      select f.business_date,f.id,jsonb_build_array(f.business_date::text,s.name,v.registration,f.litres::text,f.ack,f.review,f.cost_paise::text) cells
      from app_private.fuel_issues f join app_private.sites s on s.id=f.site_id and s.company_id=f.company_id
      join app_private.vehicles v on v.id=f.vehicle_id and v.company_id=f.company_id
      where f.company_id=scope.company_id and (site is null or f.site_id=site) and f.voided_at is null and f.business_date between p_from and p_to
      order by f.business_date,f.id limit cap+1
    ) r;
    if row_count>cap then raise exception 'The Diesel issues section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Diesel issues','headers',jsonb_build_array('Business date','Site','Registration','Litres','Driver acknowledgment','Review','Cost paise (exact)'),'rows',rows));
  end if;

  if 'money'=any(p_sections) then
    select count(*),coalesce(jsonb_agg(r.cells order by r.business_date,r.id),'[]') into row_count,rows from (
      select e.business_date,e.id,jsonb_build_array(e.business_date::text,s.name,e.kind,e.category,e.subcategory,e.method,v.name,e.bill_no,e.state,e.amount_paise::text,coalesce(e.note,'')) cells
      from app_private.money_entries e join app_private.sites s on s.id=e.site_id and s.company_id=e.company_id
      left join app_private.vendors v on v.company_id=e.company_id and v.id=e.vendor_id
      where e.company_id=scope.company_id and (site is null or e.site_id=site) and e.state<>'VOID'
        and e.business_date between p_from and p_to order by e.business_date,e.id limit cap+1
    ) r;
    if row_count>cap then raise exception 'The Money section exceeds 1,000 rows. Choose a shorter period.' using errcode='22023'; end if;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Money entries','headers',jsonb_build_array('Business date','Site','Type','Category','Subcategory','Payment method','Vendor','Bill number','Review','Amount paise (exact)','Notes'),'rows',rows));
    select coalesce(jsonb_agg(jsonb_build_array(grouped.kind,grouped.total,grouped.entries) order by grouped.kind),'[]') into rows
    from (
      select e.kind,sum(e.amount_paise)::text total,count(*) entries
      from app_private.money_entries e
      where e.company_id=scope.company_id and (site is null or e.site_id=site) and e.state<>'VOID' and e.business_date between p_from and p_to
      group by e.kind
    ) grouped;
    sheets:=sheets||jsonb_build_array(jsonb_build_object('name','Money totals','headers',jsonb_build_array('Type','Total paise (exact)','Entries'),'rows',rows));
  end if;
  return sheets;
end $$;

create or replace function public.workspace_home(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare scope app_private.role_grants; today date:=(statement_timestamp() at time zone 'Asia/Kolkata')::date; metrics jsonb:='{}';
begin
  scope:=app_private.require_workspace(p_grant);
  if scope.role in ('owner','site_manager','supervisor') then
    metrics:=metrics||jsonb_build_object('progressToday',(select count(*) from app_private.field_records f
      where f.company_id=scope.company_id and (scope.site_id is null or f.site_id=scope.site_id) and f.kind='progress' and f.business_date=today));
  end if;
  if scope.role in ('owner','accountant','worker','driver','supervisor') then
    metrics:=metrics||jsonb_build_object('pendingExpenses',(select count(*) from app_private.expense_requests e
      where e.company_id=scope.company_id and (scope.site_id is null or e.site_id=scope.site_id)
        and (scope.role in ('owner','accountant') or e.grant_id=scope.id) and e.status='PENDING'));
  end if;
  if scope.role in ('owner','accountant') then
    metrics:=metrics||jsonb_build_object('pendingVerification',(select count(*) from app_private.money_entries e
      where e.company_id=scope.company_id and (scope.site_id is null or e.site_id=scope.site_id) and e.state in ('PENDING','FLAGGED')));
  end if;
  if scope.role='driver' then
    metrics:=metrics||jsonb_build_object('dieselToAcknowledge',(select count(*) from app_private.fuel_issues f
      where f.company_id=scope.company_id and f.site_id=scope.site_id and f.driver_grant=scope.id and f.ack='PENDING' and f.voided_at is null));
  end if;
  return jsonb_build_object(
    'companyName',(select name from app_private.companies where id=scope.company_id),'role',scope.role,
    'siteName',(select name from app_private.sites where id=scope.site_id),
    'siteCount',case when scope.role='owner' then (select count(*) from app_private.sites s where s.company_id=scope.company_id and s.active) end,
    'unread',(select count(*) from app_private.notifications where grant_id=scope.id and read_at is null)
      +(select count(*) from app_private.work_notices where grant_id=scope.id and read_at is null),
    'openComplaints',(select count(*) from app_private.field_records f where f.company_id=scope.company_id and f.kind='complaint' and f.status='OPEN' and app_private.field_visible(scope,f)),
    'metrics',metrics);
end $$;


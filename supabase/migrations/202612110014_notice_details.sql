create function public.open_notice(p_grant uuid,p_notice uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare
  scope app_private.role_grants;
  field_notice app_private.notifications;
  work_notice app_private.work_notices;
  item app_private.field_records;
  expense app_private.expense_requests;
  fuel app_private.fuel_issues;
  photos jsonb;
begin
  scope:=app_private.require_workspace(p_grant);
  select * into field_notice from app_private.notifications n where n.id=p_notice and n.grant_id=scope.id and n.company_id=scope.company_id;
  if field_notice.id is not null then
    select * into item from app_private.field_records f where f.id=field_notice.record_id and f.company_id=scope.company_id
      and app_private.field_visible(scope,f);
    if item.id is null then raise exception 'This record is no longer available.' using errcode='42501'; end if;
    select coalesce(jsonb_agg(p.path order by p.slot),'[]') into photos
    from app_private.field_photos p join storage.objects o on o.name=p.path and o.bucket_id='field-evidence'
    where p.record_id=item.id;
    update app_private.notifications set read_at=coalesce(read_at,now()) where id=p_notice;
    return jsonb_build_object('message',field_notice.message,'kind',item.kind,'number',item.number,'date',item.business_date,
      'status',item.status,'text',item.text,'resolution',item.resolution_note,'photos',photos);
  end if;
  select * into work_notice from app_private.work_notices n where n.id=p_notice and n.grant_id=scope.id and n.company_id=scope.company_id;
  if work_notice.id is null then raise exception 'This notification is unavailable.' using errcode='42501'; end if;
  if work_notice.message in ('Expense request needs a decision','Expense approved','Expense rejected','Expense request withdrawn') then
    select * into expense from app_private.expense_requests e where e.id=work_notice.record_id and e.company_id=scope.company_id
      and (scope.site_id is null or e.site_id=scope.site_id) and (scope.role in ('owner','accountant') or e.grant_id=scope.id);
    if expense.id is null then raise exception 'This expense is no longer available.' using errcode='42501'; end if;
    update app_private.work_notices set read_at=coalesce(read_at,now()) where id=p_notice;
    return jsonb_build_object('message',work_notice.message,'kind','expense','date',expense.business_date,'status',expense.status,
      'text',expense.note,'resolution',expense.decision_note,'amountPaise',expense.amount_paise::text,'recordId',expense.id,'photos','[]'::jsonb);
  end if;
  select * into fuel from app_private.fuel_issues f where f.id=work_notice.record_id and f.company_id=scope.company_id
    and f.voided_at is null and (scope.site_id is null or f.site_id=scope.site_id)
    and (scope.role in ('owner','accountant','site_manager','supervisor') or f.driver_grant=scope.id);
  if fuel.id is null then raise exception 'This diesel issuance is no longer available.' using errcode='42501'; end if;
  update app_private.work_notices set read_at=coalesce(read_at,now()) where id=p_notice;
  return jsonb_build_object('message',work_notice.message,'kind','fuel','date',fuel.business_date,'status',fuel.ack,'text',fuel.note,
    'resolution',fuel.ack_note,'litres',fuel.litres,'recordId',fuel.id,'photos','[]'::jsonb);
end $$;
revoke all on function public.open_notice(uuid,uuid) from public,anon;
grant execute on function public.open_notice(uuid,uuid) to authenticated;

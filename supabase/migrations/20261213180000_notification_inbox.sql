create or replace function public.field_notifications(p_grant uuid, p_read uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant);
  if p_read is not null then
    update app_private.notifications set read_at = coalesce(read_at, now())
      where id = p_read and grant_id = scope.id and company_id = scope.company_id;
    update app_private.work_notices set read_at = coalesce(read_at, now())
      where id = p_read and grant_id = scope.id and company_id = scope.company_id;
  end if;
  return coalesce((
    select jsonb_agg(to_jsonb(notice) order by notice.created_at desc, notice.id desc)
    from (
      select n.id, n.record_id, n.message, n.created_at, n.read_at,
        coalesce(f.kind = 'complaint' and f.status = 'OPEN'
          and scope.role in ('owner', 'site_manager') and f.actor_grant <> scope.id, false) as needs_action
      from app_private.notifications n
      left join app_private.field_records f on f.id = n.record_id and f.company_id = scope.company_id
        and app_private.field_visible(scope, f)
      where n.grant_id = scope.id and n.company_id = scope.company_id
      union all
      select w.id, w.record_id, w.message, w.created_at, w.read_at,
        case w.message
          when 'Expense request needs a decision' then coalesce(e.status = 'PENDING'
            and scope.role in ('owner', 'accountant') and e.requested_by <> auth.uid(), false)
          when 'Diesel issued to your vehicle' then coalesce(i.ack = 'PENDING' and i.driver_grant = scope.id, false)
          when 'Driver flagged a diesel issuance' then coalesce(i.ack = 'FLAGGED'
            and i.review is distinct from 'VERIFIED' and scope.role in ('owner', 'site_manager', 'accountant'), false)
          else false
        end
      from app_private.work_notices w
      left join app_private.expense_requests e on w.message = 'Expense request needs a decision'
        and e.id = w.record_id and e.company_id = scope.company_id and (scope.site_id is null or e.site_id = scope.site_id)
      left join app_private.fuel_issues i on w.message in ('Diesel issued to your vehicle', 'Driver flagged a diesel issuance')
        and i.id = w.record_id and i.company_id = scope.company_id and i.voided_at is null
        and (scope.site_id is null or i.site_id = scope.site_id)
      where w.grant_id = scope.id and w.company_id = scope.company_id
      order by created_at desc, id desc limit 40
    ) notice
  ), '[]'::jsonb);
end $$;

create function public.mark_workspace_notifications_read(p_grant uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare scope app_private.role_grants;
begin
  scope := app_private.require_workspace(p_grant);
  update app_private.notifications set read_at = now()
    where grant_id = scope.id and company_id = scope.company_id and read_at is null;
  update app_private.work_notices set read_at = now()
    where grant_id = scope.id and company_id = scope.company_id and read_at is null;
end $$;
revoke all on function public.mark_workspace_notifications_read(uuid) from public, anon;
grant execute on function public.mark_workspace_notifications_read(uuid) to authenticated;

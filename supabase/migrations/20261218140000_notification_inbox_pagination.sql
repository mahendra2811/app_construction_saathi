create index if not exists notifications_grant_created
  on app_private.notifications(grant_id, created_at desc, id desc);
create index if not exists notifications_grant_unread
  on app_private.notifications(grant_id) where read_at is null;
create index if not exists work_notices_grant_unread
  on app_private.work_notices(grant_id) where read_at is null;

create function public.field_notifications_page(
  p_grant uuid,
  p_before_created timestamptz default null,
  p_before_id uuid default null,
  p_filter text default 'all',
  p_limit integer default 30
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  scope app_private.role_grants;
  page_size integer := least(greatest(coalesce(p_limit, 30), 1), 50);
  result jsonb;
begin
  scope := app_private.require_workspace(p_grant);
  if p_filter is null or p_filter not in ('all', 'unread', 'action') then
    raise exception 'Invalid notification filter.' using errcode = '22023';
  end if;
  if (p_before_created is null) <> (p_before_id is null) then
    raise exception 'Notification cursor is incomplete.' using errcode = '22023';
  end if;

  with candidate as (
    select * from (
      select n.id, n.record_id, n.message, n.created_at, n.read_at,
        coalesce(f.kind = 'complaint' and f.status = 'OPEN'
          and scope.role in ('owner', 'site_manager') and f.actor_grant <> scope.id, false) as needs_action
      from app_private.notifications n
      left join app_private.field_records f on f.id = n.record_id and f.company_id = scope.company_id
        and app_private.field_visible(scope, f)
      where n.grant_id = scope.id and n.company_id = scope.company_id
        and (p_filter <> 'unread' or n.read_at is null)
        and (p_before_created is null or (n.created_at, n.id) < (p_before_created, p_before_id))
        and (p_filter <> 'action' or coalesce(f.kind = 'complaint' and f.status = 'OPEN'
          and scope.role in ('owner', 'site_manager') and f.actor_grant <> scope.id, false))
      order by n.created_at desc, n.id desc
      limit page_size + 1
    ) field_rows
    union all
    select * from (
      select w.id, w.record_id, w.message, w.created_at, w.read_at,
        case w.message
          when 'Expense request needs a decision' then coalesce(e.status = 'PENDING'
            and scope.role in ('owner', 'accountant') and e.requested_by <> auth.uid(), false)
          when 'Diesel issued to your vehicle' then coalesce(i.ack = 'PENDING' and i.driver_grant = scope.id, false)
          when 'Driver flagged a diesel issuance' then coalesce(i.ack = 'FLAGGED'
            and i.review is distinct from 'VERIFIED' and scope.role in ('owner', 'site_manager', 'accountant'), false)
          else false
        end as needs_action
      from app_private.work_notices w
      left join app_private.expense_requests e on w.message = 'Expense request needs a decision'
        and e.id = w.record_id and e.company_id = scope.company_id
        and (scope.site_id is null or e.site_id = scope.site_id)
      left join app_private.fuel_issues i on w.message in ('Diesel issued to your vehicle', 'Driver flagged a diesel issuance')
        and i.id = w.record_id and i.company_id = scope.company_id and i.voided_at is null
        and (scope.site_id is null or i.site_id = scope.site_id)
      where w.grant_id = scope.id and w.company_id = scope.company_id
        and (p_filter <> 'unread' or w.read_at is null)
        and (p_before_created is null or (w.created_at, w.id) < (p_before_created, p_before_id))
        and (p_filter <> 'action' or
          case w.message
            when 'Expense request needs a decision' then coalesce(e.status = 'PENDING'
              and scope.role in ('owner', 'accountant') and e.requested_by <> auth.uid(), false)
            when 'Diesel issued to your vehicle' then coalesce(i.ack = 'PENDING' and i.driver_grant = scope.id, false)
            when 'Driver flagged a diesel issuance' then coalesce(i.ack = 'FLAGGED'
              and i.review is distinct from 'VERIFIED' and scope.role in ('owner', 'site_manager', 'accountant'), false)
            else false
          end)
      order by w.created_at desc, w.id desc
      limit page_size + 1
    ) work_rows
  ), page as (
    select * from candidate order by created_at desc, id desc limit page_size + 1
  ), items as (
    select * from page order by created_at desc, id desc limit page_size
  ), counts as (
    select (select count(*) from app_private.notifications n
        where n.grant_id = scope.id and n.company_id = scope.company_id and n.read_at is null)
      + (select count(*) from app_private.work_notices w
        where w.grant_id = scope.id and w.company_id = scope.company_id and w.read_at is null) as unread_count
  )
  select jsonb_build_object(
    'items', coalesce((select jsonb_agg(to_jsonb(i) order by i.created_at desc, i.id desc) from items i), '[]'::jsonb),
    'has_more', (select count(*) > page_size from page),
    'unread_count', c.unread_count
  ) into result from counts c;
  return result;
end $$;

revoke all on function public.field_notifications_page(uuid, timestamptz, uuid, text, integer) from public, anon;
grant execute on function public.field_notifications_page(uuid, timestamptz, uuid, text, integer) to authenticated;

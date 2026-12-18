import { queryRefresh } from "@/src/ui/queryRefresh";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { applicationLink } from "@/src/infra/appLinks";
import { useState } from "react";
import { Share } from "react-native";
import { EvidencePhoto } from "@/src/ui/EvidencePhoto";
import { queryRpc, workspaceStorage } from "@/src/infra/supabase";
import { Button, Copy, Loading, Screen } from "@/src/ui/primitives";
import { ViewProof } from "@/src/ui/ViewProof";
import { EmptyState, Panel, RecordRow, FilterChips } from "@/src/ui/techBuilderViews";
import { useAction } from "@/src/ui/useAction";
import type { Workspace } from "../foundation/choices";
import { rupees } from "../money/paise";
import {
  PendingInvitationList,
  type PendingCompanyInvite,
} from "../foundation/PendingInvitations";

type Notice = {
  id: string;
  message: string;
  created_at: string;
  read_at: string | null;
  needs_action: boolean;
};
type NoticePage = {
  items: Notice[];
  has_more: boolean;
  unread_count: number;
};
type InboxFilter = "all" | "unread" | "action";
type Detail = {
  message: string;
  kind: string;
  number?: number;
  date: string;
  status: string;
  text?: string;
  resolution?: string;
  amountPaise?: string;
  litres?: number;
  recordId?: string;
  photos: string[];
};
type Props = {
  account: string;
  workspace: Workspace;
  onBack: () => void;
  initialNotice?: string;
  invitations: PendingCompanyInvite[];
  onAcceptInvitation: (inviteId: string) => Promise<void>;
};

export function Activity({
  account,
  workspace,
  onBack,
  initialNotice,
  invitations,
  onAcceptInvitation,
}: Props) {
  const { grant_id: grant, company_name: company } = workspace;
  const [selected, setSelected] = useState(initialNotice);
  const [filter, setFilter] = useState<InboxFilter>("all");
  const [photo, setPhoto] = useState<string>();
  const [acceptingInviteId, setAcceptingInviteId] = useState<string>();
  const action = useAction();
  const cache = useQueryClient();
  const noticeKey = ["notices", account, grant];
  const notices = useInfiniteQuery({
    queryKey: [...noticeKey, filter],
    initialPageParam: null as { created_at: string; id: string } | null,
    enabled: !selected,
    queryFn: ({ signal, pageParam }) =>
      queryRpc<NoticePage>(
        "field_notifications_page",
        {
          p_grant: grant,
          p_before_created: pageParam?.created_at ?? null,
          p_before_id: pageParam?.id ?? null,
          p_filter: filter,
          p_limit: 30,
        },
        signal,
      ),
    getNextPageParam: (page) => {
      const last = page.items.at(-1);
      return page.has_more && last ? { created_at: last.created_at, id: last.id } : undefined;
    },
  });
  const detail = useQuery({
    queryKey: ["notice-detail", account, grant, selected],
    enabled: Boolean(selected),
    queryFn: async ({ signal }) => {
      const data = await queryRpc<Detail>(
        "open_notice",
        { p_grant: grant, p_notice: selected },
        signal,
      );
      void cache.invalidateQueries({ queryKey: noticeKey });
      void cache.invalidateQueries({ queryKey: ["home", account, grant] });
      return data;
    },
  });

  if (selected) {
    const item = detail.data;
    return (
      <Screen
        title={item?.message ?? "Notification"}
        parent="Notifications"
        onBack={() => {
          setSelected(undefined);
          setPhoto(undefined);
        }}
      >
        <Panel>
          {detail.isPaused && !item ? (
            <Copy>Reconnect to open this notification.</Copy>
          ) : detail.isPending ? (
            <Loading label="Opening notification" />
          ) : null}
          {detail.error ? (
            <>
              <Copy error>{detail.error.message}</Copy>
              <Button
                title="Retry"
                variant="secondary"
                busy={detail.isFetching}
                onPress={() => {
                  void detail.refetch();
                }}
              />
            </>
          ) : null}
          {action.error ? <Copy error>{action.error}</Copy> : null}
          {item ? (
            <>
              <Copy>
                {item.date} · {item.status.toLowerCase()}
                {item.number ? ` · #${item.number}` : ""}
              </Copy>
              {item.amountPaise ? <Copy>{rupees(item.amountPaise)}</Copy> : null}
              {item.litres != null ? <Copy>{item.litres} litres</Copy> : null}
              {item.text ? <Copy>{item.text}</Copy> : null}
              {item.resolution ? <Copy>{item.resolution}</Copy> : null}
              {item.photos.map((path, index) => (
                <Button
                  key={path}
                  title={`View evidence photo ${index + 1}`}
                  variant="secondary"
                  onPress={() =>
                    action.run(async () => {
                      setPhoto(undefined);
                      const response = await workspaceStorage(grant).createSignedUrl(path, 30);
                      if (response.error || !response.data)
                        throw new Error("This photo is unavailable.");
                      setPhoto(response.data.signedUrl);
                    })
                  }
                />
              ))}
              {photo ? <EvidencePhoto key={photo} uri={photo} label="Record evidence" /> : null}
              {item.kind === "expense" && item.recordId ? (
                <ViewProof grant={grant} kind="request" record={item.recordId} />
              ) : null}
              {item.kind === "fuel" && item.recordId ? (
                <ViewProof grant={grant} kind="issue" record={item.recordId} />
              ) : null}
              <Button
                title="Share link to this notification"
                variant="secondary"
                onPress={() =>
                  action.run(async () => {
                    const url = applicationLink("activity", { grant, notice: selected });
                    await Share.share({ message: url });
                  })
                }
              />
            </>
          ) : null}
        </Panel>
      </Screen>
    );
  }
  const visible = notices.data?.pages.flatMap((page) => page.items) ?? [];
  const summary = notices.data?.pages[0];
  const supportsActions = ["owner", "site_manager", "accountant", "driver"].includes(
    workspace.role,
  );
  const dateLabel = (value: string) =>
    new Date(value).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  return (
    <Screen
      title="Notifications"
      eyebrow={company}
      onBack={onBack}
      refresh={queryRefresh(notices)}
      list={{
        data: visible,
        renderItem: (item) => (
          <Panel>
            <RecordRow
              title={item.message}
              subtitle={dateLabel(item.created_at)}
              status={item.needs_action ? "Needs action" : item.read_at ? "Read" : "Unread"}
              category="sites"
              icon={item.read_at ? "envelope" : "bell"}
              onPress={() => setSelected(item.id)}
            />
          </Panel>
        ),
        footer:
          notices.hasNextPage || notices.isFetchNextPageError ? (
            <>
              {notices.isFetchNextPageError ? (
                <Copy error>Could not load more notifications. Try again.</Copy>
              ) : null}
              <Button
                title={notices.isFetchingNextPage ? "Loading more…" : "Load more notifications"}
                variant="secondary"
                busy={notices.isFetchingNextPage}
                disabled={notices.isFetching && !notices.isFetchingNextPage}
                onPress={() => void notices.fetchNextPage()}
              />
            </>
          ) : visible.length ? (
            <Copy>End of notifications</Copy>
          ) : undefined,
      }}
    >
      {invitations.length ? (
        <>
          <Copy>Company invitations</Copy>
          <PendingInvitationList
            invites={invitations}
            acceptingId={action.busy ? acceptingInviteId : undefined}
            onAccept={(inviteId) => {
              setAcceptingInviteId(inviteId);
              action.run(async () => {
                try {
                  await onAcceptInvitation(inviteId);
                  return "Invitation accepted. Your workspace choices have been updated.";
                } finally {
                  setAcceptingInviteId(undefined);
                }
              });
            }}
          />
        </>
      ) : null}
      <Panel>
        {notices.isPaused && !notices.data ? (
          <Copy>Reconnect to load notifications.</Copy>
        ) : notices.isPending ? (
          <Loading label="Loading notifications" skeleton />
        ) : null}
        {notices.error ? (
          <>
            <Copy error>{notices.error.message}</Copy>
            <Button
              title="Retry"
              variant="secondary"
              busy={notices.isFetching}
              onPress={() => void notices.refetch()}
            />
          </>
        ) : null}
        <FilterChips
          label="Show notifications"
          choices={[
            { id: "all", name: "All" },
            { id: "unread", name: `Unread · ${summary?.unread_count ?? "…"}` },
            ...(supportsActions ? [{ id: "action" as const, name: "Needs action" }] : []),
          ]}
          value={filter}
          onChange={(value) => setFilter(value as InboxFilter)}
        />
        {summary?.unread_count ? (
          <Button
            title={action.busy ? "Marking as read…" : "Mark all as read"}
            variant="secondary"
            busy={action.busy}
            onPress={() =>
              action.run(async () => {
                await queryRpc("mark_workspace_notifications_read", { p_grant: grant });
                await Promise.all([
                  cache.invalidateQueries({ queryKey: noticeKey }),
                  cache.invalidateQueries({ queryKey: ["home", account, grant] }),
                ]);
                return "All notifications marked as read.";
              })
            }
          />
        ) : null}
        {action.message ? <Copy announce>{action.message}</Copy> : null}
        {action.error ? <Copy error>{action.error}</Copy> : null}
        {notices.isSuccess && visible.length === 0 ? (
          <EmptyState
            category="sites"
            title={
              filter === "unread"
                ? "No unread notifications"
                : filter === "action"
                  ? "Nothing needs action"
                  : "You’re up to date"
            }
          />
        ) : null}
      </Panel>
    </Screen>
  );
}

import { queryRefresh } from "@/src/ui/queryRefresh";
import { useQuery, useQueryClient } from "@tanstack/react-query";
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

type Notice = { id: string; message: string; read_at: string | null; needs_action?: boolean };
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
type Props = { account: string; workspace: Workspace; onBack: () => void; initialNotice?: string };

export function Activity({ account, workspace, onBack, initialNotice }: Props) {
  const { grant_id: grant, company_name: company } = workspace;
  const [selected, setSelected] = useState(initialNotice);
  const [filter, setFilter] = useState<InboxFilter>("all");
  const [photo, setPhoto] = useState<string>();
  const action = useAction();
  const cache = useQueryClient();
  const key = ["notices", account, grant];
  const notices = useQuery({
    queryKey: key,
    enabled: !selected,
    queryFn: ({ signal }) => queryRpc<Notice[]>("field_notifications", { p_grant: grant }, signal),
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
      void cache.invalidateQueries({ queryKey: key });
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
  const visible =
    notices.data?.filter(
      (item) => filter === "all" || (filter === "unread" ? !item.read_at : item.needs_action),
    ) ?? [];
  const supportsActions =
    notices.data?.some((item) => typeof item.needs_action === "boolean") ?? false;
  return (
    <Screen title="Notifications" eyebrow={company} onBack={onBack} refresh={queryRefresh(notices)}>
      <Panel>
        {notices.isPaused && !notices.data ? (
          <Copy>Reconnect to load notifications.</Copy>
        ) : notices.isPending ? (
          <Loading label="Loading notifications" skeleton />
        ) : null}
        {notices.error ? <Copy error>{notices.error.message}</Copy> : null}
        <FilterChips
          label="Show notifications"
          choices={[
            { id: "all", name: "All" },
            { id: "unread", name: "Unread" },
            ...(supportsActions ? [{ id: "action" as const, name: "Needs action" }] : []),
          ]}
          value={filter}
          onChange={(value) => setFilter(value as InboxFilter)}
        />
        {supportsActions && notices.data?.some((item) => !item.read_at) ? (
          <Button
            title={action.busy ? "Marking as read…" : "Mark all as read"}
            variant="secondary"
            busy={action.busy}
            onPress={() =>
              action.run(async () => {
                await queryRpc("mark_workspace_notifications_read", { p_grant: grant });
                await Promise.all([
                  cache.invalidateQueries({ queryKey: key }),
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
        {visible.map((item) => (
          <RecordRow
            key={item.id}
            title={item.message}
            status={item.needs_action ? "Needs action" : item.read_at ? undefined : "Unread"}
            category="sites"
            icon="bell"
            onPress={() => setSelected(item.id)}
          />
        ))}
      </Panel>
    </Screen>
  );
}

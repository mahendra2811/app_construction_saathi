import { useQuery } from "@tanstack/react-query";
import { queryRpc } from "@/src/infra/supabase";
import { Button, Copy } from "@/src/ui/primitives";
import { Panel, RecordRow } from "@/src/ui/techBuilderViews";
import type { Role } from "./choices";
import { roleLabels } from "./choices";

export type PendingCompanyInvite = {
  invite_id: string;
  company_id: string;
  company_name: string;
  company_username: string;
  role: Role;
  site_id: string | null;
  site_name: string | null;
  expires_at: string;
};

export function usePendingCompanyInvites(account?: string, enabled = true) {
  return useQuery({
    queryKey: ["pending-company-invites", account],
    enabled: Boolean(account) && enabled,
    staleTime: 0,
    queryFn: () => queryRpc<PendingCompanyInvite[]>("pending_company_invites", {}),
  });
}

export function PendingInvitationList({
  invites,
  acceptingId,
  onAccept,
}: {
  invites: PendingCompanyInvite[];
  acceptingId?: string;
  onAccept: (inviteId: string) => void;
}) {
  if (!invites.length) return null;
  return (
    <>
      {invites.map((invite) => (
        <Panel key={invite.invite_id}>
          <RecordRow
            title={invite.company_name}
            subtitle={[roleLabels[invite.role], invite.site_name].filter(Boolean).join(" · ")}
            status="Invitation"
            category="people"
            icon="envelope"
          />
          <Copy>
            Accept to add this company to your workspaces. Invitation expires{" "}
            {new Date(invite.expires_at).toLocaleDateString("en-IN", {
              day: "2-digit",
              month: "short",
              year: "numeric",
            })}
            .
          </Copy>
          <Button
            title={acceptingId === invite.invite_id ? "Adding workspace…" : "Accept invitation"}
            busy={acceptingId === invite.invite_id}
            disabled={Boolean(acceptingId)}
            onPress={() => onAccept(invite.invite_id)}
          />
        </Panel>
      ))}
    </>
  );
}

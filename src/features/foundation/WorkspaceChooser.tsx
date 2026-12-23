import { Button, Copy, Screen } from "@/src/ui/primitives";
import { roleLabels, type Workspace } from "./choices";

export function WorkspaceChooser({
  workspaces,
  activeGrant,
  busy,
  onSelect,
  onCancel,
}: {
  workspaces: Workspace[];
  activeGrant?: string;
  busy: boolean;
  onSelect: (grant: string) => void;
  onCancel: () => void;
}) {
  return (
    <Screen appearance="auth" title="Choose workspace">
      <Copy>
        Choose the company, role and site to open. Only one workspace is active at a time.
      </Copy>
      {workspaces.map((workspace) => {
        const selected = workspace.grant_id === activeGrant;
        return (
          <Button
            key={workspace.grant_id}
            title={`${selected ? "Current · " : ""}${workspace.company_name} · @${workspace.company_username} · ${roleLabels[workspace.role]} · ${workspace.site_name ?? "Company-wide"}`}
            variant={selected ? "primary" : "secondary"}
            disabled={busy}
            onPress={() => onSelect(workspace.grant_id)}
          />
        );
      })}
      <Button title="Cancel" variant="text" disabled={busy} onPress={onCancel} />
    </Screen>
  );
}

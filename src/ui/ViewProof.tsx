import { useState } from "react";
import { queryRpc, workspaceStorage } from "@/src/infra/supabase";
import { Button, Copy } from "./primitives";
import { EvidencePhoto } from "./EvidencePhoto";
import { useAction } from "./useAction";

export type ProofKind = "request" | "expense" | "transfer" | "purchase" | "issue" | "fill";

export function ViewProof({
  grant,
  kind,
  record,
}: {
  grant: string;
  kind: ProofKind;
  record: string;
}) {
  const action = useAction();
  const [uri, setUri] = useState<string>();
  const params = { p_grant: grant, p_kind: kind, p_record: record };

  return (
    <>
      <Button
        title="View proof photo"
        variant="secondary"
        busy={action.busy}
        onPress={() =>
          action.run(async () => {
            setUri(undefined);
            const path = await queryRpc<string | null>("record_proof", params);
            if (!path) return "No proof photo was attached.";
            const result = await workspaceStorage(grant).createSignedUrl(path, 30);
            if (result.error) throw new Error(result.error.message);
            setUri(result.data.signedUrl);
            return "Existing proof photo loaded.";
          })
        }
      />
      {uri ? <EvidencePhoto key={uri} uri={uri} label="Attached proof photo" /> : null}
      {action.message ? <Copy announce>{action.message}</Copy> : null}
      {action.error ? <Copy error>{action.error}</Copy> : null}
    </>
  );
}

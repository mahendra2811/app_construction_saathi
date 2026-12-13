import { useState } from "react";
import { Image } from "react-native";
import { queryRpc, workspaceStorage } from "@/src/infra/supabase";
import { Button, Copy } from "./primitives";
import { useAction } from "./useAction";

export type ProofKind = "request" | "expense" | "transfer" | "purchase" | "issue" | "fill";

export function ViewProof({ grant, kind, record }: { grant: string; kind: ProofKind; record: string }) {
  const action = useAction();
  const [uri, setUri] = useState<string>();
  return <>
    <Button title="View proof photo" variant="secondary" disabled={action.busy} onPress={() => action.run(async () => {
      const path = await queryRpc<string | null>("record_proof", { p_grant: grant, p_kind: kind, p_record: record });
      if (!path) return "No proof photo was attached.";
      const result = await workspaceStorage(grant).createSignedUrl(path, 30);
      if (result.error) throw result.error;
      setUri(result.data.signedUrl);
    })} />
    {uri ? <Image source={{ uri }} accessibilityLabel="Attached proof photo" style={{ height: 220, width: "100%" }} resizeMode="contain" /> : null}
    {action.message ? <Copy>{action.message}</Copy> : null}
    {action.error ? <Copy error>{action.error}</Copy> : null}
  </>;
}

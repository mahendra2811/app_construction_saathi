import { useQuery } from "@tanstack/react-query";
import type { File } from "expo-file-system";
import { useEffect, useRef, useState } from "react";
import { chooseEvidencePhoto, removeCachedPhoto, uploadEvidencePhoto } from "@/src/infra/evidence";
import { queryRpc, workspaceStorage } from "@/src/infra/supabase";
import { Button, Copy } from "./primitives";
import { EvidencePhoto } from "./EvidencePhoto";
import { PhotoAttachment } from "./PhotoAttachment";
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
  const [editing, setEditing] = useState(false);
  const [photo, setPhoto] = useState<File>();
  const [uploading, setUploading] = useState(false);
  const temporary = useRef<File | undefined>(undefined);
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      removeCachedPhoto(temporary.current);
    };
  }, []);

  const params = { p_grant: grant, p_kind: kind, p_record: record };
  const eligibility = useQuery({
    queryKey: ["proof-upload-permission", grant, kind, record],
    queryFn: ({ signal }) => queryRpc<boolean>("record_proof_upload_allowed", params, signal),
  });

  function clearPhoto() {
    removeCachedPhoto(temporary.current);
    temporary.current = undefined;
    setPhoto(undefined);
  }

  return (
    <>
      <Button
        title="View proof photo"
        variant="secondary"
        busy={action.busy && !editing}
        disabled={editing}
        onPress={() =>
          action.run(async () => {
            setUri(undefined);
            const path = await queryRpc<string | null>("record_proof", params);
            if (!path) return "No proof photo was attached.";
            const result = await workspaceStorage(grant).createSignedUrl(path, 30);
            if (result.error) throw new Error(result.error.message);
            setUri(result.data.signedUrl);
          })
        }
      />
      {uri ? <EvidencePhoto key={uri} uri={uri} label="Attached proof photo" /> : null}
      {eligibility.data && !editing ? (
        <Button
          title="Add or replace proof photo"
          variant="secondary"
          disabled={action.busy}
          onPress={() => {
            action.resetFeedback();
            setEditing(true);
          }}
        />
      ) : null}
      {editing ? (
        <>
          <PhotoAttachment
            label="Proof photo"
            photo={photo}
            disabled={action.busy}
            onPick={(source) =>
              action.run(async () => {
                const next = await chooseEvidencePhoto(source);
                if (!next) return;
                if (!mounted.current) {
                  removeCachedPhoto(next);
                  return;
                }
                clearPhoto();
                temporary.current = next;
                setPhoto(next);
              })
            }
            onRemove={clearPhoto}
          />
          <Button
            title={uploading ? "Uploading proof…" : "Upload proof"}
            busy={uploading}
            disabled={!photo || action.busy}
            onPress={() =>
              action.run(async () => {
                if (!photo) return;
                setUploading(true);
                try {
                  const path = await queryRpc<string>("reserve_proof", params);
                  await uploadEvidencePhoto(grant, path, photo);
                  clearPhoto();
                  setUri(undefined);
                  setEditing(false);
                  return "Proof photo uploaded.";
                } finally {
                  setUploading(false);
                }
              })
            }
          />
          <Button
            title="Cancel photo edit"
            variant="text"
            disabled={action.busy}
            onPress={() => {
              clearPhoto();
              setEditing(false);
              action.resetFeedback();
            }}
          />
        </>
      ) : null}
      {action.message ? <Copy announce>{action.message}</Copy> : null}
      {action.error ? <Copy error>{action.error}</Copy> : null}
    </>
  );
}

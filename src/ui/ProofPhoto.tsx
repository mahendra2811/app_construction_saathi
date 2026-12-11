import { File } from "expo-file-system";
import { ImageManipulator, SaveFormat } from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useState } from "react";
import { Image } from "react-native";
import { queryRpc, workspaceStorage } from "@/src/infra/supabase";
import { Button, Copy, Loading } from "./primitives";
import { useAction } from "./useAction";

export type ProofKind = "request" | "expense" | "transfer" | "purchase" | "issue" | "fill";

export async function uploadProof(grant: string, kind: ProofKind, record: string, uri: string) {
  const file = new File(uri);
  if (!file.exists) throw new Error("This photo is no longer available. Choose it again.");
  try {
    const path = await queryRpc<string>("reserve_proof", { p_grant: grant, p_kind: kind, p_record: record });
    const result = await workspaceStorage(grant).upload(path, await file.arrayBuffer(), {
      contentType: "image/jpeg",
      upsert: true,
    });
    if (result.error) throw result.error;
  } catch (reason) {
    const detail = reason instanceof Error ? reason.message : "Upload interrupted.";
    throw new Error(`The record was saved. The photo still needs attention. ${detail}`);
  }
  discardProof(uri);
}

export function discardProof(uri?: string) {
  if (!uri) return;
  try {
    const file = new File(uri);
    if (file.exists) file.delete();
  } catch {
    // The operating system can evict temporary photos at any time.
  }
}

export function ProofPhoto({ uri, onChange }: { uri?: string; onChange: (uri?: string) => void }) {
  const action = useAction();
  function pick(camera: boolean) {
    action.run(async () => {
      if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
        throw new Error("Allow camera access or choose an existing photo.");
      }
      const result = camera
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ["images"] })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ["images"] });
      const asset = result.assets?.[0];
      if (!asset) return;
      const edit = ImageManipulator.manipulate(asset.uri);
      if (asset.width > 1280) edit.resize({ width: 1280, height: null });
      const image = await (await edit.renderAsync()).saveAsync({ format: SaveFormat.JPEG, compress: 0.65 });
      discardProof(uri);
      onChange(image.uri);
    });
  }
  return <>
    {uri ? <>
      <Image source={{ uri }} accessibilityLabel="Proof photo" style={{ height: 160, width: "100%" }} resizeMode="contain" />
      <Button title="Remove proof photo" variant="secondary" onPress={() => { discardProof(uri); onChange(); }} />
    </> : <>
      <Button title="Choose proof photo" variant="secondary" disabled={action.busy} onPress={() => pick(false)} />
      <Button title="Take proof photo" variant="secondary" disabled={action.busy} onPress={() => pick(true)} />
    </>}
    {action.error ? <Copy error>{action.error}</Copy> : null}
    {action.busy ? <Loading /> : null}
  </>;
}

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

import type { File } from "expo-file-system";
import type { PhotoSource } from "@/src/infra/evidence";
import { EvidencePhoto } from "./EvidencePhoto";
import { Button } from "./primitives";
import { Panel } from "./techBuilderViews";

export function PhotoAttachment({
  label,
  photo,
  disabled,
  readOnly,
  onPick,
  onRemove,
}: {
  label: string;
  photo?: File;
  disabled: boolean;
  readOnly?: boolean;
  onPick: (source: PhotoSource) => void;
  onRemove: () => void;
}) {
  return (
    <Panel title={label}>
      {photo ? <EvidencePhoto key={photo.uri} uri={photo.uri} label={label} /> : null}
      {readOnly ? null : (
        <>
          <Button
            title="Take photo"
            variant="secondary"
            disabled={disabled}
            onPress={() => onPick("camera")}
          />
          <Button
            title={photo ? "Choose a different photo" : "Choose photo"}
            variant="secondary"
            disabled={disabled}
            onPress={() => onPick("library")}
          />
          {photo ? (
            <Button title="Remove photo" variant="text" disabled={disabled} onPress={onRemove} />
          ) : null}
        </>
      )}
    </Panel>
  );
}

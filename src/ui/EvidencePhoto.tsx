import { useState } from "react";
import { Image, View } from "react-native";
import { Copy, Loading } from "./primitives";

export function EvidencePhoto({ uri, label }: { uri: string; label: string }) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");
  return (
    <View>
      {state === "loading" ? <Loading label="Loading photo" /> : null}
      {state === "failed" ? (
        <Copy error>Could not load this photo. Select the photo again to retry.</Copy>
      ) : null}
      <Image
        source={{ uri }}
        accessibilityLabel={label}
        style={{ height: state === "failed" ? 0 : 240, width: "100%" }}
        resizeMode="contain"
        onLoad={() => setState("ready")}
        onError={() => setState("failed")}
      />
    </View>
  );
}

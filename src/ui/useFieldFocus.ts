import { useRef, type ComponentRef } from "react";
import type { TextInput } from "react-native";

type Input = ComponentRef<typeof TextInput>;

export function useFieldFocus() {
  const inputs = useRef(new Map<string, Input>());

  function fieldRef(key: string) {
    return (input: Input | null) => {
      if (input) inputs.current.set(key, input);
      else inputs.current.delete(key);
    };
  }

  function focusInvalid(errors: Record<string, string | undefined>) {
    for (const [key, input] of inputs.current) {
      if (!errors[key]) continue;
      input.focus();
      return;
    }
  }

  return { fieldRef, focusInvalid };
}

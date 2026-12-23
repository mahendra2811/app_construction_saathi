import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Icon } from "./Icon";
import { colors, font } from "./techBuilderTheme";

type Guard = {
  setDirty: (id: string, dirty: boolean) => void;
  confirmLeave: (action: () => void) => void;
};
// The app's error screen renders outside the provider and has nothing to protect.
const GuardContext = createContext<Guard>({
  setDirty: () => undefined,
  confirmLeave: (action) => action(),
});

export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const dirtyForms = useRef(new Set<string>());
  const [pending, setPending] = useState<{ action: () => void }>();
  const setDirty = useCallback((id: string, dirty: boolean) => {
    if (dirty) dirtyForms.current.add(id);
    else dirtyForms.current.delete(id);
  }, []);
  const confirmLeave = useCallback((action: () => void) => {
    if (dirtyForms.current.size) setPending({ action });
    else action();
  }, []);
  const value = useMemo(() => ({ setDirty, confirmLeave }), [confirmLeave, setDirty]);
  return (
    <GuardContext.Provider value={value}>
      {children}
      <DiscardChangesDialog
        visible={Boolean(pending)}
        onKeep={() => setPending(undefined)}
        onDiscard={() => {
          const action = pending?.action;
          setPending(undefined);
          dirtyForms.current.clear();
          action?.();
        }}
      />
    </GuardContext.Provider>
  );
}

export function useLeaveGuard() {
  return useContext(GuardContext);
}

export function useUnsavedChanges(dirty: boolean) {
  const id = useId();
  const { setDirty } = useLeaveGuard();
  useEffect(() => {
    setDirty(id, dirty);
    return () => setDirty(id, false);
  }, [dirty, id, setDirty]);
}

export function DiscardChangesDialog({
  visible,
  onKeep,
  onDiscard,
}: {
  visible: boolean;
  onKeep: () => void;
  onDiscard: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 400 || fontScale > 1.15;
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onKeep}
    >
      <View style={styles.layer}>
        <Pressable
          style={styles.scrim}
          accessibilityRole="button"
          accessibilityLabel="Close and keep editing"
          onPress={onKeep}
        />
        <View style={styles.card} accessibilityViewIsModal>
          <Text accessibilityRole="header" style={styles.title}>
            Discard unsaved changes?
          </Text>
          <Text style={styles.body}>
            You have changes that are not saved. If you leave now, they will be lost.
          </Text>
          <View style={[styles.actions, stacked && styles.stacked]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Keep editing"
              onPress={onKeep}
              style={[styles.action, !stacked && styles.sideBySide, styles.keep]}
            >
              <Icon name="arrow-left" size={19} color={colors.primaryDark} />
              <Text style={[styles.label, { color: colors.primaryDark }]}>Keep editing</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Discard changes"
              accessibilityHint="Closes this form and discards your unsaved edits."
              onPress={onDiscard}
              style={[styles.action, !stacked && styles.sideBySide, styles.discard]}
            >
              <Icon name="x" size={19} color={colors.surface} />
              <Text style={[styles.label, { color: colors.surface }]}>Discard changes</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  layer: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: "#101828A6" },
  card: {
    width: "100%",
    maxWidth: 420,
    padding: 20,
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    elevation: 12,
  },
  title: { fontFamily: font.bold, fontSize: 20, lineHeight: 28, color: colors.ink },
  body: { fontFamily: font.regular, fontSize: 16, lineHeight: 24, color: colors.secondary },
  actions: { flexDirection: "row", gap: 8, marginTop: 4 },
  stacked: { flexDirection: "column" },
  action: {
    minHeight: 56,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  sideBySide: { flex: 1 },
  keep: { backgroundColor: colors.surface, borderColor: colors.strongBorder },
  discard: { backgroundColor: colors.danger, borderColor: colors.danger },
  label: { fontFamily: font.semibold, fontSize: 15, lineHeight: 21, flexShrink: 1 },
});

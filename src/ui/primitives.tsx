import type { ReactNode } from "react";
import { useNetworkState } from "expo-network";
import { ActivityIndicator, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, type TextInputProps, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export function Screen({ eyebrow, title, children }: { eyebrow?: string; title: string; children: ReactNode }) {
  const network = useNetworkState();
  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior="height" style={styles.safe}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
          {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
          <Text accessibilityRole="header" style={styles.title}>{title}</Text>
          {network.isConnected === false ? <Copy error>Offline. Reconnect to submit or refresh records.</Copy> : null}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Button({ title, onPress, variant = "primary", disabled = false }: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, variants[variant], (pressed || disabled) && styles.dim]}>
      <Text style={[styles.buttonLabel, variant === "secondary" && styles.secondaryLabel]}>{title}</Text>
    </Pressable>
  );
}

export function Field({ label, error, ...props }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput placeholderTextColor="#64716b" {...props} accessibilityLabel={label} style={[styles.input, error && styles.invalidInput]} />
      {error ? <Copy error>{error}</Copy> : null}
    </View>
  );
}

export function Copy({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return <Text accessibilityRole={error ? "alert" : undefined} accessibilityLiveRegion={error ? "polite" : undefined}
    style={[styles.copy, error && styles.error]}>{children}</Text>;
}

export function Loading() {
  return <ActivityIndicator accessibilityLabel="Loading" color="#195940" />;
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#f7f8f3" },
  content: { padding: 24, gap: 14, width: "100%", maxWidth: 560, alignSelf: "center" },
  eyebrow: { fontSize: 14, fontWeight: "700", color: "#195940" },
  title: { fontSize: 32, fontWeight: "800", color: "#15251c", marginBottom: 3 },
  copy: { color: "#33473c", fontSize: 16, lineHeight: 23 },
  error: { color: "#a1202a" },
  field: { gap: 5 },
  label: { fontSize: 16, fontWeight: "700", color: "#15251c" },
  input: { minHeight: 56, borderRadius: 9, borderWidth: 1, borderColor: "#87978d", backgroundColor: "#fff", color: "#15251c", paddingHorizontal: 13, fontSize: 16 },
  invalidInput: { borderColor: "#a1202a" },
  button: { minHeight: 56, alignItems: "center", justifyContent: "center", borderRadius: 9, paddingHorizontal: 12, paddingVertical: 10 },
  buttonLabel: { color: "#fff", fontSize: 16, fontWeight: "700", textAlign: "center" },
  secondaryLabel: { color: "#195940" },
  dim: { opacity: 0.65 },
});

const variants = StyleSheet.create({
  primary: { backgroundColor: "#195940" },
  secondary: { backgroundColor: "#e5eee7" },
  danger: { backgroundColor: "#a1202a" },
});

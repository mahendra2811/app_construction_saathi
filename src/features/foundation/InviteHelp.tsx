import { useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Icon } from "@/src/ui/primitives";
import { colors, font } from "@/src/ui/techBuilderTheme";

export function InviteHelp({ title, explanation }: { title: string; explanation: string }) {
  const [visible, setVisible] = useState(false);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = null;
    setVisible(true);
  };
  const hideSoon = () => {
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setVisible(false), 180);
  };
  return (
    <View style={styles.wrap}>
      <View style={styles.headingRow}>
        <Text accessibilityRole="header" style={styles.heading}>
          {title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`About ${title}`}
          accessibilityHint="Shows a short explanation beside this icon."
          onPress={() => setVisible((current) => !current)}
          onHoverIn={show}
          onHoverOut={hideSoon}
          style={({ pressed }) => [styles.helpButton, pressed && styles.pressed]}
        >
          <Icon name="question" size={17} color={colors.primaryDark} />
          {visible ? (
            <Pressable
              style={styles.tooltip}
              onPress={(event) => event.stopPropagation()}
              onHoverIn={show}
              onHoverOut={hideSoon}
            >
              <View style={styles.pointer} />
              <Text style={styles.tooltipText}>{explanation}</Text>
            </Pressable>
          ) : null}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 8 },
  headingRow: { minHeight: 40, flexDirection: "row", alignItems: "center", gap: 8 },
  heading: { flex: 1, color: colors.ink, fontFamily: font.semibold, fontSize: 15, lineHeight: 22 },
  helpButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 20,
    zIndex: 2,
  },
  pressed: { backgroundColor: colors.primaryTint },
  tooltip: {
    position: "absolute",
    top: 42,
    right: -4,
    width: 240,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: colors.surface,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
    zIndex: 10,
  },
  pointer: {
    position: "absolute",
    top: -7,
    right: 12,
    width: 14,
    height: 14,
    backgroundColor: colors.surface,
    transform: [{ rotate: "45deg" }],
  },
  tooltipText: {
    color: colors.ink,
    fontFamily: font.medium,
    fontSize: 14,
    lineHeight: 21,
  },
});

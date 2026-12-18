import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { Icon } from "./primitives";
import { categories, colors, font, type Category } from "./techBuilderTheme";
import type { IconName } from "./techBuilderGlyphs";

export function Panel({
  title,
  children,
  category,
}: {
  title?: string;
  children: ReactNode;
  category?: Category;
}) {
  const tint = category ? categories[category] : undefined;
  return (
    <View style={[styles.panel, tint && { borderLeftWidth: 3, borderLeftColor: tint.ink }]}>
      {title ? (
        <Text accessibilityRole="header" style={styles.panelTitle}>
          {title}
        </Text>
      ) : null}
      {children}
    </View>
  );
}

function IconTile({ category, icon }: { category: Category; icon?: IconName }) {
  const tint = categories[category];
  return (
    <View style={[styles.tile, { backgroundColor: tint.background, borderColor: tint.border }]}>
      <Icon name={icon ?? tint.icon} size={22} color={tint.ink} />
    </View>
  );
}

type RowProps = { title: string; subtitle?: string; category: Category; icon?: IconName };

export function SectionLink({
  title,
  subtitle,
  category,
  icon,
  onPress,
  disabled = false,
}: RowProps & {
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={subtitle}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.row,
        styles.section,
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      <IconTile category={category} icon={icon} />
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        {subtitle ? <Text style={styles.muted}>{subtitle}</Text> : null}
      </View>
      <Icon name="caret-right" size={16} color={colors.muted} />
    </Pressable>
  );
}

function statusStyle(status: string) {
  const value = status.toUpperCase();
  if (["APPROVED", "VERIFIED", "CONFIRMED", "RESOLVED", "ACTIVE", "PAID"].includes(value))
    return styles.statusGood;
  if (["FLAGGED", "VOID", "VOIDED", "REJECTED", "HIGH", "OVERDUE", "INACTIVE"].includes(value))
    return styles.statusBad;
  if (["PENDING", "OPEN", "MAINTENANCE", "MEDIUM"].includes(value)) return styles.statusPending;
  return styles.statusNeutral;
}

export function RecordRow({
  title,
  subtitle,
  category,
  icon,
  amount,
  status,
  onPress,
}: RowProps & {
  amount?: string;
  status?: string;
  onPress?: () => void;
}) {
  const text = (
    <>
      <IconTile category={category} icon={icon} />
      <View style={styles.rowText}>
        <Text style={styles.rowTitle} numberOfLines={2}>
          {title}
        </Text>
        {subtitle ? (
          <Text style={styles.muted} numberOfLines={2}>
            {subtitle}
          </Text>
        ) : null}
      </View>
      {amount || status ? (
        <View style={styles.recordTail}>
          {amount ? <Text style={styles.amount}>{amount}</Text> : null}
          {status ? (
            <Text style={[styles.status, statusStyle(status)]}>
              {status.toLowerCase().replaceAll("_", " ")}
            </Text>
          ) : null}
        </View>
      ) : null}
      {onPress ? <Icon name="caret-right" size={16} color={colors.muted} /> : null}
    </>
  );
  return onPress ? (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[title, subtitle, amount, status].filter(Boolean).join(", ")}
      onPress={onPress}
      style={({ pressed }) => [styles.row, styles.record, pressed && styles.pressed]}
    >
      {text}
    </Pressable>
  ) : (
    <View style={[styles.row, styles.record]}>{text}</View>
  );
}

export function Metric({
  label,
  value,
  category,
  detail,
}: {
  label: string;
  value: string;
  category: Category;
  detail?: string;
}) {
  const tint = categories[category];
  return (
    <View
      style={[
        styles.metric,
        { backgroundColor: tint.background, borderColor: tint.border, borderLeftColor: tint.ink },
      ]}
    >
      <IconTile category={category} />
      <View style={styles.rowText}>
        <Text style={[styles.metricLabel, { color: tint.ink }]}>{label}</Text>
        <Text style={styles.metricValue}>{value}</Text>
        {detail ? <Text style={styles.muted}>{detail}</Text> : null}
      </View>
    </View>
  );
}

export function EmptyState({
  category,
  title,
  detail,
}: {
  category: Category;
  title: string;
  detail?: string;
}) {
  return (
    <View style={styles.empty}>
      <IconTile category={category} />
      <Text style={styles.rowTitle}>{title}</Text>
      {detail ? <Text style={[styles.muted, styles.center]}>{detail}</Text> : null}
    </View>
  );
}

export function FilterChips({
  label,
  choices,
  value,
  onChange,
}: {
  label: string;
  choices: { id: string; name: string }[];
  value?: string;
  onChange: (value: string) => void;
}) {
  return (
    <View style={styles.filters}>
      <Text style={styles.filterLabel}>{label}</Text>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chips}
        keyboardShouldPersistTaps="handled"
      >
        {choices.map((choice) => {
          const selected = choice.id === value;
          return (
            <Pressable
              key={choice.id}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              onPress={() => onChange(choice.id)}
              style={({ pressed }) => [styles.chip, pressed && styles.pressed]}
            >
              <View style={[styles.chipFace, selected && styles.chipSelected]}>
                <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
                  {choice.name}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    gap: 10,
  },
  panelTitle: { fontFamily: font.semibold, fontSize: 16, lineHeight: 22, color: colors.ink },
  row: { gap: 10, alignItems: "center", flexDirection: "row", minHeight: 56 },
  section: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 9,
    backgroundColor: colors.surface,
  },
  record: {
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    paddingVertical: 8,
  },
  rowText: { flex: 1, minWidth: 0, gap: 2 },
  rowTitle: { fontFamily: font.semibold, fontSize: 15, lineHeight: 21, color: colors.ink },
  muted: { fontFamily: font.regular, fontSize: 13, lineHeight: 19, color: colors.muted },
  pressed: { backgroundColor: colors.primaryTint },
  disabled: { opacity: 0.5 },
  tile: {
    height: 40,
    width: 40,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  amount: {
    fontFamily: font.semibold,
    fontSize: 16,
    lineHeight: 21,
    color: colors.ink,
    fontVariant: ["tabular-nums"],
  },
  recordTail: { alignItems: "flex-end", gap: 4, maxWidth: "33%" },
  status: {
    fontFamily: font.medium,
    fontSize: 11,
    lineHeight: 16,
    paddingHorizontal: 7,
    paddingVertical: 1,
    borderRadius: 20,
    overflow: "hidden",
    textTransform: "capitalize",
  },
  statusGood: { color: colors.success, backgroundColor: colors.successTint },
  statusBad: { color: colors.danger, backgroundColor: colors.dangerTint },
  statusPending: { color: colors.pending, backgroundColor: colors.pendingTint },
  statusNeutral: { color: colors.secondary, backgroundColor: colors.sunken },
  metric: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderLeftWidth: 3,
  },
  metricLabel: { fontFamily: font.medium, fontSize: 13, lineHeight: 20 },
  metricValue: {
    fontFamily: font.bold,
    fontVariant: ["tabular-nums"],
    color: colors.ink,
    fontSize: 26,
    lineHeight: 34,
  },
  empty: { alignItems: "center", gap: 6, padding: 16 },
  center: { textAlign: "center" },
  filters: { gap: 0 },
  filterLabel: { color: colors.muted, fontFamily: font.medium, fontSize: 13, lineHeight: 20 },
  chips: { gap: 6 },
  chip: { minHeight: 56, justifyContent: "center", borderRadius: 20 },
  chipFace: {
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
  },
  chipSelected: { borderColor: colors.primaryBorder, backgroundColor: colors.primaryTint },
  chipText: { fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: colors.secondary },
  chipTextSelected: { color: colors.primaryDark, fontFamily: font.semibold },
});

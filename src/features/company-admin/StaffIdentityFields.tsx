import { Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Button, Field, Icon } from "@/src/ui/primitives";
import { colors, font } from "@/src/ui/techBuilderTheme";

const skills = [
  { id: "UNSKILLED", label: "Unskilled" },
  { id: "SEMI_SKILLED", label: "Semi-skilled" },
  { id: "SKILLED", label: "Skilled" },
  { id: "OPERATOR", label: "Operator" },
  { id: "DRIVER", label: "Driver" },
] as const;

export function StaffIdentityFields({
  name,
  email,
  phone,
  skill,
  errors,
  disabled = false,
  onChange,
}: {
  name: string;
  email: string;
  phone: string;
  /** Omit to leave the work skill off this form. */
  skill?: string;
  errors?: { name?: string; email?: string; phone?: string };
  disabled?: boolean;
  onChange: (field: "name" | "email" | "phone" | "skill", value: string) => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const oneColumn = width < 360 || fontScale > 1.3;
  return (
    <>
      <Field
        label="Full name"
        autoComplete="name"
        value={name}
        editable={!disabled}
        error={errors?.name}
        onChangeText={(value) => onChange("name", value)}
      />
      <Field
        label="Email address"
        autoCapitalize="none"
        autoComplete="email"
        keyboardType="email-address"
        value={email}
        editable={!disabled}
        error={errors?.email}
        onChangeText={(value) => onChange("email", value)}
      />
      <Field
        label="Phone number"
        autoComplete="tel"
        keyboardType="phone-pad"
        value={phone}
        editable={!disabled}
        error={errors?.phone}
        onChangeText={(value) => onChange("phone", value)}
      />
      {skill === undefined ? null : (
        <View style={styles.skillGroup}>
          <Text accessibilityRole="header" nativeID="work-skill-label" style={styles.label}>
            Work skill (optional)
          </Text>
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel="Work skill, optional"
            style={[styles.options, oneColumn && styles.oneColumn]}
          >
            {skills.map((item) => {
              const selected = skill === item.id;
              return (
                <Pressable
                  key={item.id}
                  accessibilityRole="radio"
                  accessibilityLabel={item.label}
                  accessibilityState={{ checked: selected, disabled }}
                  disabled={disabled}
                  onPress={() => onChange("skill", item.id)}
                  style={({ pressed }) => [
                    styles.option,
                    { width: oneColumn ? "100%" : "48%" },
                    selected && styles.optionSelected,
                    pressed && styles.optionPressed,
                    disabled && styles.optionDisabled,
                  ]}
                >
                  {selected ? (
                    <Icon name="check-circle" size={20} color={colors.primaryDark} />
                  ) : null}
                  <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                    {item.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          {skill ? (
            <Button
              title="Clear work skill"
              variant="text"
              disabled={disabled}
              onPress={() => onChange("skill", "")}
            />
          ) : null}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  skillGroup: { gap: 8 },
  label: { fontFamily: font.semibold, color: colors.ink, fontSize: 15, lineHeight: 22 },
  options: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  oneColumn: { flexDirection: "column" },
  option: {
    minHeight: 56,
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
  },
  optionSelected: {
    borderColor: colors.primaryDark,
    backgroundColor: colors.primaryTint,
  },
  optionPressed: { opacity: 0.8 },
  optionDisabled: { opacity: 0.55 },
  optionText: {
    color: colors.ink,
    fontFamily: font.medium,
    fontSize: 16,
    lineHeight: 24,
    flexShrink: 1,
  },
  optionTextSelected: { color: colors.primaryDark, fontFamily: font.bold },
});

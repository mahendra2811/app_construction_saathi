import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useNetworkState } from "expo-network";
import {
  ActivityIndicator,
  BackHandler,
  Image,
  KeyboardAvoidingView,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  type TextInputProps,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { categories, colors, font, type Category } from "./techBuilderTheme";
import { glyphs, type IconName } from "./techBuilderGlyphs";

type Destination = { id: string; title: string; icon: IconName; onPress: () => void };
type Navigation = {
  active: string;
  shortcuts: Destination[];
  destinations: Destination[];
  unread?: number;
  onHome: () => void;
  onNotifications: () => void;
};
export const WorkspaceNavigation = createContext<Navigation | null>(null);

export function Icon({
  name,
  size = 22,
  color = colors.secondary,
}: {
  name: IconName;
  size?: number;
  color?: string;
}) {
  return (
    <Text
      accessible={false}
      importantForAccessibility="no"
      allowFontScaling={false}
      style={{
        fontFamily: "SaathiPhosphor",
        fontSize: size,
        lineHeight: size + 3,
        color,
        includeFontPadding: false,
      }}
    >
      {glyphs[name]}
    </Text>
  );
}

export function Screen({
  eyebrow,
  title,
  children,
  appearance,
  onBack,
  navigationDisabled,
  onHelp,
  parent,
  footer,
  homeRole,
}: {
  eyebrow?: string;
  title: string;
  children: ReactNode;
  appearance?: "auth" | "entry" | "form";
  onBack?: () => void;
  navigationDisabled?: boolean;
  onHelp?: () => void;
  parent?: string;
  footer?: ReactNode;
  homeRole?: { label: string; category: Category };
}) {
  const network = useNetworkState();
  const nav = useContext(WorkspaceNavigation);
  const [drawer, setDrawer] = useState(false);
  const auth = appearance === "auth";
  const entry = appearance === "entry";
  const form = appearance === "form";
  const back = onBack ?? (form || homeRole ? undefined : nav?.onHome);
  useEffect(() => {
    if (!drawer && !onBack) return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (drawer) setDrawer(false);
      else if (!navigationDisabled) onBack?.();
      return true;
    });
    return () => listener.remove();
  }, [drawer, onBack, navigationDisabled]);
  const heading = (
    <View style={[styles.titleBand, auth && styles.authTitle]}>
      {back && !auth && !entry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={back}
          style={styles.backButton}
        >
          <Icon name="arrow-left" />
        </Pressable>
      ) : null}
      <View style={styles.headingContent}>
        <Text
          accessibilityRole="header"
          style={[styles.title, (auth || entry) && styles.authHeading]}
        >
          {title}
        </Text>
        {parent ? (
          <Text style={styles.crumb}>
            {parent} / {title}
          </Text>
        ) : eyebrow ? (
          <Text style={styles.eyebrow}>{eyebrow}</Text>
        ) : null}
      </View>
      {homeRole ? (
        <Text
          style={[
            styles.rolePill,
            {
              color: categories[homeRole.category].ink,
              backgroundColor: categories[homeRole.category].background,
              borderColor: categories[homeRole.category].border,
            },
          ]}
        >
          {homeRole.label}
        </Text>
      ) : null}
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.safe, nav && !form && styles.chromeSafe, entry && styles.entrySurface]}
    >
      <StatusBar barStyle="dark-content" />
      {nav && !form ? (
        <View style={styles.chrome}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={drawer ? "Close navigation" : "Open navigation"}
            accessibilityState={{ expanded: drawer }}
            onPress={() => setDrawer(!drawer)}
            style={styles.iconButton}
          >
            <Icon name={drawer ? "x" : "list"} size={24} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Construction Saathi Home"
            style={styles.wordmarkButton}
            onPress={() => {
              setDrawer(false);
              nav.onHome();
            }}
          >
            <Text numberOfLines={1} style={styles.wordmark}>
              Construction Saathi
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={
              nav.unread ? `Notifications, ${nav.unread} unread` : "Notifications"
            }
            onPress={() => {
              setDrawer(false);
              nav.onNotifications();
            }}
            style={styles.iconButton}
          >
            <Icon name="bell" size={24} />
            {!!nav.unread && (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{nav.unread > 99 ? "99+" : nav.unread}</Text>
              </View>
            )}
          </Pressable>
        </View>
      ) : null}
      {entry ? (
        <View style={styles.entryHeader}>
          <View style={styles.entryBrand}>
            <Image
              source={require("../../assets/brand/logo.webp")}
              style={styles.entryLogo}
              resizeMode="contain"
            />
            <Text style={[styles.wordmark, styles.entryWordmark]}>Construction Saathi</Text>
          </View>
          {onHelp ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Help and privacy"
              accessibilityState={{ disabled: navigationDisabled }}
              disabled={navigationDisabled}
              onPress={onHelp}
              style={({ pressed }) => [
                styles.iconButton,
                pressed && styles.pressed,
                navigationDisabled && styles.disabled,
              ]}
            >
              <Icon name="question" size={24} color={colors.primaryDark} />
            </Pressable>
          ) : null}
        </View>
      ) : null}
      <KeyboardAvoidingView behavior="height" style={[styles.body, entry && styles.entrySurface]}>
        <ScrollView
          key={title}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[
            styles.content,
            auth && styles.authContent,
            entry && styles.entryContent,
          ]}
          accessibilityElementsHidden={drawer}
          importantForAccessibility={drawer ? "no-hide-descendants" : "auto"}
        >
          {auth ? (
            <View style={styles.authBrand}>
              <Image
                source={require("../../assets/brand/logo.webp")}
                style={styles.authLogo}
                resizeMode="contain"
              />
              <Text style={styles.wordmark}>Construction Saathi</Text>
            </View>
          ) : null}
          {entry && onBack ? (
            <View style={styles.entryBack}>
              <Button
                title="Back"
                icon="arrow-left"
                variant="text"
                disabled={navigationDisabled}
                onPress={onBack}
              />
            </View>
          ) : null}
          {!auth ? heading : null}
          {network.isConnected === false ? (
            <View style={styles.offline}>
              <Icon name="warning-circle" color={colors.pending} />
              <Text style={styles.offlineText}>
                {entry
                  ? "Offline. Reconnect to continue."
                  : "Offline. Reconnect to submit or refresh records."}
              </Text>
            </View>
          ) : null}
          {auth ? (
            <View style={styles.authCard}>
              {heading}
              {children}
            </View>
          ) : (
            children
          )}
        </ScrollView>
        {footer ? <View style={styles.footer}>{footer}</View> : null}
        {nav && !form ? (
          <View
            accessibilityRole="tablist"
            style={styles.tabBar}
            accessibilityElementsHidden={drawer}
            importantForAccessibility={drawer ? "no-hide-descendants" : "auto"}
          >
            {nav.shortcuts.map((destination) => {
              const selected = destination.id === nav.active;
              return (
                <Pressable
                  key={destination.id}
                  accessibilityRole="tab"
                  accessibilityLabel={destination.title}
                  accessibilityState={{ selected }}
                  style={[styles.tab, selected && styles.tabSelected]}
                  onPress={destination.onPress}
                >
                  <Icon
                    name={destination.icon}
                    color={selected ? colors.primaryDark : colors.muted}
                    size={21}
                  />
                  <Text
                    numberOfLines={1}
                    style={[styles.tabText, selected && styles.tabTextSelected]}
                  >
                    {destination.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}
        {drawer && nav && !form ? (
          <View style={styles.drawerLayer}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Dismiss navigation"
              style={styles.scrim}
              onPress={() => setDrawer(false)}
            />
            <ScrollView
              accessibilityViewIsModal
              style={styles.drawer}
              contentContainerStyle={styles.drawerContent}
            >
              {nav.destinations.map((destination) => {
                const selected = destination.id === nav.active;
                return (
                  <Pressable
                    key={destination.id}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setDrawer(false);
                      destination.onPress();
                    }}
                    style={[styles.drawerRow, selected && styles.tabSelected]}
                  >
                    <Icon
                      name={destination.icon}
                      color={selected ? colors.primaryDark : colors.secondary}
                    />
                    <Text style={styles.drawerText}>{destination.title}</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  icon,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger" | "text";
  disabled?: boolean;
  icon?: IconName;
}) {
  const text = variant === "text";
  const light = text || variant === "secondary";
  return (
    <Pressable
      accessibilityRole={text ? "link" : "button"}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variants[variant],
        pressed && styles.pressed,
        disabled && styles.disabled,
      ]}
    >
      {icon ? (
        <Icon name={icon} size={20} color={light ? colors.primaryDark : colors.surface} />
      ) : null}
      <Text style={[styles.buttonLabel, light && styles.secondaryLabel, text && styles.textLabel]}>
        {title}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  error,
  hint,
  style,
  onFocus,
  onBlur,
  secureTextEntry,
  ...props
}: TextInputProps & { label: string; error?: string; hint?: string }) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputFrame, focused && styles.inputFocus, error && styles.invalidInput]}>
        <TextInput
          placeholderTextColor={colors.muted}
          {...props}
          secureTextEntry={secureTextEntry && !visible}
          accessibilityLabel={label}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          style={[styles.input, props.multiline && styles.multiline, style]}
        />
        {secureTextEntry ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={visible ? "Hide password" : "Show password"}
            onPress={() => setVisible(!visible)}
            style={styles.iconButton}
          >
            <Icon name={visible ? "eye-slash" : "eye"} size={20} />
          </Pressable>
        ) : null}
      </View>
      {error ? <Copy error>{error}</Copy> : hint ? <Copy>{hint}</Copy> : null}
    </View>
  );
}

export function Copy({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return (
    <Text
      accessibilityRole={error ? "alert" : undefined}
      accessibilityLiveRegion={error ? "polite" : undefined}
      style={[styles.copy, error && styles.error]}
    >
      {children}
    </Text>
  );
}

export function Loading() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator accessibilityLabel="Loading" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page },
  chromeSafe: { backgroundColor: colors.chrome },
  body: { flex: 1, backgroundColor: colors.page },
  chrome: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    backgroundColor: colors.chrome,
    borderBottomWidth: 1,
    borderBottomColor: colors.chromeBorder,
  },
  iconButton: {
    minHeight: 56,
    minWidth: 56,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  wordmarkButton: { flex: 1, minHeight: 56, justifyContent: "center" },
  wordmark: { fontFamily: font.bold, color: colors.ink, fontSize: 18, letterSpacing: -0.45 },
  badge: {
    position: "absolute",
    top: 7,
    right: 4,
    backgroundColor: colors.pendingTint,
    borderRadius: 12,
    minWidth: 18,
    paddingHorizontal: 3,
  },
  badgeText: {
    fontFamily: font.semibold,
    textAlign: "center",
    fontSize: 11,
    color: colors.pending,
  },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 12,
    width: "100%",
    maxWidth: 704,
    alignSelf: "center",
  },
  titleBand: { flexDirection: "row", alignItems: "center", gap: 4, minHeight: 44, marginBottom: 2 },
  headingContent: { flex: 1, gap: 3 },
  rolePill: {
    fontFamily: font.semibold,
    fontSize: 12,
    lineHeight: 18,
    maxWidth: "39%",
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  title: {
    fontFamily: font.semibold,
    fontSize: 22,
    lineHeight: 29,
    color: colors.ink,
    letterSpacing: -0.4,
  },
  eyebrow: { fontFamily: font.regular, fontSize: 14, lineHeight: 20, color: colors.muted },
  crumb: { fontFamily: font.medium, fontSize: 13, lineHeight: 20, color: colors.muted },
  backButton: {
    width: 48,
    minHeight: 56,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: -8,
  },
  authContent: { maxWidth: 440, flexGrow: 1, justifyContent: "center", paddingVertical: 28 },
  authTitle: { marginBottom: 6 },
  authHeading: { fontSize: 30, lineHeight: 36, letterSpacing: -0.6 },
  authBrand: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
  authLogo: { width: 52, height: 52 },
  authCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  entrySurface: { backgroundColor: colors.surface },
  entryHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 20,
    paddingRight: 8,
    minHeight: 72,
    backgroundColor: colors.page,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  entryBrand: { flex: 1, flexDirection: "row", alignItems: "center", gap: 12 },
  entryLogo: { width: 36, height: 36 },
  entryWordmark: { flexShrink: 1 },
  entryContent: {
    maxWidth: 440,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 24,
    gap: 16,
  },
  entryBack: { alignSelf: "flex-start", marginLeft: -8, marginTop: -20, marginBottom: -12 },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  button: {
    minHeight: 56,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    flexDirection: "row",
  },
  buttonLabel: {
    fontFamily: font.semibold,
    fontSize: 15,
    lineHeight: 21,
    textAlign: "center",
    color: colors.surface,
    flexShrink: 1,
  },
  secondaryLabel: { color: colors.primaryDark },
  textLabel: { fontSize: 16, lineHeight: 24 },
  pressed: { opacity: 0.76 },
  disabled: { opacity: 0.55 },
  field: { gap: 6 },
  label: { fontFamily: font.medium, fontSize: 15, lineHeight: 21, color: colors.ink },
  inputFrame: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.strongBorder,
    borderRadius: 8,
    backgroundColor: colors.surface,
  },
  inputFocus: { borderColor: colors.primary },
  invalidInput: { borderColor: colors.danger },
  input: {
    flex: 1,
    minHeight: 54,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: font.regular,
    fontSize: 16,
    lineHeight: 22,
    color: colors.ink,
  },
  multiline: { minHeight: 108, textAlignVertical: "top" },
  copy: { color: colors.secondary, fontFamily: font.regular, fontSize: 16, lineHeight: 24 },
  error: { color: colors.danger },
  loading: { alignItems: "center", paddingVertical: 16 },
  offline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    backgroundColor: colors.pendingTint,
    borderColor: colors.pendingBorder,
    borderWidth: 1,
    borderRadius: 8,
  },
  offlineText: {
    flex: 1,
    fontFamily: font.medium,
    color: colors.pending,
    fontSize: 14,
    lineHeight: 21,
  },
  tabBar: {
    minHeight: 56,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.chromeBorder,
    borderRadius: 16,
    backgroundColor: colors.chrome,
    marginHorizontal: 10,
    marginTop: 4,
    marginBottom: 8,
    overflow: "hidden",
  },
  tab: {
    flex: 1,
    minHeight: 56,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
    gap: 2,
  },
  tabSelected: { backgroundColor: colors.primaryTint },
  tabText: { fontFamily: font.medium, color: colors.muted, fontSize: 12, lineHeight: 16 },
  tabTextSelected: { color: colors.primaryDark, fontFamily: font.semibold },
  drawerLayer: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    flexDirection: "row",
    zIndex: 10,
  },
  scrim: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: "#10182866",
  },
  drawer: {
    flexGrow: 0,
    width: "82%",
    maxWidth: 342,
    backgroundColor: colors.chrome,
    borderRightWidth: 1,
    borderColor: colors.chromeBorder,
  },
  drawerContent: { padding: 10, gap: 4 },
  drawerRow: {
    minHeight: 56,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    gap: 12,
  },
  drawerText: { fontFamily: font.semibold, fontSize: 15, color: colors.ink, flexShrink: 1 },
});
const variants = StyleSheet.create({
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  secondary: { backgroundColor: colors.surface, borderColor: colors.border },
  danger: { backgroundColor: colors.danger, borderColor: colors.danger },
  text: { borderWidth: 0, paddingHorizontal: 8 },
});

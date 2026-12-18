import { FlashList } from "@shopify/flash-list";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ComponentRef,
  type ReactNode,
} from "react";
import { useNetworkState } from "expo-network";
import {
  ActivityIndicator,
  Animated,
  Easing,
  RefreshControl,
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
  useWindowDimensions,
  View,
} from "react-native";
import { isOffline } from "@/src/infra/connectivity";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { categories, colors, font, type Category } from "./techBuilderTheme";
import { glyphs, type IconName } from "./techBuilderGlyphs";
import { useReducedMotion } from "./useReducedMotion";

type Destination = { id: string; title: string; icon: IconName; onPress: () => void };
type Navigation = {
  active: string;
  shortcuts: Destination[];
  destinations: Destination[];
  unread?: number;
  onHome: () => void;
  onNotifications: () => void;
  onSignOut: () => void;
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

type ScreenRefresh = {
  fetching: boolean;
  updatedAt?: number;
  failed?: boolean;
  onRefresh: () => Promise<unknown>;
};

function TopProgress({ label, progress }: { label?: string; progress?: number }) {
  const [visible, setVisible] = useState(false);
  const reduceMotion = useReducedMotion();
  const [position] = useState(() => new Animated.Value(0));
  const { width } = useWindowDimensions();
  const active = Boolean(label);

  useEffect(() => {
    if (!active) return;
    const timer = setTimeout(() => setVisible(true), 200);
    return () => {
      clearTimeout(timer);
      setVisible(false);
    };
  }, [active]);

  const indeterminate = progress === undefined;
  useEffect(() => {
    if (!visible || reduceMotion || !indeterminate) return;
    position.setValue(0);
    const animation = Animated.loop(
      Animated.timing(position, {
        toValue: 1,
        duration: 850,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }),
    );
    animation.start();
    return () => animation.stop();
  }, [indeterminate, position, reduceMotion, visible]);

  if (!active || !visible) return null;
  const percent =
    progress === undefined ? undefined : Math.round(Math.min(1, Math.max(0, progress)) * 100);
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLiveRegion="polite"
      accessibilityLabel={label}
      accessibilityValue={
        percent === undefined ? { text: "In progress" } : { min: 0, max: 100, now: percent }
      }
      style={styles.progressTrack}
    >
      <Animated.View
        style={[
          styles.progressFill,
          {
            width: percent === undefined ? "32%" : `${percent}%`,
            transform: [
              {
                translateX:
                  indeterminate && !reduceMotion ? Animated.multiply(position, width * 0.68) : 0,
              },
            ],
          },
        ]}
      />
    </View>
  );
}

export function Screen<Item extends { id: string }>({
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
  list,
  refresh,
  pending,
  progress,
  unsaved = false,
  hideRefreshButton = false,
  hideHeading = false,
  onSignOut,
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
  list?: { data: readonly Item[]; renderItem: (item: Item) => ReactNode; footer?: ReactNode };
  refresh?: ScreenRefresh;
  pending?: string;
  progress?: number;
  unsaved?: boolean;
  hideRefreshButton?: boolean;
  hideHeading?: boolean;
  onSignOut?: () => void;
}) {
  const insets = useSafeAreaInsets();
  const network = useNetworkState();
  const nav = useContext(WorkspaceNavigation);
  const [drawer, setDrawer] = useState(false);
  const drawerScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const [pulling, setPulling] = useState(false);
  const [refreshError, setRefreshError] = useState(false);
  const [discard, setDiscard] = useState<(() => void) | null>(null);
  const pullingLock = useRef(false);
  const offline = isOffline(network);

  function navigate(destination: () => void) {
    if (navigationDisabled || discard) return;
    if (unsaved) setDiscard(() => destination);
    else destination();
  }

  function refreshScreen(pull = false) {
    if (!refresh || offline || refresh.fetching || pullingLock.current) return;
    pullingLock.current = true;
    setRefreshError(false);
    if (pull) setPulling(true);
    void refresh
      .onRefresh()
      .catch(() => setRefreshError(true))
      .finally(() => {
        pullingLock.current = false;
        setPulling(false);
      });
  }
  const [confirmBusy, setConfirmBusy] = useState(false);
  const auth = appearance === "auth";
  const entry = appearance === "entry";
  const form = appearance === "form";
  const signOut = onSignOut ?? nav?.onSignOut;
  const back = onBack ?? (form || homeRole ? undefined : nav?.onHome);
  useEffect(() => {
    if (!drawer && !onBack && !discard) return;
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (discard) setDiscard(null);
      else if (drawer) setDrawer(false);
      else if (!navigationDisabled && onBack) {
        if (unsaved) setDiscard(() => onBack);
        else onBack();
      }
      return true;
    });
    return () => listener.remove();
  }, [discard, drawer, onBack, navigationDisabled, unsaved]);
  useEffect(() => {
    if (!drawer) return;
    const frame = requestAnimationFrame(() =>
      drawerScroll.current?.scrollTo({ y: 0, animated: false }),
    );
    return () => cancelAnimationFrame(frame);
  }, [drawer]);
  const heading = (
    <View style={[styles.titleBand, auth && styles.authTitle]}>
      {back && !auth && !entry ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          accessibilityState={{ disabled: navigationDisabled }}
          disabled={navigationDisabled}
          onPress={() => navigate(back)}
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
      {refresh && !hideRefreshButton ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            refresh.fetching ? "Refreshing page" : refresh.failed ? "Retry refresh" : "Refresh page"
          }
          accessibilityState={{ disabled: offline || refresh.fetching, busy: refresh.fetching }}
          disabled={offline || refresh.fetching}
          onPress={() => refreshScreen()}
          style={styles.refreshButton}
        >
          {refresh.fetching ? (
            <ActivityIndicator size="small" color={colors.primaryDark} />
          ) : (
            <Icon
              name={refresh.failed ? "arrow-clockwise" : "arrow-clockwise"}
              size={21}
              color={colors.primaryDark}
            />
          )}
        </Pressable>
      ) : null}
    </View>
  );

  const contentHidden = drawer || Boolean(discard);
  const refreshControl = refresh ? (
    <RefreshControl
      colors={[colors.primary]}
      refreshing={pulling}
      enabled={!offline && !refresh.fetching && !contentHidden}
      onRefresh={() => refreshScreen(true)}
    />
  ) : undefined;
  const scrollContent = (
    <>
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
            onPress={() => navigate(onBack)}
          />
        </View>
      ) : null}
      {!auth && !hideHeading ? heading : null}
      {refreshError && refresh?.failed !== false ? (
        <Copy error>Could not refresh. Try again.</Copy>
      ) : null}
      {auth ? (
        <View style={styles.authCard}>
          {heading}
          {children}
        </View>
      ) : (
        children
      )}
    </>
  );
  return (
    <SafeAreaView
      style={[styles.safe, nav && !form && styles.chromeSafe, entry && styles.entrySurface]}
    >
      <StatusBar barStyle="dark-content" />
      {nav ? (
        <View
          pointerEvents="none"
          style={[styles.headerInsetBackdrop, { top: -insets.top, height: insets.top + 56 }]}
        />
      ) : null}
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
              navigate(nav.onHome);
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
              navigate(nav.onNotifications);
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
      <View style={styles.progressSlot}>
        <TopProgress
          label={
            pending ??
            (!pulling && refresh?.fetching
              ? refresh.updatedAt
                ? "Refreshing records"
                : "Loading records"
              : undefined)
          }
          progress={progress}
        />
      </View>
      {offline ? (
        <View style={styles.offline}>
          <Icon name="warning-circle" color={colors.pending} />
          <Text style={styles.offlineText} accessibilityLiveRegion="polite">
            Offline. Reconnect to save or refresh records.
          </Text>
        </View>
      ) : null}
      <KeyboardAvoidingView
        pointerEvents={discard ? "none" : "auto"}
        behavior="padding"
        keyboardVerticalOffset={entry ? 72 : 0}
        style={[styles.body, entry && styles.entrySurface]}
      >
        {list ? (
          <View
            key={title}
            style={styles.listViewport}
            accessibilityElementsHidden={contentHidden}
            importantForAccessibility={contentHidden ? "no-hide-descendants" : "auto"}
          >
            <FlashList
              data={list.data}
              keyExtractor={(item) => item.id}
              keyboardShouldPersistTaps="handled"
              refreshControl={refreshControl}
              ListHeaderComponent={<View style={styles.content}>{scrollContent}</View>}
              ListFooterComponent={
                list.footer || (nav && !form) ? (
                  <View style={[styles.content, nav && !form && styles.navContent]}>
                    {list.footer}
                  </View>
                ) : undefined
              }
              renderItem={({ item }) => (
                <View style={styles.listItem}>{list.renderItem(item)}</View>
              )}
            />
          </View>
        ) : (
          <ScrollView
            key={title}
            keyboardShouldPersistTaps="handled"
            refreshControl={refreshControl}
            contentContainerStyle={[
              styles.content,
              auth && styles.authContent,
              entry && styles.entryContent,
              (auth || entry) && styles.preHomeContent,
              nav && !form && styles.navContent,
            ]}
            accessibilityElementsHidden={contentHidden}
            importantForAccessibility={contentHidden ? "no-hide-descendants" : "auto"}
          >
            {scrollContent}
          </ScrollView>
        )}
        {footer ? <View style={styles.footer}>{footer}</View> : null}
        {nav && !form ? (
          <View
            accessibilityRole="tablist"
            style={[styles.tabBar, { bottom: Math.max(insets.bottom, 8) + 8 }]}
            accessibilityElementsHidden={drawer}
            importantForAccessibility={drawer ? "no-hide-descendants" : "auto"}
          >
            {nav.shortcuts.map((destination, index) => {
              const selected = destination.id === nav.active;
              const selectedShape =
                nav.shortcuts.length === 1
                  ? styles.tabSelectedOnly
                  : index === 0
                    ? styles.tabSelectedStart
                    : index === nav.shortcuts.length - 1
                      ? styles.tabSelectedEnd
                      : styles.tabSelectedMiddle;
              return (
                <Pressable
                  key={destination.id}
                  accessibilityRole="tab"
                  accessibilityLabel={destination.title}
                  accessibilityState={{ selected }}
                  style={[styles.tab, selected && styles.tabSelected, selected && selectedShape]}
                  onPress={() => navigate(destination.onPress)}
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
            <View style={styles.drawerPanel}>
              <ScrollView
                ref={drawerScroll}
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
                        navigate(destination.onPress);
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
              {signOut ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Sign out"
                  onPress={() => {
                    setDrawer(false);
                    navigate(signOut);
                  }}
                  style={styles.signOutRow}
                >
                  <Icon name="sign-out" color={colors.danger} />
                  <Text style={styles.signOutText}>Sign out</Text>
                </Pressable>
              ) : null}
            </View>
          </View>
        ) : null}
      </KeyboardAvoidingView>
      {discard ? (
        <View style={styles.dialogLayer} accessibilityViewIsModal>
          <Pressable
            style={styles.dialogScrim}
            accessibilityRole="button"
            accessibilityLabel="Keep editing and close confirmation"
            onPress={() => setDiscard(null)}
          />
          <View style={styles.dialog} accessibilityRole="alert">
            <Text accessibilityRole="header" style={styles.dialogTitle}>
              Discard unsaved changes?
            </Text>
            <Text style={styles.dialogMessage}>Your edits will be lost.</Text>
            <View style={styles.dialogActions}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Keep editing"
                accessibilityState={{ disabled: confirmBusy }}
                disabled={confirmBusy}
                onPress={() => setDiscard(null)}
                style={({ pressed }) => [
                  styles.dialogAction,
                  styles.dialogKeep,
                  pressed && styles.pressed,
                  confirmBusy && styles.disabled,
                ]}
              >
                <Icon name="check-circle" size={19} color={colors.primaryDark} />
                <Text numberOfLines={1} style={styles.dialogKeepText}>
                  Keep
                </Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Discard changes"
                accessibilityState={{ disabled: confirmBusy }}
                disabled={confirmBusy}
                onPress={() => {
                  if (confirmBusy) return;
                  setConfirmBusy(true);
                  const action = discard;
                  setDiscard(null);
                  action();
                  requestAnimationFrame(() => setConfirmBusy(false));
                }}
                style={({ pressed }) => [
                  styles.dialogAction,
                  styles.dialogDiscard,
                  pressed && styles.pressed,
                  confirmBusy && styles.disabled,
                ]}
              >
                <Icon name="x" size={19} color={colors.surface} />
                <Text numberOfLines={1} style={styles.dialogDiscardText}>
                  Discard
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

export function Button({
  title,
  onPress,
  variant = "primary",
  disabled = false,
  busy = false,
  icon,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger" | "text";
  disabled?: boolean;
  busy?: boolean;
  icon?: IconName;
}) {
  const text = variant === "text";
  const light = text || variant === "secondary";
  const locked = disabled || busy;
  return (
    <Pressable
      accessibilityRole={text ? "link" : "button"}
      accessibilityState={{ disabled: locked, busy }}
      disabled={locked}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        variants[variant],
        pressed && styles.pressed,
        locked && styles.disabled,
      ]}
    >
      {busy ? (
        <ActivityIndicator
          accessible={false}
          size="small"
          color={light ? colors.primaryDark : colors.surface}
        />
      ) : icon ? (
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
  ref,
  ...props
}: TextInputProps & {
  label: string;
  error?: string;
  hint?: string;
  ref?: React.Ref<ComponentRef<typeof TextInput>>;
}) {
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <View style={[styles.inputFrame, focused && styles.inputFocus, error && styles.invalidInput]}>
        <TextInput
          ref={ref}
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

export function Copy({
  children,
  error = false,
  announce = false,
}: {
  children: ReactNode;
  error?: boolean;
  announce?: boolean;
}) {
  return (
    <Text
      accessibilityRole={error ? "alert" : undefined}
      accessibilityLiveRegion={error || announce ? "polite" : undefined}
      style={[styles.copy, error && styles.error]}
    >
      {children}
    </Text>
  );
}

export function Loading({
  label = "Loading",
  skeleton = false,
}: {
  label?: string;
  skeleton?: boolean;
}) {
  if (skeleton)
    return (
      <View
        accessible
        accessibilityLabel={label}
        accessibilityRole="progressbar"
        style={styles.skeleton}
      >
        <View style={styles.skeletonHeading} />
        <View style={styles.skeletonRow} />
        <View style={styles.skeletonRow} />
      </View>
    );
  return (
    <View style={styles.loading}>
      <ActivityIndicator accessibilityLabel={label} color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  listViewport: { flex: 1 },
  listItem: {
    width: "100%",
    maxWidth: 704,
    alignSelf: "center",
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  progressSlot: { height: 3 },
  progressTrack: { height: 3, backgroundColor: colors.primaryTint, overflow: "hidden" },
  progressFill: { height: 3, backgroundColor: colors.primary },
  skeleton: { paddingVertical: 12, gap: 10 },
  skeletonHeading: { height: 16, width: "48%", borderRadius: 5, backgroundColor: colors.border },
  skeletonRow: { height: 52, borderRadius: 8, backgroundColor: colors.page },
  safe: { flex: 1, backgroundColor: colors.page },
  headerInsetBackdrop: {
    position: "absolute",
    left: 0,
    right: 0,
    zIndex: 0,
    backgroundColor: colors.chrome,
  },
  chromeSafe: { backgroundColor: "transparent" },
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
  refreshButton: {
    minWidth: 48,
    minHeight: 48,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 24,
    backgroundColor: colors.primaryTint,
    marginLeft: 6,
  },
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
  navContent: { paddingBottom: 112 },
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
  authContent: { maxWidth: 440, flexGrow: 1, justifyContent: "center", paddingVertical: 20 },
  preHomeContent: { flexGrow: 1 },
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
    position: "absolute",
    left: 12,
    right: 12,
    minHeight: 58,
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.chromeBorder,
    borderRadius: 16,
    backgroundColor: colors.surface,
    marginTop: 4,
    elevation: 5,
    shadowColor: "#101828",
    shadowOpacity: 0.12,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    overflow: "hidden",
  },
  tab: {
    flex: 1,
    minHeight: 58,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 2,
    gap: 2,
  },
  tabSelected: { backgroundColor: colors.primaryTint },
  tabSelectedStart: { borderTopLeftRadius: 15, borderBottomLeftRadius: 15 },
  tabSelectedEnd: { borderTopRightRadius: 15, borderBottomRightRadius: 15 },
  tabSelectedMiddle: { borderRadius: 0 },
  tabSelectedOnly: { borderRadius: 15 },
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
    flex: 1,
    backgroundColor: colors.chrome,
  },
  drawerPanel: {
    width: "76%",
    maxWidth: 300,
    flexShrink: 0,
    backgroundColor: colors.chrome,
    borderRightWidth: 1,
    borderColor: colors.chromeBorder,
    paddingBottom: 8,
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
  signOutRow: {
    minHeight: 56,
    marginHorizontal: 10,
    marginTop: 6,
    borderTopWidth: 1,
    borderColor: colors.chromeBorder,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingHorizontal: 12,
  },
  signOutText: { fontFamily: font.semibold, fontSize: 15, lineHeight: 22, color: colors.danger },
  dialogLayer: {
    ...StyleSheet.absoluteFill,
    zIndex: 30,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  dialogScrim: { ...StyleSheet.absoluteFill, backgroundColor: "#10182888" },
  dialog: {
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
  dialogTitle: { fontFamily: font.bold, fontSize: 20, lineHeight: 28, color: colors.ink },
  dialogMessage: {
    fontFamily: font.regular,
    fontSize: 16,
    lineHeight: 24,
    color: colors.secondary,
    marginBottom: 4,
  },
  dialogActions: { flexDirection: "row", gap: 8 },
  dialogAction: {
    flex: 1,
    minWidth: 0,
    minHeight: 56,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  dialogKeep: { backgroundColor: colors.surface, borderColor: colors.border },
  dialogDiscard: { backgroundColor: colors.danger, borderColor: colors.danger },
  dialogKeepText: { fontFamily: font.semibold, fontSize: 15, lineHeight: 21, color: colors.primaryDark },
  dialogDiscardText: { fontFamily: font.semibold, fontSize: 15, lineHeight: 21, color: colors.surface },
});
const variants = StyleSheet.create({
  primary: { backgroundColor: colors.primary, borderColor: colors.primary },
  secondary: { backgroundColor: colors.surface, borderColor: colors.border },
  danger: { backgroundColor: colors.danger, borderColor: colors.danger },
  text: { borderWidth: 0, paddingHorizontal: 8 },
});

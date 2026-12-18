import type { ComponentProps, ReactNode } from "react";
import {
  ImageBackground,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { Icon, Screen } from "@/src/ui/primitives";
import { EmptyState, Panel, RecordRow } from "@/src/ui/techBuilderViews";
import { categories, colors, font, type Category } from "@/src/ui/techBuilderTheme";
import type { IconName } from "@/src/ui/techBuilderGlyphs";
import { roleLabels, type Role } from "../foundation/choices";
import { InlineBanner } from "../ads/InlineBanner";

export type HomeAction =
  | "money"
  | "requests"
  | "verification"
  | "expense"
  | "expense-request"
  | "progress"
  | "progress-entry"
  | "materials"
  | "damage"
  | "fleet"
  | "fuel"
  | "fuel-records"
  | "buy-diesel"
  | "issue-diesel"
  | "fuel-fill"
  | "morning-meter"
  | "evening-meter"
  | "admin"
  | "site"
  | "invite"
  | "reports"
  | "insights"
  | "calculators"
  | "complaint"
  | "notifications"
  | "profile"
  | "settings"
  | "help";

export type HomeData = {
  companyName: string;
  siteName: string | null;
  role: Role;
  unread?: number;
  openComplaints?: number;
  siteCount?: number | null;
  businessDate?: string;
  khataEnabled?: boolean;
  metrics?: {
    progressToday?: number;
    activeMembers?: number;
    activeVehicles?: number;
    openDamage?: number;
    pendingExpenses?: number;
    pendingVerification?: number;
    dieselToAcknowledge?: number;
    reviewedToday?: number;
  };
  siteProgress?: { id: string; name: string; progressRecorded: boolean }[] | null;
  vehicle?: {
    id: string;
    registration: string;
    name: string | null;
    tracking: string;
    morningRecorded: boolean;
    eveningRecorded: boolean;
    loads: number | null;
  } | null;
  member?: { name: string; phone: string } | null;
};

const roleColors: Record<Role, Category> = {
  owner: "sites",
  site_manager: "fleet",
  accountant: "progress",
  supervisor: "fuel",
  driver: "people",
  worker: "khata",
};

type Tile = { id: HomeAction; label: string; category: Category; icon?: IconName; count?: number };
function tile(
  id: HomeAction,
  label: string,
  category: Category,
  icon?: IconName,
  count?: number,
): Tile {
  return { id, label, category, icon, count };
}
function dayLabel(date?: string) {
  if (!date) return undefined;
  const [year, month, day] = date.split("-");
  return `${day}/${month}/${year}`;
}

export function WorkspaceHome({
  home,
  userName,
  companyUsername,
  onSignOut,
  onAction,
  feedback,
  refresh,
}: {
  home: HomeData;
  userName: string;
  companyUsername: string;
  onSignOut: () => void;
  onAction: (id: HomeAction) => void;
  feedback?: ReactNode;
  refresh?: ComponentProps<typeof Screen>["refresh"];
}) {
  const { fontScale, width } = useWindowDimensions();
  const twoColumns = width >= 360 && fontScale <= 1.25;
  const role = home.role;
  const owner = role === "owner";
  const manager = role === "site_manager";
  const supervisor = role === "supervisor";
  const accountant = role === "accountant";
  const driver = role === "driver";
  const worker = role === "worker";
  const operational = owner || manager || supervisor;
  const metrics = home.metrics ?? {};
  const canUseKhata = home.khataEnabled !== false;
  const name = home.member?.name ?? userName;

  const queues = [
    ...(owner || accountant
      ? [
          tile("requests", "Expense approvals", "money", "clock", metrics.pendingExpenses),
          tile(
            "verification",
            "Verify transactions",
            "khata",
            "check-circle",
            metrics.pendingVerification,
          ),
        ]
      : []),
    ...(driver
      ? [
          tile(
            "fuel-records",
            "Diesel to acknowledge",
            "fuel",
            "gas-pump",
            metrics.dieselToAcknowledge,
          ),
        ]
      : []),
    tile("notifications", "Notifications", "sites", "bell", home.unread),
  ];
  const forms = [
    ...(operational
      ? [
          tile("progress-entry", "Record progress", "progress", "plus"),
          tile("materials", "Material entry", "materials"),
        ]
      : []),
    ...(owner || manager || (supervisor && canUseKhata)
      ? [tile("expense", "Add expense", "money", "receipt")]
      : []),
    ...((driver || worker || supervisor) && canUseKhata
      ? [tile("expense-request", "Request an expense", "money", "receipt")]
      : []),
    ...(operational
      ? [
          tile("buy-diesel", "Buy diesel stock", "fuel", "plus"),
          tile("issue-diesel", "Issue diesel", "fuel", "truck"),
        ]
      : []),
    ...(owner || manager || driver ? [tile("fuel-fill", "Record fuel fill", "fuel")] : []),
    ...(manager || driver
      ? [
          tile("morning-meter", "Morning meter", "fleet", "clipboard-text"),
          tile("evening-meter", "Evening meter", "fleet", "check-circle"),
        ]
      : []),
  ];
  const create = [
    ...(owner ? [tile("invite", "Invite staff", "people", "envelope")] : []),
    ...(owner || manager ? [tile("admin", "Company admin", "people")] : []),
    tile("complaint", "Complaints", "complaints", undefined, home.openComplaints),
  ];
  const history = [
    ...(operational ? [tile("progress", "Site progress", "progress")] : []),
    ...(operational || driver ? [tile("damage", "Damage reports", "complaints")] : []),
    ...(!worker ? [tile("fleet", "Fleet", "fleet"), tile("fuel", "Diesel and fuel", "fuel")] : []),
    tile("money", "Khata", "khata"),
    ...(owner || manager || accountant ? [tile("reports", "Excel reports", "reports")] : []),
    ...(owner || manager ? [tile("insights", "Insights", "reports", "chart-bar")] : []),
    tile("calculators", "Calculators", "reports", "gear"),
    tile("profile", "Profile", "people", "identification-card"),
    tile("settings", "Settings", "sites", "gear"),
  ];
  return (
    <Screen
      title={home.companyName}
      eyebrow={home.siteName ?? undefined}
      homeRole={{ label: roleLabels[role], category: roleColors[role] }}
      refresh={refresh}
    >
      {feedback}
      <ImageBackground
        source={require("../../../assets/brand/home-gradient.png")}
        resizeMode="stretch"
        style={styles.hero}
        imageStyle={styles.heroImage}
      >
        <View style={styles.heroIdentity}>
          <Text style={styles.greeting}>Hello, {name}</Text>
          <Text style={styles.companyHandle}>@{companyUsername}</Text>
        </View>
        <View style={styles.heroActions}>
          {dayLabel(home.businessDate) ? (
            <Text style={styles.heroDate}>{dayLabel(home.businessDate)}</Text>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            onPress={onSignOut}
            style={({ pressed }) => [styles.signOut, pressed && styles.heroPressed]}
          >
            <Icon name="sign-out" color={colors.surface} size={19} />
          </Pressable>
        </View>
      </ImageBackground>

      {owner && home.siteCount === 0 ? (
        <Panel title="Set up your company" category="sites">
          <Text style={styles.setupCopy}>
            Start by adding your first site. Then add vehicles and invite your team.
          </Text>
          <RecordRow
            title="Add your first site"
            subtitle="Create the first place where your team works"
            category="sites"
            icon="plus"
            onPress={() => onAction("site")}
          />
          <RecordRow
            title="Invite your team"
            subtitle="You can do this after adding a site"
            category="people"
            icon="envelope"
            onPress={() => onAction("invite")}
          />
        </Panel>
      ) : null}
      {owner && (home.siteCount ?? 0) > 0 && (metrics.activeVehicles ?? 0) === 0 ? (
        <Panel title="Continue setup" category="fleet">
          <Text style={styles.setupCopy}>
            Your first site is ready. Add vehicles so you can track fleet activity, then invite your
            team.
          </Text>
          <RecordRow
            title="Add vehicles"
            subtitle="Set up your company fleet"
            category="fleet"
            icon="plus"
            onPress={() => onAction("fleet")}
          />
          <RecordRow
            title="Invite your team"
            subtitle="Give staff access to the right site"
            category="people"
            icon="envelope"
            onPress={() => onAction("invite")}
          />
        </Panel>
      ) : null}

      {owner || manager ? (
        <>
          <DashboardTiles
            twoColumns={twoColumns}
            items={[
              { label: "Active staff", value: metrics.activeMembers, category: "people" },
              { label: "Active vehicles", value: metrics.activeVehicles, category: "fleet" },
              { label: "Open damage reports", value: metrics.openDamage, category: "complaints" },
              owner
                ? { label: "Pending approvals", value: metrics.pendingExpenses, category: "money" }
                : {
                    label: "Progress entries today",
                    value: metrics.progressToday,
                    category: "progress",
                  },
            ]}
          />
          {home.siteProgress?.length ? (
            <Panel title="Today’s site updates">
              {home.siteProgress.map((site) => (
                <RecordRow
                  key={site.id}
                  title={site.name}
                  category="progress"
                  subtitle={site.progressRecorded ? "Progress recorded" : "Progress due"}
                  status={site.progressRecorded ? "Recorded" : "Pending"}
                />
              ))}
            </Panel>
          ) : null}
        </>
      ) : null}

      <InlineBanner placement="home" />

      {accountant ? (
        <DashboardTiles
          twoColumns={twoColumns}
          items={[
            {
              label: "Pending expense approvals",
              value: metrics.pendingExpenses,
              category: "money",
            },
            { label: "Entries to verify", value: metrics.pendingVerification, category: "khata" },
            { label: "Verified today", value: metrics.reviewedToday, category: "progress" },
          ]}
        />
      ) : null}

      {supervisor ? (
        <Panel title="Today’s progress" category="progress">
          <RecordRow
            title={metrics.progressToday ? "Progress recorded" : "Progress due"}
            subtitle={home.siteName ?? undefined}
            category="progress"
            status={metrics.progressToday ? "Recorded" : "Pending"}
            onPress={() => onAction("progress")}
          />
        </Panel>
      ) : null}

      {driver ? (
        <Panel title="My vehicle" category="fleet">
          {home.vehicle ? (
            <>
              <RecordRow
                title={home.vehicle.registration}
                subtitle={[home.vehicle.name, home.vehicle.tracking].filter(Boolean).join(" · ")}
                category="fleet"
                onPress={() => onAction("fleet")}
              />
              <View style={styles.readings}>
                <Reading label="Morning" done={home.vehicle.morningRecorded} />
                <Reading label="Evening" done={home.vehicle.eveningRecorded} />
                {home.vehicle.loads != null ? (
                  <Text style={styles.reading}>{home.vehicle.loads} loads</Text>
                ) : null}
              </View>
            </>
          ) : (
            <EmptyState
              category="fleet"
              title="No vehicle assigned"
              detail="Ask your Site Manager to assign a vehicle."
            />
          )}
        </Panel>
      ) : null}

      {worker ? (
        <Panel title="My profile" category="people">
          <RecordRow
            title={name}
            subtitle={home.member?.phone ?? home.siteName ?? undefined}
            category="people"
            icon="identification-card"
            onPress={() => onAction("profile")}
          />
        </Panel>
      ) : null}
      {(worker || supervisor || driver) && metrics.pendingExpenses != null ? (
        <Panel title="My expense requests" category="money">
          <RecordRow
            title={
              metrics.pendingExpenses ? `${metrics.pendingExpenses} pending` : "No pending requests"
            }
            category="money"
            icon="clock"
            onPress={() => onAction("requests")}
          />
        </Panel>
      ) : null}

      <ActionGroup
        title="Waiting on you"
        category="money"
        items={queues}
        onAction={onAction}
        twoColumns={twoColumns}
      />
      <ActionGroup
        title="Fill something in"
        category="progress"
        items={forms}
        onAction={onAction}
        twoColumns={twoColumns}
      />
      <ActionGroup
        title="Create new"
        category="people"
        items={create}
        onAction={onAction}
        twoColumns={twoColumns}
      />
      <ActionGroup
        title="History & insights"
        category="reports"
        items={history}
        onAction={onAction}
        twoColumns={twoColumns}
      />
      <Pressable accessibilityRole="button" onPress={() => onAction("help")} style={styles.helpRow}>
        <Icon name="lock-simple" color={colors.primaryDark} size={18} />
        <Text style={styles.help}>Help and privacy</Text>
      </Pressable>
    </Screen>
  );
}

function Reading({ label, done }: { label: string; done: boolean }) {
  return (
    <View style={styles.readingPill}>
      <Icon
        name={done ? "check-circle" : "clock"}
        color={done ? colors.success : colors.pending}
        size={16}
      />
      <Text style={styles.reading}>
        {label} {done ? "recorded" : "due"}
      </Text>
    </View>
  );
}

function DashboardTiles({
  items,
  twoColumns,
}: {
  items: { label: string; value?: number; category: Category }[];
  twoColumns: boolean;
}) {
  return (
    <View style={styles.grid}>
      {items
        .filter((item) => item.value != null)
        .map((item) => (
          <View key={item.label} style={[styles.stat, twoColumns && styles.half]}>
            <Icon name={categories[item.category].icon} color={categories[item.category].ink} />
            <Text style={styles.statValue}>{item.value}</Text>
            <Text style={styles.statLabel}>{item.label}</Text>
          </View>
        ))}
    </View>
  );
}

function ActionGroup({
  title,
  category,
  items,
  twoColumns,
  onAction,
}: {
  title: string;
  category: Category;
  items: Tile[];
  twoColumns: boolean;
  onAction: (id: HomeAction) => void;
}) {
  if (!items.length) return null;
  const tint = categories[category];
  return (
    <View
      style={[
        styles.group,
        { backgroundColor: tint.background, borderColor: tint.border, borderLeftColor: tint.ink },
      ]}
    >
      <Text accessibilityRole="header" style={[styles.groupHeading, { color: tint.ink }]}>
        {title}
      </Text>
      <View style={styles.grid}>
        {items.map((item) => {
          const accent = categories[item.category];
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={item.count ? item.label + ", " + item.count : item.label}
              onPress={() => onAction(item.id)}
              style={({ pressed }) => [
                styles.action,
                twoColumns && styles.half,
                pressed && styles.pressed,
              ]}
            >
              <View
                style={[
                  styles.iconTile,
                  { backgroundColor: accent.background, borderColor: accent.border },
                ]}
              >
                <Icon name={item.icon ?? accent.icon} color={accent.ink} size={18} />
              </View>
              <Text style={styles.actionLabel}>{item.label}</Text>
              {!!item.count && (
                <Text style={styles.count}>{item.count > 99 ? "99+" : item.count}</Text>
              )}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 70,
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    backgroundColor: colors.primaryDark,
    borderRadius: 8,
    overflow: "hidden",
  },
  heroImage: { borderRadius: 8 },
  heroIdentity: { flex: 1, gap: 1 },
  greeting: { fontFamily: font.semibold, fontSize: 16, lineHeight: 23, color: colors.surface },
  companyHandle: {
    fontFamily: font.medium,
    fontSize: 12,
    lineHeight: 18,
    color: colors.surface,
    opacity: 0.82,
  },
  heroActions: { flexDirection: "row", alignItems: "center", gap: 6 },
  heroDate: {
    fontFamily: font.medium,
    fontSize: 13,
    lineHeight: 20,
    color: colors.surface,
    fontVariant: ["tabular-nums"],
  },
  signOut: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.45)",
  },
  heroPressed: { opacity: 0.72 },
  setupCopy: { fontFamily: font.regular, fontSize: 14, lineHeight: 21, color: colors.secondary },
  grid: { flexDirection: "row", flexWrap: "wrap", columnGap: "2%", rowGap: 8 },
  half: { width: "49%" },
  stat: {
    width: "100%",
    padding: 12,
    gap: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    minHeight: 90,
  },
  statValue: {
    fontFamily: font.bold,
    fontSize: 25,
    lineHeight: 30,
    color: colors.ink,
    fontVariant: ["tabular-nums"],
  },
  statLabel: { fontFamily: font.medium, fontSize: 13, lineHeight: 18, color: colors.secondary },
  group: { borderWidth: 1, borderLeftWidth: 3, borderRadius: 12, padding: 10, gap: 9 },
  groupHeading: { fontFamily: font.semibold, fontSize: 15, lineHeight: 21 },
  action: {
    width: "100%",
    minHeight: 56,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    backgroundColor: colors.surface,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 8,
    gap: 6,
  },
  pressed: { backgroundColor: colors.primaryTint },
  iconTile: {
    width: 31,
    height: 31,
    borderRadius: 7,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontFamily: font.semibold,
    fontSize: 13,
    lineHeight: 19,
    color: colors.ink,
    flex: 1,
  },
  count: {
    fontFamily: font.semibold,
    color: colors.pending,
    backgroundColor: colors.pendingTint,
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 9,
    overflow: "hidden",
    fontSize: 11,
  },
  readings: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  readingPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.sunken,
    borderRadius: 14,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  reading: { fontFamily: font.medium, color: colors.secondary, fontSize: 13, lineHeight: 19 },
  help: { fontFamily: font.semibold, color: colors.primaryDark },
  helpRow: { minHeight: 56, flexDirection: "row", alignItems: "center", gap: 8 },
});

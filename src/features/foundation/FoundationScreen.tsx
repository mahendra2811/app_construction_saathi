import { queryRefresh } from "@/src/ui/queryRefresh";
import type { Session } from "@supabase/supabase-js";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import * as Crypto from "expo-crypto";
import * as Clipboard from "expo-clipboard";
import Constants from "expo-constants";
import * as Linking from "expo-linking";
import * as SecureStore from "expo-secure-store";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Share, StyleSheet, View } from "react-native";
import { applicationLink, isUuid, linkPath } from "@/src/infra/appLinks";
import { migrateLegacyDraftsForAccount } from "@/src/infra/drafts";
import { Activity } from "../notifications/Activity";
import { Reports } from "../reports/Reports";
import { Calculators } from "../calculators/Calculators";
import { Insights } from "../insights/Insights";
import { DeleteAccount, Support } from "../support/Support";
import { useAds } from "../ads/AdsProvider";
import { CompanyAdmin } from "../company-admin/CompanyAdmin";
import { StaffIdentityFields } from "../company-admin/StaffIdentityFields";
import { PendingInvitationList, usePendingCompanyInvites } from "./PendingInvitations";
import { InviteHelp } from "./InviteHelp";
import { WorkspaceChooser } from "./WorkspaceChooser";
import { FieldWork, type FieldKind } from "../field/FieldWork";
import { Fleet } from "../fleet/Fleet";
import { Money } from "../money/Money";
import { db, queryRpc, supabase } from "@/src/infra/supabase";
import { Button, Copy, Field, Loading, Screen, WorkspaceNavigation } from "@/src/ui/primitives";
import { colors } from "@/src/ui/techBuilderTheme";
import { useLeaveGuard } from "@/src/ui/UnsavedChanges";
import { EmptyState, Panel, RecordRow, SectionLink } from "@/src/ui/techBuilderViews";
import type { IconName } from "@/src/ui/techBuilderGlyphs";
import { Profile } from "./Profile";
import { WorkspaceHome, type HomeAction, type HomeData } from "../home/WorkspaceHome";
import { Onboarding } from "../home/Onboarding";
import { roleLabels, type Role, type Workspace } from "./choices";
import { Choices, SiteField } from "@/src/ui/workflowFields";

type Mode =
  | "welcome"
  | "signup"
  | "login"
  | "code-login"
  | "forgot"
  | "reset"
  | "check"
  | "choose"
  | "company-create"
  | "site"
  | "invite"
  | "settings"
  | "profile"
  | "admin"
  | "fleet"
  | "fuel"
  | "money"
  | "reports"
  | "calculators"
  | "insights"
  | "help"
  | "delete-account"
  | "notifications"
  | FieldKind;
type Destination = { id: Mode; title: string; icon: IconName; roles?: Role[] };
const destinationList: Destination[] = [
  { id: "welcome", title: "Home", icon: "house" },
  {
    id: "progress",
    title: "Progress",
    icon: "clipboard-text",
    roles: ["owner", "site_manager", "supervisor"],
  },
  {
    id: "materials",
    title: "Materials",
    icon: "package",
    roles: ["owner", "site_manager", "supervisor"],
  },
  {
    id: "fleet",
    title: "Fleet",
    icon: "truck",
    roles: ["owner", "site_manager", "accountant", "supervisor", "driver"],
  },
  {
    id: "fuel",
    title: "Fuel",
    icon: "gas-pump",
    roles: ["owner", "site_manager", "accountant", "supervisor", "driver"],
  },
  { id: "money", title: "Khata", icon: "notebook" },
  { id: "calculators", title: "Calculators", icon: "gear" },
  { id: "insights", title: "Insights", icon: "chart-bar", roles: ["owner", "site_manager"] },
  {
    id: "damage",
    title: "Damage reports",
    icon: "warning-circle",
    roles: ["owner", "site_manager", "supervisor", "driver"],
  },
  { id: "complaint", title: "Complaints", icon: "list-dashes" },
  {
    id: "reports",
    title: "Reports",
    icon: "chart-bar",
    roles: ["owner", "site_manager", "accountant"],
  },
  { id: "settings", title: "Settings", icon: "gear" },
];
const shortcutsByRole: Record<Role, Mode[]> = {
  owner: ["welcome", "money", "fleet", "insights"],
  site_manager: ["welcome", "progress", "money", "fleet"],
  supervisor: ["welcome", "progress", "fuel", "money"],
  accountant: ["welcome", "money", "fleet", "reports"],
  driver: ["welcome", "fleet", "fuel", "money"],
  worker: ["welcome", "money", "complaint", "notifications"],
};
type CodeFlow = "signup" | "recovery" | "email";
type CodeSource = "signup" | "login" | "forgot" | "code-login";
const validEmail = (value: string) =>
  value.trim().length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
const validCompanyUsername = (value: string) => /^[a-z0-9][a-z0-9-]{1,30}[a-z0-9]$/.test(value);
function suggestCompanyUsername(value: string) {
  const suggestion = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32)
    .replace(/-+$/g, "");
  return suggestion.length >= 3 ? suggestion : "my-company";
}
type Site = { id: string; name: string };
type OutgoingInvite = {
  id: string;
  email: string;
  role: Role;
  site_id: string | null;
  site_name: string | null;
  expires_at: string;
  expired: boolean;
  delivery_status: "unknown" | "not_sent" | "sent" | "failed";
  delivery_attempted_at: string | null;
  person_id: string | null;
};
type ActivityLink = { grant: string; notice: string };
const inviteRoles: Role[] = ["site_manager", "accountant", "supervisor", "driver", "worker"];
const playStoreLink =
  (Constants.expoConfig?.extra?.playStoreLink as string | undefined) ??
  "https://play.google.com/store/apps/details?id=com.pooniya.constructionsaathi";
const homeRoutes: Record<HomeAction, Mode> = {
  money: "money",
  requests: "money",
  verification: "money",
  expense: "money",
  "expense-request": "money",
  progress: "progress",
  "progress-entry": "progress",
  materials: "materials",
  damage: "damage",
  fleet: "fleet",
  fuel: "fuel",
  "fuel-records": "fuel",
  "buy-diesel": "fuel",
  "issue-diesel": "fuel",
  "fuel-fill": "fuel",
  "morning-meter": "fleet",
  "evening-meter": "fleet",
  admin: "admin",
  site: "site",
  invite: "invite",
  reports: "reports",
  calculators: "calculators",
  insights: "insights",
  complaint: "complaint",
  notifications: "notifications",
  profile: "profile",
  settings: "settings",
  help: "help",
};
const tourKey = "construction-saathi.first-run";

const authStyles = StyleSheet.create({
  forgot: { alignSelf: "flex-end", marginRight: -8, marginTop: 2, marginBottom: -4 },
  alternate: {
    gap: 4,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    backgroundColor: colors.page,
  },
  codeLinks: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingTop: 4,
  },
  accountSwitch: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center",
  },
  choiceGroup: { gap: 8 },
});

function isTransportFailure(error: Error) {
  return "transportFailure" in error && error.transportFailure === true;
}

export function FoundationScreen() {
  const { confirmLeave } = useLeaveGuard();
  const ads = useAds();
  const cache = useQueryClient();
  const seenUrl = useRef<string | null>(null);
  const operation = useRef<{ name: string; username: string; id: string }>(null);
  const submitting = useRef(false);
  const [staffBaseline, setStaffBaseline] = useState("");
  const [session, setSession] = useState<Session | null>();
  const [sessionSlow, setSessionSlow] = useState(false);
  const [mode, setMode] = useState<Mode>("welcome");
  const [homeShortcut, setHomeShortcut] = useState<HomeAction>();
  const [inviteFromAdmin, setInviteFromAdmin] = useState(false);
  const [active, setActive] = useState<string>();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [companyUsername, setCompanyUsername] = useState("");
  const [companyUsernameEdited, setCompanyUsernameEdited] = useState(false);
  const [code, setCode] = useState("");
  const [{ flow: codeFlow, from: codeSource }, setChallenge] = useState<{
    flow: CodeFlow;
    from: CodeSource;
  }>({ flow: "signup", from: "signup" });
  const [publicHelp, setPublicHelp] = useState(false);
  const [staffEmail, setStaffEmail] = useState("");
  const [staffName, setStaffName] = useState("");
  const [staffPhone, setStaffPhone] = useState("");
  const [staffSkill, setStaffSkill] = useState("");
  const [staffRole, setStaffRole] = useState<Role>("worker");
  const [staffSite, setStaffSite] = useState<string>();
  const [staffWorkSite, setStaffWorkSite] = useState<string>();
  const [staffPersonId, setStaffPersonId] = useState<string>();
  const [staffOperation, setStaffOperation] = useState(Crypto.randomUUID());
  const [newTemporaryPassword, setNewTemporaryPassword] = useState("");
  const [confirmTemporaryPassword, setConfirmTemporaryPassword] = useState("");
  const [confirmRevokeInvite, setConfirmRevokeInvite] = useState<string>();
  const [invite, setInvite] = useState<string>();
  const [activityLink, setActivityLink] = useState<ActivityLink>();
  const [deletionReceipt, setDeletionReceipt] = useState<string>();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [pendingInviteActionId, setPendingInviteActionId] = useState<string>();
  const [shareInvitationText, setShareInvitationText] = useState<string>();
  const [formChecked, setFormChecked] = useState(false);
  const [forceChoice, setForceChoice] = useState(false);

  function run(action: () => Promise<void>) {
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError("");
    setMessage("");
    void action()
      .catch((reason: unknown) =>
        setError(reason instanceof Error ? reason.message : String(reason)),
      )
      .finally(() => {
        submitting.current = false;
        setBusy(false);
      });
  }

  useEffect(() => {
    if (!supabase || session !== undefined) return;
    const timer = setTimeout(() => setSessionSlow(true), 8_000);
    return () => clearTimeout(timer);
  }, [session]);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, current) => setSession(current));
    return () => data.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    function handleLink(url: string | null) {
      if (!url || seenUrl.current === url) return;
      const route = linkPath(url);
      const values = Linking.parse(url).queryParams ?? {};
      if (route === "activity" && isUuid(values.grant) && isUuid(values.notice)) {
        confirmLeave(() => {
          seenUrl.current = url;
          setInvite(undefined);
          setActivityLink({ grant: values.grant as string, notice: values.notice as string });
        });
      }
      if (
        route === "join" &&
        typeof values.token === "string" &&
        /^[0-9a-f]{64}$/.test(values.token)
      ) {
        confirmLeave(() => {
          seenUrl.current = url;
          setInvite(values.token as string);
          setActivityLink(undefined);
          setActive(undefined);
        });
      }
    }
    const subscription = Linking.addEventListener("url", ({ url }) => handleLink(url));
    void Linking.getInitialURL().then(handleLink);
    return () => subscription.remove();
  }, [confirmLeave]);

  const user = session?.user.id;
  const mustChangeTemporaryPassword = session?.user.app_metadata.force_password_change === true;
  const pendingInvites = usePendingCompanyInvites(user, !mustChangeTemporaryPassword);
  const storedWorkspace = useQuery({
    queryKey: ["stored-workspace", user],
    enabled: Boolean(user) && !mustChangeTemporaryPassword,
    queryFn: () => SecureStore.getItemAsync(`workspace.${user}`),
    staleTime: Infinity,
  });

  const workspaces = useQuery({
    queryKey: ["workspaces", user],
    enabled: Boolean(user) && !mustChangeTemporaryPassword && mode !== "reset",
    queryFn: async ({ signal }) => {
      const result = await db().rpc("workspaces").abortSignal(signal);
      if (result.error)
        throw Object.assign(new Error(result.error.message), {
          transportFailure: result.status === 0 && !result.error.code,
        });
      return result.data as Workspace[];
    },
  });
  const removedAccess = useQuery({
    queryKey: ["access-history", user],
    enabled: Boolean(
      user &&
      workspaces.isSuccess &&
      workspaces.data?.length === 0 &&
      pendingInvites.isSuccess &&
      pendingInvites.data.length === 0,
    ),
    queryFn: ({ signal }) => queryRpc<boolean>("my_access_was_removed", {}, signal),
  });
  useEffect(() => {
    if (!user || !workspaces.data) return;
    let active = true;
    void migrateLegacyDraftsForAccount(
      user,
      workspaces.data.map((workspace) => workspace.grant_id),
    ).catch((reason: unknown) => {
      if (active)
        setError(
          reason instanceof Error ? reason.message : "Could not migrate saved drafts to Supabase.",
        );
    });
    return () => {
      active = false;
    };
  }, [user, workspaces.data]);
  const options = workspaces.data ?? [];
  const restored =
    options.length === 1
      ? options[0]?.grant_id
      : !forceChoice && typeof storedWorkspace.data === "string"
        ? storedWorkspace.data
        : undefined;
  const chosen = options.find((item) => item.grant_id === (active ?? restored));
  const selection = chosen?.grant_id;
  const tour = useQuery({
    queryKey: [tourKey],
    enabled: Boolean(chosen && mode === "welcome" && !invite && !activityLink),
    staleTime: Infinity,
    queryFn: () => SecureStore.getItemAsync(tourKey),
  });
  const home = useQuery({
    queryKey: ["home", user, selection],
    enabled: Boolean(chosen) && mode !== "choose" && !invite,
    queryFn: async ({ signal }) => {
      const result = await db().rpc("workspace_home", { p_grant: selection }).abortSignal(signal);
      if (result.error)
        throw Object.assign(new Error(result.error.message), {
          transportFailure: result.status === 0 && !result.error.code,
        });
      return result.data as HomeData;
    },
  });
  const pendingDeletion = useQuery({
    queryKey: ["pending-account-deletion", user],
    enabled: Boolean(user && workspaces.data?.length === 0),
    queryFn: ({ signal }) => queryRpc<string | null>("my_account_deletion", {}, signal),
  });
  const invitation = useQuery({
    queryKey: ["invitation", user, invite],
    enabled: Boolean(user && invite),
    retry: false,
    queryFn: async ({ signal }) => {
      const result = await db().rpc("review_invite", { p_token: invite }).abortSignal(signal);
      if (result.error) throw new Error(result.error.message);
      return result.data as { companyName: string; siteName: string | null; role: Role };
    },
  });
  const sites = useQuery({
    queryKey: ["invite-sites", user, selection],
    enabled: Boolean(chosen?.role === "owner" && mode === "invite"),
    queryFn: async ({ signal }) => {
      const result = await db().rpc("invite_sites", { p_grant: selection }).abortSignal(signal);
      if (result.error) throw new Error(result.error.message);
      return result.data as Site[];
    },
  });
  const outgoingInvites = useQuery({
    queryKey: ["outgoing-company-invites", user, selection],
    enabled: Boolean(chosen?.role === "owner" && mode === "invite"),
    queryFn: async ({ signal }) => {
      const request = db().rpc("company_outgoing_invites", { p_grant: selection });
      const { data, error } = await (signal ? request.abortSignal(signal) : request);
      if (error)
        throw Object.assign(new Error(error.message), {
          code: error.code,
          details: error.details,
        });
      return data as OutgoingInvite[];
    },
  });

  function changeMode(nextMode: Mode, shortcut?: HomeAction) {
    if (nextMode === "notifications" && user) void pendingInvites.refetch();
    setHomeShortcut(shortcut);
    setFormChecked(false);
    setError("");
    setMessage("");
    setPassword("");
    setCode("");
    setMode(nextMode);
  }

  function navigateHomeAction(action: HomeAction) {
    if (action === "site") setName("");
    if (action === "invite") {
      setInviteFromAdmin(false);
      setStaffEmail("");
      setStaffRole("worker");
      setStaffSite(undefined);
      setStaffWorkSite(undefined);
      setStaffName("");
      setStaffPhone("");
      setStaffSkill("");
      setStaffPersonId(undefined);
      setStaffOperation(Crypto.randomUUID());
      setStaffBaseline(JSON.stringify(["", "", "", "", "worker", undefined, undefined]));
    }
    changeMode(homeRoutes[action], action);
  }

  function finishOnboarding() {
    cache.setQueryData([tourKey], "seen");
    void SecureStore.setItemAsync(tourKey, "seen").catch(() => undefined);
  }

  async function sendCode(flow: CodeFlow, from: CodeSource) {
    const address = email.trim();
    const auth = db().auth;
    const result =
      flow === "signup"
        ? await auth.resend({ type: "signup", email: address })
        : flow === "recovery"
          ? await auth.resetPasswordForEmail(address)
          : await auth.signInWithOtp({ email: address, options: { shouldCreateUser: false } });
    const reason = result.error;
    if (
      reason &&
      !["otp_disabled", "user_not_found", "invalid_credentials"].includes(reason.code ?? "")
    ) {
      throw new Error(reason.message);
    }
    setChallenge({ flow, from });
    changeMode("check");
    setMessage("If this address can receive a code, it will arrive shortly.");
  }

  async function openWorkspace(grant: string) {
    const result = await db().rpc("workspace_home", { p_grant: grant });
    if (result.error) throw new Error(result.error.message);
    await cache.cancelQueries({ queryKey: ["home", user] });
    cache.removeQueries({ queryKey: ["home", user] });
    cache.setQueryData(["home", user, grant], result.data);
    if (user) await SecureStore.setItemAsync(`workspace.${user}`, grant);
    cache.setQueryData(["stored-workspace", user], grant);
    setActive(grant);
    setInvite(undefined);
    setMode("welcome");
    await workspaces.refetch();
  }

  async function acceptCompanyInvite(inviteId: string) {
    const result = await db().rpc("accept_company_invite", { p_invite: inviteId });
    if (result.error) throw new Error(result.error.message);
    await pendingInvites.refetch();
    const refreshed = await workspaces.refetch();
    if (refreshed.error) throw new Error(refreshed.error.message);
    if ((refreshed.data?.length ?? 0) > 1) {
      setActive(undefined);
      setForceChoice(true);
      setMode("choose");
      return;
    }
    await openWorkspace(result.data as string);
  }

  async function logOut() {
    const result = await db().auth.signOut({ scope: "local" });
    if (result.error) throw new Error(result.error.message);
    await cache.cancelQueries();
    cache.clear();
    if (user) {
      await SecureStore.deleteItemAsync(`workspace.${user}`);
    }
    setActive(undefined);
    setForceChoice(false);
    setActivityLink(undefined);
    changeMode("welcome");
  }

  const feedback = (
    <>
      {error ? <Copy error>{error}</Copy> : null}
      {message ? <Copy>{message}</Copy> : null}
      {busy ? <Loading /> : null}
    </>
  );
  const emailIssue = validEmail(email) ? undefined : "Enter a valid email address.";
  const newPassword = mode === "signup" || mode === "reset";
  const passwordIssue =
    password.length >= (newPassword ? 8 : 1)
      ? undefined
      : newPassword
        ? "Enter at least eight characters."
        : "Enter your password.";
  const businessNameIssue =
    name.trim().length >= 2 && name.trim().length <= 100
      ? undefined
      : "Enter a name with 2 to 100 characters.";
  const companyUsernameIssue = validCompanyUsername(companyUsername)
    ? undefined
    : "Use 3 to 32 lowercase letters, numbers or hyphens. Start and end with a letter or number.";
  const emailField = (
    <Field
      label="Email"
      autoCapitalize="none"
      autoComplete="email"
      keyboardType="email-address"
      editable={!busy}
      value={email}
      error={formChecked ? emailIssue : undefined}
      onChangeText={(value) => {
        setError("");
        setEmail(value);
      }}
    />
  );
  const passwordField = (
    <Field
      label={mode === "reset" ? "New password" : "Password"}
      autoCapitalize="none"
      autoComplete={newPassword ? "new-password" : "current-password"}
      editable={!busy}
      secureTextEntry
      value={password}
      hint={newPassword && passwordIssue ? "Use at least 8 characters." : undefined}
      error={formChecked ? passwordIssue : undefined}
      onChangeText={(value) => {
        setError("");
        setPassword(value);
      }}
    />
  );

  if (!supabase)
    return (
      <Screen title="Log in" appearance="entry">
        <Copy>Configure the hosted Supabase URL and publishable key to start.</Copy>
      </Screen>
    );
  if (session === undefined)
    return (
      <Screen title="Construction Saathi">
        {sessionSlow ? (
          <>
            <Copy>{error || "Checking your sign-in is taking longer than expected."}</Copy>
            <Button
              title="Try again"
              busy={busy}
              onPress={() =>
                run(async () => {
                  const { data, error: authError } = await db().auth.getSession();
                  if (authError) throw authError;
                  setSession(data.session);
                })
              }
            />
          </>
        ) : (
          <Loading label="Restoring your session" />
        )}
      </Screen>
    );

  const openPublicHelp = () => setPublicHelp(true);
  if (publicHelp) return <Support onBack={() => setPublicHelp(false)} />;

  if (mode === "check")
    return (
      <Screen
        appearance="entry"
        title={
          codeFlow === "signup"
            ? "Verify your email"
            : codeFlow === "recovery"
              ? "Reset your password"
              : "Log in with a code"
        }
        onBack={() => changeMode(codeSource)}
        navigationDisabled={busy}
        onHelp={openPublicHelp}
      >
        <Copy>
          {codeFlow === "signup"
            ? "Enter the code to verify your new account."
            : codeFlow === "recovery"
              ? "Enter the reset code to choose a new password."
              : "Enter the code to log in to your account."}
        </Copy>
        <Copy>Code sent to {email.trim()}. Enter the 6-digit code from your email.</Copy>
        <Field
          label="Email code"
          autoComplete="one-time-code"
          keyboardType="number-pad"
          editable={!busy}
          value={code}
          error={
            formChecked && code.length < 6 ? "Enter the full code from your email." : undefined
          }
          onChangeText={(value) => {
            setError("");
            setCode(value.replace(/[^0-9]/g, "").slice(0, 10));
          }}
        />
        {feedback}
        <Button
          title="Verify code"
          disabled={busy}
          onPress={() => {
            setFormChecked(true);
            if (code.length < 6) return;
            run(async () => {
              const result = await db().auth.verifyOtp({
                email: email.trim(),
                token: code,
                type: codeFlow === "recovery" ? "recovery" : "email",
              });
              if (result.error) throw new Error(result.error.message);
              if (!result.data.session)
                throw new Error("Could not open a session. Request a new code.");
              setSession(result.data.session);
              setForceChoice(codeFlow === "email");
              changeMode(codeFlow === "recovery" ? "reset" : "welcome");
            });
          }}
        />
        <View style={authStyles.codeLinks}>
          <Button
            title="Change email"
            variant="text"
            disabled={busy}
            onPress={() => changeMode(codeSource)}
          />
          <Button
            title={
              codeFlow === "recovery"
                ? "Resend reset code"
                : codeFlow === "signup"
                  ? "Resend verification code"
                  : "Resend login code"
            }
            variant="text"
            disabled={busy}
            onPress={() => run(() => sendCode(codeFlow, codeSource))}
          />
        </View>
      </Screen>
    );

  if (mode === "reset" && session)
    return (
      <Screen
        appearance="entry"
        title="Set new password"
        onBack={() =>
          run(async () => {
            const result = await db().auth.signOut({ scope: "local" });
            if (result.error) throw new Error(result.error.message);
            changeMode("forgot");
          })
        }
        onHelp={openPublicHelp}
        navigationDisabled={busy}
      >
        <Copy>
          Your recovery code is accepted. Set a replacement password to finish, then log in again.
        </Copy>
        {passwordField}
        {feedback}
        <Button
          title="Save password"
          disabled={busy}
          onPress={() => {
            setFormChecked(true);
            if (passwordIssue) return;
            run(async () => {
              const update = await db().auth.updateUser({ password });
              if (update.error) throw new Error(update.error.message);
              const signedOut = await db().auth.signOut({ scope: "global" });
              if (signedOut.error) throw new Error(signedOut.error.message);
              cache.clear();
              setActive(undefined);
              changeMode("login");
              setMessage("Password updated. Log in with your new password.");
            });
          }}
        />
      </Screen>
    );

  if (mustChangeTemporaryPassword && session) {
    const passwordProblem =
      newTemporaryPassword.length < 12
        ? "Use at least 12 characters for your new password."
        : newTemporaryPassword !== confirmTemporaryPassword
          ? "The passwords do not match."
          : "";
    return (
      <Screen title="Set your password" appearance="entry" navigationDisabled={busy}>
        <Copy>
          Your company administrator gave you a temporary password. Set a private password before
          opening company information. This changes the password for this email login.
        </Copy>
        <Field
          label="New password"
          secureTextEntry
          value={newTemporaryPassword}
          onChangeText={setNewTemporaryPassword}
          error={formChecked ? passwordProblem : undefined}
        />
        <Field
          label="Confirm new password"
          secureTextEntry
          value={confirmTemporaryPassword}
          onChangeText={setConfirmTemporaryPassword}
        />
        {feedback}
        <Button
          title="Save password and continue"
          disabled={busy}
          onPress={() => {
            setFormChecked(true);
            if (passwordProblem) return;
            run(async () => {
              const result = await db().functions.invoke("complete-temporary-password-change", {
                body: { password: newTemporaryPassword },
              });
              if (result.error) throw new Error("Could not update your password. Try again.");
              const emailAddress = session.user.email;
              const passwordValue = newTemporaryPassword;
              await db().auth.signOut({ scope: "local" });
              await new Promise((resolve) => setTimeout(resolve, 1200));
              if (!emailAddress) throw new Error("This account does not have a login email.");
              const login = await db().auth.signInWithPassword({
                email: emailAddress,
                password: passwordValue,
              });
              if (login.error)
                throw new Error("Password changed. Sign in again with your new password.");
              setNewTemporaryPassword("");
              setConfirmTemporaryPassword("");
              setFormChecked(false);
              await cache.invalidateQueries({ queryKey: ["workspaces"] });
            });
          }}
        />
        <Button title="Sign out" variant="secondary" onPress={() => run(logOut)} />
      </Screen>
    );
  }

  if (deletionReceipt)
    return (
      <Screen title="Deletion requested">
        <Copy>Your request was received. Reference {deletionReceipt}.</Copy>
        <Button title="Back to log in" onPress={() => setDeletionReceipt(undefined)} />
      </Screen>
    );

  function inWorkspace(page: ReactNode) {
    if (!chosen) return page;
    const destinations = destinationList
      .filter((item) => !item.roles || item.roles.includes(chosen.role))
      .map((item) => ({
        ...item,
        onPress: () => confirmLeave(() => changeMode(item.id)),
      }));
    const shortcuts = shortcutsByRole[chosen.role].flatMap((id) => {
      const item = destinations.find((destination) => destination.id === id);
      return item ? [item] : [];
    });
    return (
      <WorkspaceNavigation.Provider
        value={{
          active: mode,
          destinations,
          shortcuts,
          unread: (home.data?.unread ?? 0) + (pendingInvites.data?.length ?? 0),
          onHome: () => confirmLeave(() => changeMode("welcome")),
          onNotifications: () => confirmLeave(() => changeMode("notifications")),
          onSignOut: () => {
            confirmLeave(() => {
              void logOut().catch((reason: unknown) =>
                setError(reason instanceof Error ? reason.message : String(reason)),
              );
            });
          },
        }}
      >
        {page}
      </WorkspaceNavigation.Provider>
    );
  }

  if (mode === "help")
    return inWorkspace(
      <Support
        workspace={chosen}
        onBack={() => changeMode(user && homeShortcut !== "help" ? "settings" : "welcome")}
        onDeletion={user ? () => changeMode("delete-account") : undefined}
      />,
    );

  if (mode === "delete-account" && user)
    return inWorkspace(
      <DeleteAccount
        onBack={() => changeMode("help")}
        onSubmitted={async (reference) => {
          setDeletionReceipt(reference);
          try {
            await logOut();
          } finally {
            setSession(null);
            setMode("welcome");
          }
        }}
      />,
    );

  if (!session) {
    const signup = mode === "signup";
    const forgot = mode === "forgot";
    const codeLogin = mode === "code-login";
    const useCode = forgot || codeLogin;
    const login = !signup && !useCode;
    return (
      <Screen
        appearance="entry"
        title={
          signup
            ? "Create account"
            : forgot
              ? "Reset your password"
              : codeLogin
                ? "Log in with a code"
                : "Log in"
        }
        onBack={login ? undefined : () => changeMode("login")}
        navigationDisabled={busy}
        onHelp={openPublicHelp}
      >
        {invite && !useCode ? (
          <Copy>
            Use the invited email address to continue. The invitation is checked against your
            verified account email.
          </Copy>
        ) : forgot ? (
          <Copy>Enter your account email, verify the code, then choose a new password.</Copy>
        ) : codeLogin ? (
          <Copy>
            Passwordless login for an existing account. We’ll send a one-time code to this email;
            this won’t create an account.
          </Copy>
        ) : signup ? (
          <Copy>
            Create your sign-in, verify your email, then join an invited company or create your
            company workspace.
          </Copy>
        ) : null}
        {signup ? (
          <Field
            label="Name"
            autoComplete="name"
            autoCapitalize="words"
            returnKeyType="next"
            editable={!busy}
            value={name}
            error={formChecked && !name.trim() ? "Enter your name." : undefined}
            onChangeText={(value) => {
              setError("");
              setName(value);
            }}
          />
        ) : null}
        {emailField}
        {login ? (
          <View>
            {passwordField}
            <View style={authStyles.forgot}>
              <Button
                title="Forgot password?"
                variant="text"
                disabled={busy}
                onPress={() => changeMode("forgot")}
              />
            </View>
          </View>
        ) : useCode ? null : (
          passwordField
        )}
        {feedback}
        <Button
          title={
            signup
              ? "Create account"
              : forgot
                ? "Send reset code"
                : codeLogin
                  ? "Send login code"
                  : "Log in"
          }
          disabled={busy}
          onPress={() => {
            setFormChecked(true);
            if (emailIssue || (!useCode && passwordIssue) || (signup && !name.trim())) return;
            run(async () => {
              const auth = db().auth;
              if (useCode) {
                await sendCode(forgot ? "recovery" : "email", forgot ? "forgot" : "code-login");
              } else if (signup) {
                const result = await auth.signUp({
                  email: email.trim(),
                  password,
                  options: { data: { name: name.trim() } },
                });
                if (result.error) throw new Error(result.error.message);
                setChallenge({ flow: "signup", from: "signup" });
                changeMode(result.data.session ? "welcome" : "check");
              } else {
                const result = await auth.signInWithPassword({ email: email.trim(), password });
                if (result.error?.code === "email_not_confirmed") {
                  setChallenge({ flow: "signup", from: "login" });
                  changeMode("check");
                  setMessage("Verify your email first. You can request a new code here.");
                  return;
                }
                if (result.error) throw new Error(result.error.message);
                setForceChoice(true);
                changeMode("welcome");
              }
            });
          }}
        />
        {login ? (
          <View style={authStyles.alternate}>
            <Copy>Prefer not to use a password?</Copy>
            <Button
              title="Use an email code"
              variant="secondary"
              icon="envelope"
              disabled={busy}
              onPress={() => changeMode("code-login")}
            />
          </View>
        ) : null}
        {useCode ? (
          <View style={authStyles.accountSwitch}>
            <Button
              title="Back to password login"
              variant="text"
              disabled={busy}
              onPress={() => changeMode("login")}
            />
            {forgot ? (
              <Button
                title="Create account"
                variant="text"
                disabled={busy}
                onPress={() => changeMode("signup")}
              />
            ) : null}
          </View>
        ) : null}
        {!useCode ? (
          <View style={authStyles.accountSwitch}>
            <Copy>{signup ? "Already have an account?" : "New here?"}</Copy>
            <Button
              title={signup ? "Log in" : "Create account"}
              variant="text"
              disabled={busy}
              onPress={() => {
                if (login) setName("");
                changeMode(signup ? "login" : "signup");
              }}
            />
          </View>
        ) : null}
      </Screen>
    );
  }

  if (invite)
    return (
      <Screen appearance="auth" title="Join a company">
        {!session.user.email_confirmed_at ? (
          <Copy>
            Please verify this account’s email before reviewing or accepting a company invitation.
          </Copy>
        ) : null}
        {invitation.isPending ? <Loading /> : null}
        {invitation.error && session.user.email_confirmed_at ? (
          <Copy error>
            This invitation is for a different email, or it has expired. Sign in with the invited
            email.
          </Copy>
        ) : null}
        {invitation.data ? (
          <Panel title="Invitation details" category="people">
            <Copy>Company · {invitation.data.companyName}</Copy>
            <Copy>Role · {roleLabels[invitation.data.role]}</Copy>
            {invitation.data.siteName ? <Copy>Site · {invitation.data.siteName}</Copy> : null}
            {session.user.email ? <Copy>Signed in as · {session.user.email}</Copy> : null}
          </Panel>
        ) : null}
        {feedback}
        {!session.user.email_confirmed_at ? (
          <Button
            title="Verify this email"
            variant="secondary"
            disabled={busy}
            onPress={() => {
              setEmail(session.user.email ?? "");
              setChallenge({ flow: "signup", from: "signup" });
              run(() => sendCode("signup", "signup"));
            }}
          />
        ) : null}
        <Button
          title="Accept invitation"
          disabled={busy || !invitation.data || !session.user.email_confirmed_at}
          onPress={() =>
            run(async () => {
              const result = await db().rpc("accept_invite", { p_token: invite });
              if (result.error)
                throw new Error(
                  "This invitation is for a different email, or it has expired. Sign in with the invited email.",
                );
              const grant = result.data as string;
              const refreshed = await workspaces.refetch();
              if (refreshed.error) throw new Error(refreshed.error.message);
              if ((refreshed.data?.length ?? 0) > 1) {
                setInvite(undefined);
                setActive(grant);
                setForceChoice(true);
                setMode("choose");
              } else await openWorkspace(grant);
            })
          }
        />
        <Button title="Log in with another email" variant="secondary" onPress={() => run(logOut)} />
        <Button title="Close invitation" variant="secondary" onPress={() => setInvite(undefined)} />
      </Screen>
    );

  if (workspaces.isPending || storedWorkspace.isPending)
    return (
      <Screen title="Checking access">
        {workspaces.isPaused ? (
          <Copy>
            Reconnect to check your company access. Your workspace will open after access is
            confirmed.
          </Copy>
        ) : (
          <Loading label="Checking company access" skeleton />
        )}
      </Screen>
    );
  if (workspaces.error && !(workspaces.data && isTransportFailure(workspaces.error)))
    return (
      <Screen title="Checking access">
        <Copy error>{workspaces.error.message}</Copy>
        <Button
          title="Retry"
          onPress={() => {
            void workspaces.refetch();
          }}
        />
        <Button title="Sign out" variant="text" icon="sign-out" onPress={() => run(logOut)} />
      </Screen>
    );

  if (!options.length && pendingDeletion.isPending)
    return (
      <Screen title="Checking access">
        <Loading />
      </Screen>
    );
  if (!options.length && pendingDeletion.error)
    return (
      <Screen title="Checking access">
        <Copy error>{pendingDeletion.error.message}</Copy>
        <Button
          title="Retry"
          onPress={() => {
            void pendingDeletion.refetch();
          }}
        />
        <Button title="Sign out" variant="text" icon="sign-out" onPress={() => run(logOut)} />
      </Screen>
    );
  if (pendingDeletion.data)
    return (
      <Screen title="Deletion requested">
        <Copy>Your account deletion request is pending. Reference {pendingDeletion.data}.</Copy>
        <Button title="Help and privacy" variant="secondary" onPress={() => changeMode("help")} />
        <Button title="Sign out" variant="text" icon="sign-out" onPress={() => run(logOut)} />
      </Screen>
    );

  if (activityLink && user) {
    const target = options.find((item) => item.grant_id === activityLink.grant);
    if (!target || chosen?.grant_id !== target.grant_id)
      return (
        <Screen title={target ? "Open in another workspace" : "Notification unavailable"}>
          {target ? (
            <Copy>
              {[target.company_name, roleLabels[target.role], target.site_name]
                .filter(Boolean)
                .join(" · ")}
            </Copy>
          ) : (
            <Copy>This link is unavailable for your account.</Copy>
          )}
          {feedback}
          {target ? (
            <Button
              title="Switch and open"
              disabled={busy}
              onPress={() => run(() => openWorkspace(target.grant_id))}
            />
          ) : null}
          <Button
            title="Back"
            variant="secondary"
            onPress={() => {
              setActivityLink(undefined);
              changeMode("welcome");
            }}
          />
        </Screen>
      );
    return inWorkspace(
      <Activity
        key={activityLink.notice}
        account={user}
        workspace={target}
        initialNotice={activityLink.notice}
        invitations={pendingInvites.data ?? []}
        onAcceptInvitation={acceptCompanyInvite}
        onBack={() => {
          setActivityLink(undefined);
          changeMode("notifications");
        }}
      />,
    );
  }

  if (!options.length && mode !== "company-create") {
    const profileName = session.user.user_metadata.name;
    const accountName =
      typeof profileName === "string" && profileName.trim() ? profileName.trim() : "Your account";
    return (
      <Screen
        appearance="entry"
        title="No company access"
        onBack={() => run(logOut)}
        navigationDisabled={busy}
        onHelp={openPublicHelp}
      >
        <Panel title={accountName} category="people">
          {session.user.email ? <Copy>{session.user.email}</Copy> : null}
          <Button
            title="Sign out"
            variant="text"
            icon="sign-out"
            disabled={busy}
            onPress={() => run(logOut)}
          />
        </Panel>
        {pendingInvites.error ? (
          <Panel>
            <Copy error>Could not check for company invitations.</Copy>
            <Button
              title="Retry"
              variant="secondary"
              busy={pendingInvites.isFetching}
              onPress={() => void pendingInvites.refetch()}
            />
          </Panel>
        ) : null}
        {pendingInvites.isPending ? <Loading label="Checking company invitations" /> : null}
        {pendingInvites.data?.length ? (
          <>
            <Copy>Your verified email has invitations to join these companies.</Copy>
            <PendingInvitationList
              invites={pendingInvites.data}
              acceptingId={busy ? pendingInviteActionId : undefined}
              onAccept={(inviteId) => {
                setPendingInviteActionId(inviteId);
                run(async () => {
                  try {
                    await acceptCompanyInvite(inviteId);
                  } finally {
                    setPendingInviteActionId(undefined);
                  }
                });
              }}
            />
          </>
        ) : null}
        {pendingInvites.data?.length ? (
          <Copy>
            Accept an invitation to join with the company, role and site assigned to your verified
            email.
          </Copy>
        ) : removedAccess.isPending ? (
          <Loading label="Checking previous company access" />
        ) : removedAccess.error ? (
          <Copy error>
            Could not confirm company access history. Try again before creating a workspace.
          </Copy>
        ) : removedAccess.data ? (
          <Copy>
            Your company access was removed. Ask the company Owner to restore your access or send a
            new invitation.
          </Copy>
        ) : (
          <>
            <Copy>This account doesn’t have access to a company yet.</Copy>
            <Copy>
              Create a company for your firm to get started. If your firm already has a workspace,
              ask its owner to invite this email.
            </Copy>
          </>
        )}
        {feedback}
        {!pendingInvites.data?.length && removedAccess.isSuccess && !removedAccess.data ? (
          <Button
            title="Create your company"
            disabled={busy}
            onPress={() => {
              setName("");
              setCompanyUsername("");
              setCompanyUsernameEdited(false);
              operation.current = null;
              changeMode("company-create");
            }}
          />
        ) : null}
      </Screen>
    );
  }

  if (!options.length && mode === "company-create")
    return (
      <Screen
        appearance="entry"
        title="Set up your company"
        unsaved={Boolean(name || companyUsername)}
        onBack={() => changeMode("welcome")}
        navigationDisabled={busy}
        onHelp={openPublicHelp}
      >
        <Copy>
          Choose your firm’s name and a unique company username. Company names can be shared;
          usernames identify your company.
        </Copy>
        <Field
          label="Company name"
          value={name}
          maxLength={100}
          editable={!busy}
          error={formChecked ? businessNameIssue : undefined}
          onChangeText={(value) => {
            setError("");
            setName(value);
            if (!companyUsernameEdited) setCompanyUsername(suggestCompanyUsername(value));
          }}
        />
        <Field
          label="Company username"
          value={companyUsername}
          maxLength={32}
          autoCapitalize="none"
          autoCorrect={false}
          editable={!busy}
          hint="Shown as @username. Use 3–32 lowercase letters, numbers or hyphens."
          error={formChecked ? companyUsernameIssue : undefined}
          onChangeText={(value) => {
            setError("");
            setCompanyUsernameEdited(true);
            setCompanyUsername(
              value
                .toLowerCase()
                .replace(/[^a-z0-9-]/g, "")
                .slice(0, 32),
            );
          }}
        />
        {feedback}
        <Button
          title="Create company"
          disabled={busy}
          onPress={() => {
            setFormChecked(true);
            if (businessNameIssue || companyUsernameIssue) return;
            run(async () => {
              const companyName = name.trim();
              const username = companyUsername.trim();
              if (
                operation.current?.name !== companyName ||
                operation.current?.username !== username
              )
                operation.current = { name: companyName, username, id: Crypto.randomUUID() };
              const result = await db().rpc("create_company", {
                p_name: companyName,
                p_username: username,
                p_operation: operation.current.id,
              });
              if (result.error) throw new Error(result.error.message);
              await openWorkspace(result.data as string);
              operation.current = null;
            });
          }}
        />
      </Screen>
    );

  if (!chosen || mode === "choose")
    return (
      <WorkspaceChooser
        workspaces={options}
        activeGrant={chosen?.grant_id}
        busy={busy}
        onSelect={(grant) => run(() => openWorkspace(grant))}
        onCancel={() => (chosen ? changeMode("welcome") : run(logOut))}
      />
    );

  if (home.error && !(home.data && isTransportFailure(home.error)))
    return (
      <Screen title="Workspace unavailable">
        <Copy error>{home.error.message}</Copy>
        <Button
          title="Check access again"
          onPress={() => {
            setActive(undefined);
            setForceChoice(true);
            setMode("choose");
            void workspaces.refetch();
          }}
        />
      </Screen>
    );
  if (!home.data)
    return (
      <Screen title="Opening workspace">
        {home.isPaused ? (
          <Copy>
            Reconnect to open the selected workspace. Access is checked before Home appears.
          </Copy>
        ) : (
          <Loading label="Opening selected workspace" skeleton />
        )}
      </Screen>
    );

  if (mode === "admin" && user)
    return inWorkspace(
      <CompanyAdmin
        key={chosen.grant_id}
        account={user}
        workspace={chosen}
        onBack={() => changeMode("welcome")}
        onInvite={(item, person) => {
          setInviteFromAdmin(true);
          setStaffEmail(person?.email ?? item?.email ?? "");
          setStaffName(person?.name ?? "");
          setStaffPhone(person?.phone ?? "");
          setStaffSkill(person?.skill ?? "");
          setStaffPersonId(person?.id);
          setStaffWorkSite(person?.siteId);
          setStaffRole(item?.role ?? "worker");
          setStaffSite(item?.siteId ?? undefined);
          setStaffOperation(Crypto.randomUUID());
          setStaffBaseline(
            JSON.stringify([
              person?.name ?? "",
              person?.email ?? item?.email ?? "",
              person?.phone ?? "",
              person?.skill ?? "",
              item?.role ?? "worker",
              item?.siteId ?? undefined,
              person?.siteId,
            ]),
          );
          changeMode("invite");
        }}
      />,
    );

  if (
    user &&
    (mode === "progress" || mode === "damage" || mode === "complaint" || mode === "materials")
  ) {
    return inWorkspace(
      <FieldWork
        key={`${chosen.grant_id}:${mode}:${homeShortcut ?? ""}`}
        initialRecord={homeShortcut === "progress-entry"}
        kind={mode}
        account={user}
        workspace={chosen}
        onBack={() => changeMode("welcome")}
        onNavigate={changeMode}
      />,
    );
  }

  if (user && (mode === "fleet" || mode === "fuel")) {
    const fleetActions = {
      "buy-diesel": "purchase",
      "issue-diesel": "issue",
      "fuel-fill": "fill",
      "morning-meter": "morning",
      "evening-meter": "evening",
    } as const;
    const action =
      homeShortcut && homeShortcut in fleetActions
        ? fleetActions[homeShortcut as keyof typeof fleetActions]
        : undefined;
    return inWorkspace(
      <Fleet
        key={`${chosen.grant_id}:${mode}:${homeShortcut ?? ""}`}
        account={user}
        workspace={chosen}
        page={mode}
        shortcut={{
          action,
          view: homeShortcut === "fuel-records" ? "records" : undefined,
          date: home.data.businessDate,
          vehicle: home.data.vehicle?.id,
        }}
        onBack={() => changeMode("welcome")}
      />,
    );
  }
  if (user && mode === "money") {
    return inWorkspace(
      <Money
        key={`${chosen.grant_id}:${homeShortcut ?? ""}`}
        account={user}
        workspace={chosen}
        onInsights={() => changeMode("insights")}
        shortcut={{
          view:
            homeShortcut === "requests"
              ? "requests"
              : homeShortcut === "verification"
                ? "verify"
                : undefined,
          action:
            homeShortcut === "expense"
              ? "direct_expense"
              : homeShortcut === "expense-request"
                ? "expense_request"
                : undefined,
          date: home.data.businessDate,
          site: home.data.siteCount === 1 ? home.data.siteProgress?.[0]?.id : undefined,
        }}
        onBack={() => changeMode("welcome")}
      />,
    );
  }

  if (user && mode === "notifications")
    return inWorkspace(
      <Activity
        key={chosen.grant_id}
        account={user}
        workspace={chosen}
        invitations={pendingInvites.data ?? []}
        onAcceptInvitation={acceptCompanyInvite}
        onBack={() => changeMode("welcome")}
      />,
    );
  if (mode === "reports" && ["owner", "site_manager", "accountant"].includes(chosen.role)) {
    return inWorkspace(
      <Reports key={chosen.grant_id} workspace={chosen} onBack={() => changeMode("welcome")} />,
    );
  }

  if (mode === "calculators" && user) {
    const calcRole = (
      {
        owner: "OWNER",
        site_manager: "SITE_MANAGER",
        accountant: "ACCOUNTANT",
        supervisor: "SUPERVISOR",
        driver: "DRIVER",
        worker: "WORKER",
      } as const
    )[chosen.role];
    return inWorkspace(
      <Calculators role={calcRole} account={user} onBack={() => changeMode("welcome")} />,
    );
  }

  if (mode === "insights" && ["owner", "site_manager"].includes(chosen.role)) {
    return inWorkspace(
      <Insights
        key={chosen.grant_id}
        workspace={chosen}
        onBack={() => changeMode("welcome")}
        onOpen={(destination) => changeMode(destination)}
      />,
    );
  }

  if (mode === "profile" && user)
    return inWorkspace(
      <Profile
        account={user}
        workspace={chosen}
        onBack={() => changeMode(homeShortcut === "profile" ? "welcome" : "settings")}
      />,
    );

  if (mode === "settings")
    return inWorkspace(
      <Screen title="Settings" eyebrow={home.data.companyName} onBack={() => changeMode("welcome")}>
        <Panel title="Workspace" category="sites">
          <Copy>
            {[roleLabels[home.data.role], home.data.siteName].filter(Boolean).join(" · ")}
          </Copy>
          {options.length > 1 ? (
            <SectionLink
              title="Switch workspace"
              category="sites"
              onPress={() => {
                changeMode("choose");
              }}
            />
          ) : null}
        </Panel>
        <Panel title="Account">
          {user ? (
            <Copy>
              {session.user.user_metadata.name?.toString().trim() ||
                session.user.email ||
                "Signed in"}
            </Copy>
          ) : null}
          <Copy>@{chosen.company_username}</Copy>
          <SectionLink
            title="Profile"
            category="people"
            icon="identification-card"
            onPress={() => changeMode("profile")}
          />
          {["owner", "site_manager"].includes(chosen.role) ? (
            <SectionLink
              title="Company admin"
              category="sites"
              icon="users"
              onPress={() => changeMode("admin")}
            />
          ) : null}
          {ads.privacyOptionsRequired ? (
            <SectionLink
              title="Privacy and ad choices"
              category="people"
              icon="lock-simple"
              onPress={() => {
                void ads.showPrivacyOptions();
              }}
            />
          ) : null}
          <SectionLink
            title="Help and privacy"
            category="people"
            icon="lock-simple"
            onPress={() => changeMode("help")}
          />
          <Button
            title="Sign out"
            variant="text"
            icon="sign-out"
            disabled={busy}
            onPress={() => run(logOut)}
          />
        </Panel>
        {feedback}
      </Screen>,
    );

  if (mode === "site")
    return (
      <Screen
        title="Add first site"
        parent="Company admin"
        appearance="form"
        onBack={() => changeMode("welcome")}
      >
        <Field
          label="Site name"
          value={name}
          error={formChecked ? businessNameIssue : undefined}
          onChangeText={(value) => {
            setError("");
            setName(value);
          }}
        />
        {feedback}
        <Button
          title="Save site"
          disabled={busy}
          onPress={() => {
            setFormChecked(true);
            if (businessNameIssue) return;
            run(async () => {
              const result = await db().rpc("create_first_site", {
                p_grant: chosen.grant_id,
                p_name: name.trim(),
              });
              if (result.error) throw new Error(result.error.message);
              void cache.invalidateQueries({ queryKey: ["invite-sites", user, chosen.grant_id] });
              void cache.invalidateQueries({ queryKey: ["home", user, chosen.grant_id] });
              changeMode("welcome");
            });
          }}
        />
      </Screen>
    );

  if (mode === "invite") {
    const staffSignature = JSON.stringify([
      staffName,
      staffEmail,
      staffPhone,
      staffSkill,
      staffRole,
      staffSite,
      staffWorkSite,
    ]);
    const outgoingInviteError = outgoingInvites.error?.message ?? "";
    const outgoingInviteRpcMissing =
      (outgoingInvites.error as (Error & { code?: string }) | null)?.code === "PGRST202" ||
      outgoingInviteError.includes("company_outgoing_invites") ||
      outgoingInviteError.toLowerCase().includes("schema cache");
    const staffEmailIssue = validEmail(staffEmail) ? undefined : "Enter a valid email address.";
    const staffNameIssue = staffName.trim().length ? undefined : "Enter the staff member’s name.";
    const staffPhoneIssue = /^\+?[0-9]{8,15}$/.test(staffPhone.replace(/[\s()-]/g, ""))
      ? undefined
      : "Enter a valid phone number.";
    const effectiveWorkSite =
      staffWorkSite ?? (sites.data?.length === 1 ? sites.data[0]?.id : undefined);
    const effectiveStaffSite =
      staffRole !== "accountant" && !staffSite && sites.data?.length === 1
        ? sites.data[0]?.id
        : staffSite;
    const workSiteIssue = sites.data?.some((item) => item.id === effectiveWorkSite)
      ? undefined
      : "Choose the staff member’s work site.";
    const staffSiteIssue =
      staffRole !== "accountant" && !sites.data?.some((item) => item.id === effectiveStaffSite)
        ? "Choose an active site for this role."
        : undefined;
    const roleChoices = inviteRoles.map((role) => ({ id: role, name: roleLabels[role] }));
    const siteChoices = [
      ...(staffRole === "accountant" ? [{ id: "", name: "Company-wide" }] : []),
      ...(sites.data ?? []).map((item) => ({ id: item.id, name: item.name })),
    ];
    const selectedSiteName = effectiveStaffSite
      ? sites.data?.find((item) => item.id === effectiveStaffSite)?.name
      : staffRole === "accountant"
        ? "Company-wide"
        : "Choose a site";
    function submitInvitation(operation: () => Promise<void>) {
      setFormChecked(true);
      if (
        !staffEmailIssue &&
        !staffSiteIssue &&
        !staffNameIssue &&
        !staffPhoneIssue &&
        !workSiteIssue
      )
        run(operation);
    }
    const staffPayload = {
      grant: chosen.grant_id,
      operation: staffOperation,
      company: chosen.company_id,
      personId: staffPersonId,
      name: staffName.trim(),
      email: staffEmail.trim().toLowerCase(),
      phone: staffPhone.replace(/[\s()-]/g, ""),
      skill: staffSkill,
      workSite: effectiveWorkSite,
      role: staffRole,
      site: effectiveStaffSite ?? null,
    };
    const makeInvitationMessage = (data: {
      token: string;
      company_name?: string;
      site_name?: string | null;
    }) => {
      const link = applicationLink("join", { token: data.token });
      return [
        `You have been invited to join ${data.company_name ?? chosen.company_name} on Construction Saathi.`,
        `Your role: ${roleLabels[staffRole]}.`,
        `Site: ${data.site_name ?? selectedSiteName}.`,
        `Sign in with ${staffEmail.trim().toLowerCase()} and accept the invitation to access the company.`,
        `Install the app: ${playStoreLink}`,
        `Invitation link: ${link}`,
        "This invitation expires in 7 days.",
      ].join("\n\n");
    };
    async function readInvitePerson(personId: string | null, inviteEmail: string) {
      const snapshot = await queryRpc<{
        people: {
          id: string;
          name: string;
          email: string | null;
          phone: string;
          skill: string | null;
          site_id: string;
        }[];
      }>("company_admin_snapshot", { p_grant: chosen!.grant_id });
      return snapshot.people.find(
        (person) => person.id === personId || person.email?.toLowerCase() === inviteEmail,
      );
    }
    async function resendInvite(pendingInvite: OutgoingInvite) {
      const person = await readInvitePerson(pendingInvite.person_id, pendingInvite.email);
      if (!person)
        throw new Error(
          "Staff details are unavailable. Open the invite form to update this person.",
        );
      const result = await db().functions.invoke("invite-staff", {
        body: {
          grant: chosen!.grant_id,
          operation: Crypto.randomUUID(),
          personId: person.id,
          name: person.name,
          email: pendingInvite.email,
          phone: person.phone,
          skill: person.skill,
          workSite: person.site_id,
          role: pendingInvite.role,
          site: pendingInvite.site_id,
        },
      });
      if (result.error) throw new Error("Could not send the invitation. Try again or share it.");
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["company-admin", user] }),
        cache.invalidateQueries({ queryKey: ["outgoing-company-invites", user, chosen!.grant_id] }),
      ]);
      const resultData = result.data as { delivery?: string; message?: string };
      if (resultData.delivery === "sent") setMessage(resultData.message ?? "Email sent.");
      else setError(resultData.message ?? "Email not sent. Share the invitation link instead.");
    }
    async function shareInvite(pendingInvite: OutgoingInvite) {
      const person = await readInvitePerson(pendingInvite.person_id, pendingInvite.email);
      if (!person)
        throw new Error(
          "Staff details are unavailable. Open the invite form to update this person.",
        );
      const result = await db().rpc("save_staff_and_invite", {
        p_grant: chosen!.grant_id,
        p_operation: Crypto.randomUUID(),
        p_person: {
          id: person.id,
          name: person.name,
          email: pendingInvite.email,
          phone: person.phone,
          skill: person.skill,
          siteId: person.site_id,
        },
        p_role: pendingInvite.role,
        p_access_site: pendingInvite.site_id,
      });
      if (result.error) throw new Error(result.error.message);
      const data = result.data as {
        token: string;
        company_name: string;
        site_name: string | null;
      };
      const text = [
        `You have been invited to join ${data.company_name} on Construction Saathi.`,
        `Your role: ${roleLabels[pendingInvite.role]}.`,
        `Site: ${data.site_name ?? "Company-wide"}.`,
        `Sign in with ${pendingInvite.email} and accept the invitation to access the company.`,
        `Install the app: ${playStoreLink}`,
        `Invitation link: ${applicationLink("join", { token: data.token })}`,
        "This invitation expires in 7 days.",
      ].join("\n\n");
      await Share.share({ message: text });
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["company-admin", user] }),
        cache.invalidateQueries({ queryKey: ["outgoing-company-invites", user, chosen!.grant_id] }),
      ]);
    }
    const copyInvitation = async () => {
      const result = await db().rpc("save_staff_and_invite", {
        p_grant: chosen.grant_id,
        p_operation: staffOperation,
        p_person: {
          id: staffPersonId,
          name: staffName.trim(),
          email: staffEmail.trim().toLowerCase(),
          phone: staffPhone.replace(/[\s()-]/g, ""),
          skill: staffSkill || null,
          siteId: effectiveWorkSite,
        },
        p_role: staffRole,
        p_access_site: effectiveStaffSite ?? null,
      });
      if (result.error)
        throw new Error(
          result.error.code === "PGRST202" ||
            result.error.message.toLowerCase().includes("schema cache")
            ? "Staff invitation setup is incomplete on this database. Apply the latest Supabase migrations, then retry."
            : result.error.message,
        );
      const data = result.data as {
        token: string;
        company_name: string;
        site_name: string | null;
        person_id: string;
      };
      setStaffPersonId(data.person_id);
      setStaffOperation(Crypto.randomUUID());
      const text = makeInvitationMessage(data);
      setShareInvitationText(text);
      await Clipboard.setStringAsync(text, {
        android: { isSensitive: true },
      });
      await Promise.all([
        cache.invalidateQueries({ queryKey: ["company-admin", user] }),
        cache.invalidateQueries({ queryKey: ["outgoing-company-invites", user, chosen.grant_id] }),
      ]);
      setMessage("Staff details saved. Invitation message copied.");
    };
    return (
      <Screen
        title="Invite staff"
        parent="Company admin"
        appearance="form"
        unsaved={staffSignature !== staffBaseline}
        refresh={queryRefresh(outgoingInvites)}
        onBack={() => {
          if (!busy) changeMode(inviteFromAdmin ? "admin" : "welcome");
        }}
      >
        <View style={{ gap: 10 }}>
          <InviteHelp
            title="Staff details"
            explanation="Enter the staff member’s name, email and phone. The invitation is tied to this email, and the phone is saved on their company staff profile."
          />
          <StaffIdentityFields
            name={staffName}
            email={staffEmail}
            phone={staffPhone}
            skill={staffSkill}
            errors={
              formChecked
                ? { name: staffNameIssue, email: staffEmailIssue, phone: staffPhoneIssue }
                : undefined
            }
            onChange={(field, value) => {
              setError("");
              if (field === "name") setStaffName(value);
              if (field === "email") setStaffEmail(value);
              if (field === "phone") setStaffPhone(value);
              if (field === "skill") setStaffSkill(value);
            }}
          />
        </View>
        <View style={{ gap: 10 }}>
          <InviteHelp
            title="Company access"
            explanation="Work site records where this person belongs. Role controls what they can do. Site scope limits which site data they can access; accountants can have company-wide access."
          />
          {sites.isPending ? <Loading label="Loading company sites" /> : null}
          {!sites.isPending && !sites.error ? (
            <SiteField
              items={(sites.data ?? []).map((item) => ({ id: item.id, name: item.name }))}
              value={effectiveWorkSite}
              onChange={setStaffWorkSite}
              error={formChecked ? workSiteIssue : undefined}
            />
          ) : null}
          <Choices
            title="Company role"
            items={roleChoices}
            value={staffRole}
            dropdown
            onChange={(value) => {
              setError("");
              setStaffRole(value as Role);
              if (value === "accountant") setStaffSite(undefined);
            }}
          />
          {sites.error ? (
            <>
              <Copy error>Could not load company sites. Please try again.</Copy>
              <Button
                title="Retry loading sites"
                variant="secondary"
                busy={sites.isFetching}
                onPress={() => void sites.refetch()}
              />
            </>
          ) : null}
          {!sites.isPending && !sites.error && !sites.data?.length && staffRole !== "accountant" ? (
            <Copy>Add an active site before inviting staff in this role.</Copy>
          ) : null}
          {!sites.isPending && siteChoices.length ? (
            staffRole !== "accountant" && sites.data?.length === 1 ? (
              <SiteField
                items={siteChoices}
                value={effectiveStaffSite}
                error={formChecked ? staffSiteIssue : undefined}
                onChange={setStaffSite}
              />
            ) : (
              <Choices
                title={staffRole === "accountant" ? "Site scope (optional)" : "Site"}
                items={siteChoices}
                value={effectiveStaffSite ?? ""}
                dropdown
                error={formChecked ? staffSiteIssue : undefined}
                onChange={(value) => {
                  setError("");
                  setStaffSite(value || undefined);
                }}
              />
            )
          ) : null}
          {formChecked && staffSiteIssue && !siteChoices.length ? (
            <Copy error>{staffSiteIssue}</Copy>
          ) : null}
        </View>
        <View style={{ gap: 8 }}>
          <Copy>Invitation preview</Copy>
          <Copy>
            {staffEmail.trim() || "Staff email"} · {chosen.company_name}
          </Copy>
          <Copy>
            {roleLabels[staffRole]} · {selectedSiteName ?? "Choose a site"}
          </Copy>
        </View>
        <View style={{ gap: 8 }}>
          <Copy>
            Invitations sent
            {outgoingInvites.data?.length ? ` · ${outgoingInvites.data.length}` : ""}
          </Copy>
          {outgoingInvites.isPending ? <Loading label="Loading sent invitations" /> : null}
          {outgoingInvites.error ? (
            <>
              <Copy>
                {outgoingInviteRpcMissing
                  ? "Sent-invitation history needs a database update. You can still send invitations."
                  : "Couldn’t load invitation history. You can still send invitations."}
              </Copy>
              <Button
                title="Retry list"
                variant="text"
                busy={outgoingInvites.isFetching}
                onPress={() => void outgoingInvites.refetch()}
              />
            </>
          ) : null}
          {outgoingInvites.isSuccess && !outgoingInvites.data.length ? (
            <EmptyState category="people" title="No invitations sent yet" />
          ) : null}
          {outgoingInvites.data?.map((pendingInvite) => {
            const expired = pendingInvite.expired;
            const confirming = confirmRevokeInvite === pendingInvite.id;
            return (
              <View key={pendingInvite.id} style={{ gap: 8, paddingVertical: 8 }}>
                <RecordRow
                  title={pendingInvite.email}
                  subtitle={[
                    roleLabels[pendingInvite.role],
                    pendingInvite.site_name ?? "Company-wide",
                  ].join(" · ")}
                  status={
                    expired
                      ? "Expired"
                      : pendingInvite.delivery_status === "sent"
                        ? "Email sent"
                        : pendingInvite.delivery_status === "failed"
                          ? "Email not sent"
                          : pendingInvite.delivery_status === "not_sent"
                            ? "Not emailed · share link"
                            : "Waiting · status unknown"
                  }
                  category="people"
                  icon="envelope"
                />
                <Copy>
                  {expired ? "Expired" : "Expires"} ·{" "}
                  {new Date(pendingInvite.expires_at).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </Copy>
                <View style={{ flexDirection: "row", gap: 8 }}>
                  <Button
                    title="Send again"
                    variant="secondary"
                    disabled={busy}
                    onPress={() => run(() => resendInvite(pendingInvite))}
                  />
                  <Button
                    title="Share"
                    variant="secondary"
                    disabled={busy}
                    onPress={() => run(() => shareInvite(pendingInvite))}
                  />
                </View>
                {confirming ? (
                  <Copy error>
                    {expired
                      ? "Remove this expired invitation?"
                      : "Revoke this invitation? The recipient will no longer be able to accept it."}
                  </Copy>
                ) : null}
                <Button
                  title={
                    confirming
                      ? "Confirm revoke"
                      : expired
                        ? "Remove invitation"
                        : "Revoke invitation"
                  }
                  variant="danger"
                  disabled={busy}
                  onPress={() => {
                    if (!confirming) {
                      setConfirmRevokeInvite(pendingInvite.id);
                      return;
                    }
                    run(async () => {
                      const result = await db().rpc("company_admin_save", {
                        p_grant: chosen.grant_id,
                        p_action: "revoke_invite",
                        p_data: { id: pendingInvite.id },
                      });
                      if (result.error) throw new Error(result.error.message);
                      await Promise.all([
                        cache.invalidateQueries({
                          queryKey: ["outgoing-company-invites", user, chosen.grant_id],
                        }),
                        cache.invalidateQueries({ queryKey: ["company-admin", user] }),
                      ]);
                      setConfirmRevokeInvite(undefined);
                      setMessage("Invitation revoked.");
                    });
                  }}
                />
                {confirming ? (
                  <Button
                    title="Keep invitation"
                    variant="secondary"
                    disabled={busy}
                    onPress={() => setConfirmRevokeInvite(undefined)}
                  />
                ) : null}
              </View>
            );
          })}
        </View>
        {feedback}
        <View style={{ gap: 10 }}>
          <InviteHelp
            title="Choose how to invite"
            explanation="Email sends the invitation automatically. If delivery is unavailable, create and share a secure invitation link. The recipient must sign in with the invited email address."
          />
          <Button
            title="Send email invitation"
            disabled={busy}
            onPress={() =>
              submitInvitation(async () => {
                const result = await db().functions.invoke("invite-staff", {
                  body: {
                    ...staffPayload,
                  },
                });
                if (result.error) {
                  const response: unknown = result.error.context;
                  if (response instanceof Response) {
                    const details = (await response.json()) as { message?: string };
                    throw new Error(details.message ?? "Invitation email is unavailable.");
                  }
                  throw new Error(
                    "Invitation email is unavailable. Try again or use the share option.",
                  );
                }
                const delivery = result.data as {
                  delivery?: "sent" | "failed";
                  message?: string;
                  token?: string;
                } | null;
                if (delivery?.delivery === "sent") {
                  setMessage(delivery.message ?? "Invitation email sent.");
                  setStaffName("");
                  setStaffEmail("");
                  setStaffPhone("");
                  setStaffSkill("");
                  setStaffRole("worker");
                  setStaffSite(undefined);
                  setStaffWorkSite(undefined);
                  setStaffPersonId(undefined);
                  setStaffBaseline(
                    JSON.stringify(["", "", "", "", "worker", undefined, undefined]),
                  );
                } else {
                  setError(
                    delivery?.message ??
                      "Invitation email was not sent. Try again or share the invitation link.",
                  );
                  if (delivery?.token) {
                    setShareInvitationText(
                      makeInvitationMessage({
                        token: delivery.token,
                        company_name: chosen.company_name,
                        site_name: selectedSiteName,
                      }),
                    );
                  }
                }
                await Promise.all([
                  cache.invalidateQueries({ queryKey: ["company-admin", user] }),
                  cache.invalidateQueries({
                    queryKey: ["outgoing-company-invites", user, chosen.grant_id],
                  }),
                ]);
                setStaffPersonId((result.data as { person_id?: string } | null)?.person_id);
                setStaffOperation(Crypto.randomUUID());
              })
            }
          />
          <Button
            title="Copy invitation message"
            variant="secondary"
            disabled={busy}
            onPress={() =>
              submitInvitation(async () => {
                await copyInvitation();
              })
            }
          />
          {shareInvitationText ? (
            <Button
              title="Share invitation"
              variant="secondary"
              disabled={busy}
              onPress={() => {
                void Share.share({ message: shareInvitationText });
              }}
            />
          ) : null}
        </View>
        {feedback}
      </Screen>
    );
  }

  if (tour.isPending)
    return (
      <Screen title="Construction Saathi">
        <Loading />
      </Screen>
    );
  if (tour.isSuccess && !tour.data) return <Onboarding onFinish={finishOnboarding} />;
  const displayName = session.user.user_metadata.name;
  const userName =
    typeof displayName === "string" && displayName.trim()
      ? displayName.trim()
      : roleLabels[chosen.role];
  return inWorkspace(
    <WorkspaceHome
      home={home.data}
      userName={userName}
      onAction={navigateHomeAction}
      refresh={queryRefresh(home)}
      feedback={
        <>
          {feedback}
          {home.error || workspaces.error ? (
            <Copy error>Could not check for updates. Showing the last loaded workspace.</Copy>
          ) : null}
        </>
      }
    />,
  );
}

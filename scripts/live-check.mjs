// Read-only check of the hosted project and website: `npm run live:check`.
// Uses only the public app key, creates nothing and prints no keys.
import { readFileSync } from "node:fs";

const env = { ...process.env };
try {
  for (const line of readFileSync(".env", "utf8").split("\n")) {
    const match = /^(EXPO_PUBLIC_SUPABASE_(?:URL|PUBLISHABLE_KEY))=(.*)$/.exec(line.trim());
    if (match) env[match[1]] ??= match[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
} catch {
  // CI can provide the two values directly.
}
const url = env.EXPO_PUBLIC_SUPABASE_URL?.replace(/\/$/, "");
const key = env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
if (!url || !key) {
  console.error("Set EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.");
  process.exit(1);
}

let failed = 0;
async function check(name, action) {
  try {
    const problem = await action();
    if (problem) throw new Error(problem);
    console.log(`PASS  ${name}`);
  } catch (error) {
    failed += 1;
    console.log(`FAIL  ${name}: ${error.message}`);
  }
}
const call = (path, options = {}) =>
  fetch(url + path, {
    ...options,
    headers: { apikey: key, "Content-Type": "application/json", ...options.headers },
    signal: AbortSignal.timeout(20_000),
  });
const none = "00000000-0000-0000-0000-000000000000";

await Promise.all([
  check("Confirm email is on and email login works", async () => {
    const response = await call("/auth/v1/settings");
    if (!response.ok) return `HTTP ${response.status}`;
    const settings = await response.json();
    if (!settings.external?.email) return "email login is off";
    if (settings.mailer_autoconfirm) return "Confirm email is off";
    if (settings.disable_signup) return "new signups are off";
  }),
  ...["create-staff-login", "complete-temporary-password-change"].map((name) =>
    check(`Function ${name} runs and refuses strangers`, async () => {
      const response = await call(`/functions/v1/${name}`, {
        method: "POST",
        headers: { Authorization: "Bearer not-a-login" },
        body: JSON.stringify({ password: "not-a-real-password" }),
      });
      const { message } = await response.json();
      if (response.status !== 401 || message !== "Sign in again to continue.")
        return `HTTP ${response.status} ${message ?? ""}`;
    }),
  ),
  // 401 or 403 with 42501 means the function exists and is closed. PGRST202 means it is missing.
  ...[
    ["staff_logins", { p_grant: none }],
    ["workspaces", {}],
    ["my_access_was_removed", {}],
    ["service_prepare_staff_login", { p_actor: none, p_invite: none }],
    ["service_complete_temporary_password_guard", { p_user: none, p_email_proven: true }],
  ].map(([name, body]) =>
    check(`Database ${name} exists and is closed to strangers`, async () => {
      const response = await call(`/rest/v1/rpc/${name}`, {
        method: "POST",
        body: JSON.stringify(body),
      });
      const result = await response.json();
      if (result?.code !== "42501") return `HTTP ${response.status} ${result?.code ?? "open"}`;
    }),
  ),
  ...["/join", "/activity"].map((path) =>
    check(`Website ${path} page`, async () => {
      const response = await fetch(`https://techbuilder.pooniya.com${path}`, {
        signal: AbortSignal.timeout(20_000),
      });
      if (!response.ok) return `HTTP ${response.status} (deploy TechBuilder web)`;
    }),
  ),
  check("Website lists the Google Play certificate", async () => {
    const response = await fetch("https://techbuilder.pooniya.com/.well-known/assetlinks.json", {
      signal: AbortSignal.timeout(20_000),
    });
    if (!response.ok) return `HTTP ${response.status}`;
    if (!(await response.text()).includes("28:26:AE:B8:"))
      return "old file (deploy TechBuilder web)";
  }),
]);
console.log(failed ? `\n${failed} check(s) need attention.` : "\nAll live checks passed.");
process.exitCode = failed ? 1 : 0;

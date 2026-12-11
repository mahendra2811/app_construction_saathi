import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const profile = process.argv[2];
if (!["preview", "production"].includes(profile)) {
  throw new Error("Choose the preview or production build profile.");
}

const require = createRequire(import.meta.url);
const result = spawnSync(process.execPath, [require.resolve("expo/bin/cli"), "config", "--type", "public", "--json"], {
  encoding: "utf8",
  env: { ...process.env, APP_VARIANT: profile, EXPO_NO_DOTENV: "1" },
});
if (result.error) throw result.error;
if (result.status !== 0) {
  process.stderr.write(result.stderr || "Expo could not resolve the release configuration.\n");
  process.exit(result.status ?? 1);
}

const config = JSON.parse(result.stdout);
const eas = JSON.parse(readFileSync(new URL("../eas.json", import.meta.url), "utf8"));
const build = eas.build[profile];
const expected = profile === "production" ? "app-bundle" : "apk";
if (!config.extra?.eas?.projectId) throw new Error("Supply EAS_PROJECT_ID for the approved Expo project.");
if (!config.android?.package || !config.platforms.includes("android")) throw new Error("The Android application ID is missing.");
if (build?.android?.buildType !== expected || build?.environment !== profile || build?.env?.APP_VARIANT !== profile) {
  throw new Error(`The ${profile} profile must select the ${profile} environment and build an ${expected}.`);
}
if (profile === "production") {
  const draft = eas.submit?.["internal-draft"]?.android;
  if (draft?.track !== "internal" || draft?.releaseStatus !== "draft" || !draft?.changesNotSentForReview) {
    throw new Error("The explicit Play submission profile must create an internal draft.");
  }
  const links = (config.android.intentFilters ?? [])
    .filter((item) => item.autoVerify && item.action === "VIEW")
    .flatMap((item) => item.data ?? []);
  const host = new URL(process.env.EXPO_PUBLIC_APP_LINK_ORIGIN).hostname;
  if (!["/join", "/activity"].every((path) =>
    links.some((item) => item.scheme === "https" && item.host === host && item.path === path)
  )) throw new Error("The production App Links filters are incomplete.");
}
console.log(`Resolved ${profile} Android configuration for ${config.android.package} (${expected}).`);

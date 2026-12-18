import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";

const profile = process.argv[2];
if (!["preview", "production-apk", "production"].includes(profile)) {
  throw new Error("Choose the preview, production-apk or production build profile.");
}
const variant = profile === "preview" ? "preview" : "production";

const require = createRequire(import.meta.url);
const result = spawnSync(
  process.execPath,
  [require.resolve("expo/bin/cli"), "config", "--type", "public", "--json"],
  {
    encoding: "utf8",
    env: { ...process.env, APP_VARIANT: variant, EXPO_NO_DOTENV: "1" },
  },
);
if (result.error) throw result.error;
if (result.status !== 0) {
  process.stderr.write(result.stderr || "Expo could not resolve the release configuration.\n");
  process.exit(result.status ?? 1);
}

const config = JSON.parse(result.stdout);
const eas = JSON.parse(readFileSync(new URL("../eas.json", import.meta.url), "utf8"));
const profileConfig = eas.build[profile];
const parent = profileConfig.extends ? eas.build[profileConfig.extends] : {};
const build = {
  ...parent,
  ...profileConfig,
  env: { ...parent.env, ...profileConfig.env },
  android: { ...parent.android, ...profileConfig.android },
};
const expected = profile === "production" ? "app-bundle" : "apk";
if (!config.extra?.eas?.projectId)
  throw new Error("Supply EAS_PROJECT_ID for the approved Expo project.");
const playPackage = "com.pooniya.constructionsaathi";
const expectedPackage = variant === "production" ? playPackage : `${playPackage}.preview`;
if (config.android?.package !== expectedPackage || !config.platforms.includes("android")) {
  throw new Error(`The ${profile} profile must resolve to ${expectedPackage}.`);
}
if (
  variant === "production" &&
  (!Number.isInteger(config.android.versionCode) || config.android.versionCode <= 4)
) {
  throw new Error("The native update must exceed the previous TWA artifact version code (4).");
}
if (
  build?.android?.buildType !== expected ||
  build?.environment !== variant ||
  build?.env?.APP_VARIANT !== variant
) {
  throw new Error(
    `The ${profile} profile must select the ${variant} environment and build an ${expected}.`,
  );
}
if (variant === "production") {
  if (profile === "production") {
    const draft = eas.submit?.["internal-draft"]?.android;
    if (
      draft?.track !== "internal" ||
      draft?.releaseStatus !== "draft" ||
      !draft?.changesNotSentForReview
    ) {
      throw new Error("The explicit Play submission profile must create an internal draft.");
    }
  }
  const links = (config.android.intentFilters ?? [])
    .filter((item) => item.autoVerify && item.action === "VIEW")
    .flatMap((item) => item.data ?? []);
  const host = new URL(process.env.EXPO_PUBLIC_APP_LINK_ORIGIN).hostname;
  if (
    !["/join", "/activity"].every((path) =>
      links.some((item) => item.scheme === "https" && item.host === host && item.path === path),
    )
  )
    throw new Error("The production App Links filters are incomplete.");
}
console.log(
  `Resolved ${profile} Android configuration for ${config.android.package} (${expected}).`,
);

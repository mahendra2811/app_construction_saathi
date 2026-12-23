import type { ExpoConfig } from "expo/config";
import manifest from "./package.json";

const profile = process.env.APP_VARIANT ?? "development";
if (!["development", "preview", "production"].includes(profile)) {
  throw new Error("APP_VARIANT must be development, preview, or production.");
}

function hostedUrl(name: string, value: string | undefined) {
  if (!value) throw new Error(`Set ${name} for the hosted build.`);
  try {
    const url = new URL(value);
    const host = url.hostname.replace(/^\[|\]$/g, "").toLowerCase();
    const local =
      host === "localhost" ||
      host === "::1" ||
      host === "10.0.2.2" ||
      /^127\./.test(host) ||
      /\.(localhost|local|test|invalid|example)$/.test(host);
    if (url.protocol !== "https:" || url.username || url.password || local) {
      throw new Error("Invalid host");
    }
    return url;
  } catch {
    throw new Error(`${name} must use an HTTPS host for the hosted build.`);
  }
}

const linkOrigin = process.env.EXPO_PUBLIC_APP_LINK_ORIGIN;
const linkHost = linkOrigin ? new URL(linkOrigin) : undefined;
if (
  linkHost &&
  (linkHost.protocol !== "https:" ||
    linkHost.port ||
    linkHost.username ||
    linkHost.password ||
    linkHost.search ||
    linkHost.hash ||
    linkHost.pathname !== "/")
) {
  throw new Error("EXPO_PUBLIC_APP_LINK_ORIGIN must be an HTTPS origin.");
}
const productionPackage = "com.pooniya.constructionsaathi";
const admobAndroidAppId = "ca-app-pub-6987276683420538~7854852868";
const playStoreLink =
  process.env.play_store_link?.trim() ||
  "https://play.google.com/store/apps/details?id=com.pooniya.constructionsaathi";

const owner = process.env.EXPO_PROJECT_OWNER || "mahi0092";
const projectId = process.env.EAS_PROJECT_ID || "15ddf8cf-c9d2-4f74-b817-0e599aa9e1c5";
if (!/^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i.test(projectId)) {
  throw new Error("EAS_PROJECT_ID must be the UUID of the approved Expo project.");
}

if (
  profile !== "development" ||
  process.env.EXPO_PUBLIC_SUPABASE_URL ||
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY
) {
  const backend = hostedUrl("EXPO_PUBLIC_SUPABASE_URL", process.env.EXPO_PUBLIC_SUPABASE_URL);
  if (backend.pathname !== "/" || backend.search || backend.hash)
    throw new Error("EXPO_PUBLIC_SUPABASE_URL must be a Supabase project origin.");
  const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  let isPublishable = Boolean(key?.startsWith("sb_publishable_"));
  if (key && !isPublishable) {
    try {
      const chunks = key.split(".");
      const payload = (chunks[1] ?? "").replaceAll("-", "+").replaceAll("_", "/");
      const claims: { role?: string } = JSON.parse(atob(payload));
      isPublishable = chunks.length === 3 && claims.role === "anon";
    } catch {
      isPublishable = false;
    }
  }
  if (!isPublishable)
    throw new Error(
      "Use the Supabase publishable key or legacy anon key for EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY.",
    );
}

if (profile === "production") {
  hostedUrl("EXPO_PUBLIC_APP_LINK_ORIGIN", linkOrigin);
  hostedUrl("EXPO_PUBLIC_SUPPORT_URL", process.env.EXPO_PUBLIC_SUPPORT_URL);
  hostedUrl("EXPO_PUBLIC_PRIVACY_URL", process.env.EXPO_PUBLIC_PRIVACY_URL);
  hostedUrl("EXPO_PUBLIC_TERMS_URL", process.env.EXPO_PUBLIC_TERMS_URL);
  hostedUrl("EXPO_PUBLIC_ACCOUNT_DELETION_URL", process.env.EXPO_PUBLIC_ACCOUNT_DELETION_URL);
}

const config: ExpoConfig = {
  name: "Construction Saathi",
  slug: "construction_saathi_app",
  owner,
  extra: { eas: { projectId }, playStoreLink },
  version: manifest.version,
  scheme: profile === "production" ? "constructionsaathi" : `constructionsaathi-${profile}`,
  platforms: ["android"],
  orientation: "portrait",
  userInterfaceStyle: "light",
  icon: "./assets/brand/icon.png",
  android: {
    versionCode: profile === "production" ? manifest.androidVersionCode : 2,
    package: profile === "production" ? productionPackage : `${productionPackage}.${profile}`,
    ...(linkHost
      ? {
          intentFilters: [
            {
              action: "VIEW",
              autoVerify: true,
              category: ["BROWSABLE", "DEFAULT"],
              data: ["/join", "/activity"].map((path) => ({
                scheme: "https",
                host: linkHost.hostname,
                path,
              })),
            },
          ],
        }
      : {}),
    adaptiveIcon: {
      foregroundImage: "./assets/brand/adaptive-icon.png",
      backgroundColor: "#FFFFFF",
    },
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    [
      "expo-image-picker",
      {
        cameraPermission: "Allow Construction Saathi to take a site evidence photo.",
        microphonePermission: false,
        photosPermission: "Allow Construction Saathi to select a site evidence photo.",
      },
    ],
    "@react-native-community/datetimepicker",
    ["react-native-google-mobile-ads", { androidAppId: admobAndroidAppId }],
    ["expo-sqlite", { enableFTS: false, useSQLCipher: true }],
    ["expo-build-properties", { android: { usesCleartextTraffic: false } }],
  ],
};
export default config;

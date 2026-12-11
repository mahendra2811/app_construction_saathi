import type { ExpoConfig } from "expo/config";

const profile = process.env.APP_VARIANT ?? "development";
const productionPackage = process.env.ANDROID_PRODUCTION_PACKAGE;
if (profile === "production" && !productionPackage) {
  throw new Error("Set the approved ANDROID_PRODUCTION_PACKAGE for a production build.");
}

const config: ExpoConfig = {
  name: "Construction Saathi",
  slug: "construction-saathi",
  version: "0.1.0",
  scheme: profile === "production" ? "constructionsaathi" : `constructionsaathi-${profile}`,
  platforms: ["android"],
  orientation: "portrait",
  userInterfaceStyle: "light",
  icon: "./assets/brand/icon.png",
  android: {
    package: profile === "production" ? productionPackage : `com.pooniya.constructionsaathi.${profile}`,
    adaptiveIcon: {
      foregroundImage: "./assets/brand/adaptive-icon.png",
      backgroundColor: "#FFFFFF",
    },
  },
  plugins: [
    "expo-router",
    "expo-secure-store",
    ["expo-image-picker", { cameraPermission: "Take photos for construction records.", microphonePermission: false }],
    ["expo-sqlite", { enableFTS: false, useSQLCipher: true }],
    ["expo-build-properties", { android: { usesCleartextTraffic: profile === "development" } }]
  ],
};
export default config;

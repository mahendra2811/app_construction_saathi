import Constants from "expo-constants";
import { NativeModules, Platform } from "react-native";

export type AdPlacement = "home" | "insights" | "calculators";
type GoogleMobileAdsSdk = typeof import("react-native-google-mobile-ads");
let cachedAdsSdk: GoogleMobileAdsSdk | null | undefined;
const liveBannerUnit = "ca-app-pub-6987276683420538/3153453850";

function isProductionBuild() {
  const nativePackage = NativeModules.PlatformConstants?.PackageName;
  return (
    nativePackage === "com.pooniya.constructionsaathi" &&
    Constants.expoConfig?.android?.package === "com.pooniya.constructionsaathi"
  );
}

export function bannerUnitId() {
  return isProductionBuild() ? liveBannerUnit : "ca-app-pub-3940256099942544/9214589741";
}

export function adsAllowedOnDevice() {
  return Platform.OS === "android" && Constants.appOwnership !== "expo";
}

export function googleMobileAdsSdk(): GoogleMobileAdsSdk | null {
  if (!adsAllowedOnDevice()) return null;
  if (cachedAdsSdk !== undefined) return cachedAdsSdk;
  try {
    cachedAdsSdk = require("react-native-google-mobile-ads") as GoogleMobileAdsSdk;
  } catch {
    // Expo Go and stale development binaries may not contain this native module.
    cachedAdsSdk = null;
  }
  return cachedAdsSdk;
}

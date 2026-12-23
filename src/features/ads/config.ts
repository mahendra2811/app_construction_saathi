import Constants from "expo-constants";
import { NativeModules, Platform } from "react-native";

export type AdPlacement = "home" | "insights" | "calculators";
type GoogleMobileAdsSdk = typeof import("react-native-google-mobile-ads");
let cachedAdsSdk: GoogleMobileAdsSdk | null | undefined;
let loadingAdsSdk: Promise<GoogleMobileAdsSdk | null> | undefined;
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

export function googleMobileAdsSdk(): Promise<GoogleMobileAdsSdk | null> {
  if (!adsAllowedOnDevice()) return Promise.resolve(null);
  if (cachedAdsSdk !== undefined) return Promise.resolve(cachedAdsSdk);
  loadingAdsSdk ??= import("react-native-google-mobile-ads")
    .then((sdk) => {
      cachedAdsSdk = sdk as GoogleMobileAdsSdk;
      return cachedAdsSdk;
    })
    .catch(() => {
      // Expo Go and stale development binaries may not contain this native module.
      cachedAdsSdk = null;
      return null;
    });
  return loadingAdsSdk;
}

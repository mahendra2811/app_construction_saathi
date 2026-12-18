import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import mobileAds, {
  AdsConsent,
  AdsConsentPrivacyOptionsRequirementStatus,
} from "react-native-google-mobile-ads";
import { adsAllowedOnDevice } from "./config";

type AdsState = {
  ready: boolean;
  privacyOptionsRequired: boolean;
  showPrivacyOptions: () => Promise<void>;
};
const AdsContext = createContext<AdsState>({
  ready: false,
  privacyOptionsRequired: false,
  showPrivacyOptions: async () => undefined,
});

export function AdsProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [privacyOptionsRequired, setPrivacyOptionsRequired] = useState(false);

  useEffect(() => {
    if (!adsAllowedOnDevice()) return;
    let active = true;
    let initializing: Promise<void> | undefined;
    const prepare = async () => {
      try {
        const consent = await AdsConsent.gatherConsent();
        if (!active || !consent.canRequestAds) return;
        setPrivacyOptionsRequired(
          consent.privacyOptionsRequirementStatus ===
            AdsConsentPrivacyOptionsRequirementStatus.REQUIRED,
        );
        if (!initializing) {
          initializing = mobileAds()
            .initialize()
            .then(() => undefined)
            .catch((error: unknown) => {
              initializing = undefined;
              throw error;
            });
        }
        await initializing;
        if (active) setReady(true);
      } catch {
        // Consent/network/SDK failures must never block the app.
      }
    };
    void prepare();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") void prepare();
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  const value = useMemo<AdsState>(
    () => ({
      ready,
      privacyOptionsRequired,
      showPrivacyOptions: async () => {
        if (!adsAllowedOnDevice()) return;
        try {
          await AdsConsent.showPrivacyOptionsForm();
          const consent = await AdsConsent.requestInfoUpdate();
          setPrivacyOptionsRequired(
            consent.privacyOptionsRequirementStatus ===
              AdsConsentPrivacyOptionsRequirementStatus.REQUIRED,
          );
          if (consent.canRequestAds) {
            await mobileAds().initialize();
            setReady(true);
          } else setReady(false);
        } catch {
          /* App remains usable if the form is unavailable. */
        }
      },
    }),
    [ready, privacyOptionsRequired],
  );
  return <AdsContext.Provider value={value}>{children}</AdsContext.Provider>;
}

export function useAds() {
  return useContext(AdsContext);
}

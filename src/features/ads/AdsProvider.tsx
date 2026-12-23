import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { AppState } from "react-native";
import { googleMobileAdsSdk } from "./config";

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
    let active = true;
    let initializing: Promise<void> | undefined;
    const prepare = async () => {
      try {
        const sdk = await googleMobileAdsSdk();
        if (!sdk || !active) return;
        const consent = await sdk.AdsConsent.gatherConsent();
        if (!active || !consent.canRequestAds) return;
        setPrivacyOptionsRequired(
          consent.privacyOptionsRequirementStatus ===
            sdk.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED,
        );
        if (!initializing) {
          initializing = sdk
            .default()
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
        const sdk = await googleMobileAdsSdk();
        if (!sdk) return;
        try {
          await sdk.AdsConsent.showPrivacyOptionsForm();
          const consent = await sdk.AdsConsent.requestInfoUpdate();
          setPrivacyOptionsRequired(
            consent.privacyOptionsRequirementStatus ===
              sdk.AdsConsentPrivacyOptionsRequirementStatus.REQUIRED,
          );
          if (consent.canRequestAds) {
            await sdk.default().initialize();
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

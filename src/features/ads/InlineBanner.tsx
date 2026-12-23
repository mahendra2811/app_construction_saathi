import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, font } from "@/src/ui/techBuilderTheme";
import { bannerUnitId, googleMobileAdsSdk, type AdPlacement } from "./config";
import { useAds } from "./AdsProvider";

export function InlineBanner({ placement }: { placement: AdPlacement }) {
  const { ready } = useAds();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sdk, setSdk] = useState<Awaited<ReturnType<typeof googleMobileAdsSdk>>>(null);
  useEffect(() => {
    let active = true;
    void googleMobileAdsSdk().then((loadedSdk) => {
      if (active) setSdk(loadedSdk);
    });
    return () => {
      active = false;
    };
  }, []);
  if (!sdk || !ready || failed) return null;
  const BannerAd = sdk.BannerAd;
  return (
    <View
      accessibilityLabel={`${placement} advertisement`}
      style={[styles.slot, !loaded && styles.hidden]}
    >
      {loaded ? <Text style={styles.label}>Ad</Text> : null}
      <BannerAd
        key={`${placement}:${bannerUnitId()}`}
        unitId={bannerUnitId()}
        size={sdk.BannerAdSize.INLINE_ADAPTIVE_BANNER}
        requestOptions={{ requestNonPersonalizedAdsOnly: true }}
        onAdLoaded={() => setLoaded(true)}
        onAdFailedToLoad={() => {
          setFailed(true);
          setLoaded(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  slot: {
    minHeight: 56,
    marginVertical: 8,
    borderRadius: 10,
    overflow: "hidden",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  hidden: { height: 0, minHeight: 0, marginVertical: 0, borderWidth: 0 },
  label: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingTop: 6,
    color: colors.secondary,
    fontFamily: font.medium,
    fontSize: 11,
    lineHeight: 16,
  },
});

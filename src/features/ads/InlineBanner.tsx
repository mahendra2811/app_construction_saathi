import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { BannerAd, BannerAdSize } from "react-native-google-mobile-ads";
import { colors, font } from "@/src/ui/techBuilderTheme";
import { adsAllowedOnDevice, bannerUnitId, type AdPlacement } from "./config";
import { useAds } from "./AdsProvider";

export function InlineBanner({ placement }: { placement: AdPlacement }) {
  const { ready } = useAds();
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  if (!adsAllowedOnDevice() || !ready || failed) return null;
  return (
    <View
      accessibilityLabel={`${placement} advertisement`}
      style={[styles.slot, !loaded && styles.hidden]}
    >
      {loaded ? <Text style={styles.label}>Ad</Text> : null}
      <BannerAd
        key={`${placement}:${bannerUnitId()}`}
        unitId={bannerUnitId()}
        size={BannerAdSize.INLINE_ADAPTIVE_BANNER}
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

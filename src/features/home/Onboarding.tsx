import { useEffect, useRef, useState, type ComponentRef } from "react";
import {
  BackHandler,
  Image,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button } from "@/src/ui/primitives";
import { useReducedMotion } from "@/src/ui/useReducedMotion";
import { colors, font } from "@/src/ui/techBuilderTheme";

const slides = [
  {
    title: "Write the day down",
    body: "Record work, materials, fuel and expenses from the site.",
    alt: "A site supervisor and manager reviewing the day’s work.",
    image: require("../../../assets/onboarding/record.jpg"),
  },
  {
    title: "The Khata adds itself up",
    body: "See the money given, received and spent in one place.",
    alt: "A construction ledger and phone on a desk.",
    image: require("../../../assets/onboarding/khata.jpg"),
  },
  {
    title: "Save a draft for later",
    body: "Save a draft on supported field forms while connected, then reopen it when you’re ready to submit.",
    alt: "A worker using a phone at a construction site.",
    image: require("../../../assets/onboarding/offline.jpg"),
  },
  {
    title: "Everyone sees the records they need",
    body: "Owners, managers and their teams see the work and records their role allows.",
    alt: "Construction team members sharing the work at a site.",
    image: require("../../../assets/onboarding/visibility.jpg"),
  },
] as const;

export function Onboarding({ onFinish }: { onFinish: () => void }) {
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const slidesView = useRef<ComponentRef<typeof ScrollView>>(null);
  const { width, height } = useWindowDimensions();
  const pageWidth = Math.min(width, 520);
  const photoHeight = Math.max(160, Math.min(height * 0.49, pageWidth * 1.25));
  const last = index === slides.length - 1;
  function goTo(next: number) {
    setIndex(next);
    slidesView.current?.scrollTo({ x: next * pageWidth, animated: !reduceMotion });
  }
  useEffect(() => {
    const listener = BackHandler.addEventListener("hardwareBackPress", () => {
      if (index > 0) {
        setIndex(index - 1);
        slidesView.current?.scrollTo({ x: (index - 1) * pageWidth, animated: !reduceMotion });
      } else onFinish();
      return true;
    });
    return () => listener.remove();
  }, [index, onFinish, pageWidth, reduceMotion]);
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" />
      <View style={[styles.content, { width: pageWidth }]}>
        <View style={styles.header}>
          <Text style={styles.wordmark}>Construction Saathi</Text>
          <Pressable accessibilityRole="button" onPress={onFinish} style={styles.skip}>
            <Text style={styles.link}>Skip</Text>
          </Pressable>
        </View>
        <ScrollView
          style={styles.scroller}
          contentContainerStyle={styles.vertical}
          showsVerticalScrollIndicator={false}
        >
          <ScrollView
            ref={slidesView}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={(event) => {
              const next = Math.round(event.nativeEvent.contentOffset.x / pageWidth);
              if (next >= 0 && next < slides.length) setIndex(next);
            }}
          >
            {slides.map((slide, position) => (
              <View
                key={slide.title}
                style={[styles.slide, { width: pageWidth }]}
                importantForAccessibility={position === index ? "auto" : "no-hide-descendants"}
              >
                <Image
                  source={slide.image}
                  accessibilityLabel={slide.alt}
                  style={[styles.photo, { height: photoHeight }]}
                  resizeMode="cover"
                />
                <Text accessibilityRole="header" style={styles.title}>
                  {slide.title}
                </Text>
                <Text style={styles.body}>{slide.body}</Text>
              </View>
            ))}
          </ScrollView>
        </ScrollView>
        <View style={styles.dots}>
          {slides.map((slide, position) => (
            <Pressable
              key={slide.title}
              accessibilityLabel={`Slide ${position + 1} of ${slides.length}`}
              accessibilityRole="button"
              accessibilityState={{ selected: index === position }}
              onPress={() => goTo(position)}
              style={styles.dotButton}
            >
              <View style={[styles.dot, index === position && styles.activeDot]} />
            </Pressable>
          ))}
        </View>
        <View style={styles.buttons}>
          {index > 0 ? (
            <View style={styles.button}>
              <Button title="Back" variant="secondary" onPress={() => goTo(index - 1)} />
            </View>
          ) : null}
          <View style={styles.button}>
            <Button
              title={last ? "Get started" : "Next"}
              onPress={last ? onFinish : () => goTo(index + 1)}
            />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.page, alignItems: "center" },
  content: { flex: 1 },
  header: {
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  wordmark: { color: colors.ink, fontFamily: font.bold, fontSize: 18, flexShrink: 1 },
  skip: { minHeight: 56, minWidth: 56, justifyContent: "center", alignItems: "center" },
  link: { color: colors.primary, fontFamily: font.semibold, fontSize: 15 },
  scroller: { flex: 1 },
  vertical: { flexGrow: 1, justifyContent: "center" },
  slide: { paddingHorizontal: 16, paddingTop: 5, paddingBottom: 12, gap: 10 },
  photo: { width: "100%", borderRadius: 16, backgroundColor: colors.sunken },
  title: { color: colors.ink, fontFamily: font.bold, fontSize: 24, lineHeight: 31 },
  body: { color: colors.secondary, fontFamily: font.regular, fontSize: 16, lineHeight: 24 },
  dots: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  dotButton: { width: 56, height: 56, alignItems: "center", justifyContent: "center" },
  dot: { width: 9, height: 9, borderRadius: 6, backgroundColor: colors.strongBorder },
  activeDot: { backgroundColor: colors.primary, width: 22 },
  buttons: { flexDirection: "row", gap: 8, paddingHorizontal: 16, paddingBottom: 12 },
  button: { flex: 1 },
});

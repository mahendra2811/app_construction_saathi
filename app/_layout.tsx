import {
  QueryClient,
  QueryClientProvider,
  focusManager,
  onlineManager,
} from "@tanstack/react-query";
import { useFonts } from "expo-font";
import { Stack, type ErrorBoundaryProps } from "expo-router";
import { Button, Copy, Screen } from "@/src/ui/primitives";
import * as Network from "expo-network";
import { isOffline } from "@/src/infra/connectivity";
import { AppState } from "react-native";
import { AdsProvider } from "@/src/features/ads/AdsProvider";
import { UnsavedChangesProvider } from "@/src/ui/UnsavedChanges";

const cache = new QueryClient({ defaultOptions: { queries: { staleTime: 20_000, retry: false } } });

focusManager.setEventListener((setFocused) => {
  const subscription = AppState.addEventListener("change", (state) =>
    setFocused(state === "active"),
  );
  return () => subscription.remove();
});

onlineManager.setEventListener((setOnline) => {
  const update = (state: Network.NetworkState) => setOnline(!isOffline(state));
  const subscription = Network.addNetworkStateListener(update);
  void Network.getNetworkStateAsync()
    .then(update)
    .catch(() => undefined);
  return () => subscription.remove();
});

export default function RootLayout() {
  const [loaded, error] = useFonts({
    SaathiInter: require("../assets/fonts/Inter-Regular.ttf"),
    SaathiInterMedium: require("../assets/fonts/Inter-Medium.ttf"),
    SaathiInterSemibold: require("../assets/fonts/Inter-Semibold.ttf"),
    SaathiInterBold: require("../assets/fonts/Inter-Bold.ttf"),
    SaathiPhosphor: require("../assets/fonts/Phosphor-Regular.ttf"),
  });
  if (!loaded && !error) return null;
  return (
    <QueryClientProvider client={cache}>
      <AdsProvider>
        <UnsavedChangesProvider>
          <Stack screenOptions={{ headerShown: false }} />
        </UnsavedChangesProvider>
      </AdsProvider>
    </QueryClientProvider>
  );
}

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return (
    <Screen title="Construction Saathi">
      <Copy error>Something stopped this screen from opening. Try loading it again.</Copy>
      <Button
        title="Try again"
        onPress={() => {
          void retry();
        }}
      />
    </Screen>
  );
}

import { QueryClient, QueryClientProvider, focusManager, onlineManager } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as Network from "expo-network";
import { AppState } from "react-native";

const cache = new QueryClient({ defaultOptions: { queries: { staleTime: 20_000, retry: false } } });

focusManager.setEventListener((setFocused) => {
  const subscription = AppState.addEventListener("change", (state) => setFocused(state === "active"));
  return () => subscription.remove();
});

onlineManager.setEventListener((setOnline) => {
  const update = (state: Network.NetworkState) => setOnline(state.isConnected !== false && state.isInternetReachable !== false);
  const subscription = Network.addNetworkStateListener(update);
  void Network.getNetworkStateAsync().then(update).catch(() => undefined);
  return () => subscription.remove();
});

export default function RootLayout() {
  return <QueryClientProvider client={cache}><Stack screenOptions={{ headerShown: false }} /></QueryClientProvider>;
}

import type { NetworkState } from "expo-network";

export function isOffline(state: NetworkState) {
  return state.isConnected === false || state.isInternetReachable === false;
}

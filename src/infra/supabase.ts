import "react-native-url-polyfill/auto";
import "./pkce";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { AppState } from "react-native";

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const storageOptions = { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY };

// Commit the manifest last so an interrupted refresh leaves the previous session readable.
const storage = {
  async getItem(key: string) {
    const manifest = await readManifest(key);
    if (!manifest) return null;
    const parts = await Promise.all(
      Array.from({ length: manifest.count }, (_, i) =>
        SecureStore.getItemAsync(`${key}.${manifest.slot}.${i}`, storageOptions),
      ),
    );
    return parts.every((part) => part !== null) ? parts.join("") : null;
  },
  async setItem(key: string, value: string) {
    const previous = await readManifest(key);
    const slot = previous?.slot === "a" ? "b" : "a";
    const parts = value.match(/.{1,350}/gsu) ?? [""];
    for (const [i, part] of parts.entries()) {
      await SecureStore.setItemAsync(`${key}.${slot}.${i}`, part, storageOptions);
    }
    await SecureStore.setItemAsync(
      key,
      JSON.stringify({ slot, count: parts.length }),
      storageOptions,
    );
    if (previous) await removeParts(key, previous);
  },
  async removeItem(key: string) {
    const manifest = await readManifest(key);
    await SecureStore.deleteItemAsync(key, storageOptions);
    if (manifest) await removeParts(key, manifest);
  },
};

type Manifest = { slot: "a" | "b"; count: number };

async function readManifest(key: string): Promise<Manifest | null> {
  const value = await SecureStore.getItemAsync(key, storageOptions);
  if (!value) return null;
  let manifest: Partial<Manifest>;
  try {
    manifest = JSON.parse(value) as Partial<Manifest>;
    if (!manifest || typeof manifest !== "object") return null;
  } catch {
    return null;
  }
  if (
    (manifest.slot !== "a" && manifest.slot !== "b") ||
    !Number.isInteger(manifest.count) ||
    (manifest.count ?? 0) < 1 ||
    (manifest.count ?? 0) > 256
  )
    return null;
  return manifest as Manifest;
}

async function removeParts(key: string, manifest: Manifest) {
  await Promise.all(
    Array.from({ length: manifest.count }, (_, i) =>
      SecureStore.deleteItemAsync(`${key}.${manifest.slot}.${i}`, storageOptions),
    ),
  );
}

const client =
  url && publishableKey
    ? createClient(url, publishableKey, {
        auth: {
          storage,
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: false,
          flowType: "pkce",
        },
      })
    : null;

export const supabase = client;

if (client) {
  AppState.addEventListener("change", (state) => {
    if (state === "active") client.auth.startAutoRefresh();
    else client.auth.stopAutoRefresh();
  });
}

export function db() {
  if (!client)
    throw new Error("Configure the hosted Supabase URL and publishable key to continue.");
  return client;
}

export function workspaceStorage(grant: string, bucket = "field-evidence") {
  if (!url || !publishableKey) throw new Error("Supabase configuration is unavailable.");
  return createClient(url, publishableKey, {
    accessToken: async () => {
      const { data, error } = await db().auth.getSession();
      if (error || !data.session) throw new Error("Sign in again to access files.");
      return data.session.access_token;
    },
    global: { headers: { "x-workspace-grant": grant } },
  }).storage.from(bucket);
}

const duplicateRecordMessages: Record<string, string> = {
  companies_username_unique: "That company username is already taken. Try another.",
  driver_pending_switch: "This driver already has a pending vehicle switch request.",
  driver_active_vehicle: "This driver already has an active vehicle assignment.",
  vehicle_active_assignment: "This vehicle already has an active driver assignment.",
  material_name_scope: "An active material with this name already exists for this scope.",
  material_receipt_once: "This dispatch has already been received.",
  salary_rates_person_id_effective_date_key:
    "A salary rate is already recorded for this person and date.",
  vehicle_types_company_id_name_key: "A vehicle type with this name already exists.",
  vehicles_company_id_registration_key: "A vehicle with this registration already exists.",
};

function rpcErrorMessage(error: { code: string; message: string }) {
  if (error.code === "23505") {
    const constraint = error.message.match(/unique constraint "([a-z0-9_]+)"/)?.[1];
    return (
      (constraint && duplicateRecordMessages[constraint]) ||
      "A matching record already exists. Refresh and check the latest records."
    );
  }
  if (["22P02", "22003", "22007", "22008"].includes(error.code))
    return "Check that the values and dates you entered are valid.";
  if (error.code === "23514" && error.message.includes("violates check constraint"))
    return "One of the values is outside the allowed limits.";
  return error.message;
}

export async function queryRpc<T>(
  name: string,
  args: Record<string, unknown>,
  signal?: AbortSignal,
): Promise<T> {
  const request = db().rpc(name, args);
  const { data, error } = await (signal ? request.abortSignal(signal) : request);
  if (error) throw new Error(rpcErrorMessage(error));
  return data as T;
}

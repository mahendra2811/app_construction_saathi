import * as Linking from "expo-linking";

const configuredOrigin = process.env.EXPO_PUBLIC_APP_LINK_ORIGIN;

function httpsOrigin() {
  if (!configuredOrigin) return undefined;
  try {
    const url = new URL(configuredOrigin);
    return url.protocol === "https:" && !url.username && !url.password ? url.origin : undefined;
  } catch {
    return undefined;
  }
}

export function applicationLink(path: string, queryParams?: Record<string, string>) {
  const origin = httpsOrigin();
  if (!origin) return Linking.createURL(path, { queryParams });
  const url = new URL(`/${path}`, origin);
  for (const [name, value] of Object.entries(queryParams ?? {})) url.searchParams.set(name, value);
  return url.href;
}

export function linkPath(input: string) {
  const parts = Linking.parse(input);
  if (parts.scheme === "https") {
    if (!httpsOrigin() || new URL(input).origin !== httpsOrigin()) return undefined;
    return parts.path?.replace(/^\/+/, "");
  }
  return [parts.hostname, parts.path].filter(Boolean).join("/");
}

export const isUuid = (value: unknown): value is string =>
  typeof value === "string" &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);

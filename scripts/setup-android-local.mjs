import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const status = JSON.parse(execFileSync("supabase", ["status", "--output-format", "json"], { encoding: "utf8" }));
const { API_URL, PUBLISHABLE_KEY, ANON_KEY } = status.env ?? status;
const url = new URL(API_URL);
if (url.hostname !== "127.0.0.1" && url.hostname !== "localhost") throw new Error("Expected a local Supabase project.");
url.hostname = "10.0.2.2";
writeFileSync(".env.local", `EXPO_PUBLIC_SUPABASE_URL=${url.origin}\nEXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=${PUBLISHABLE_KEY ?? ANON_KEY}\n`, { mode: 0o600, flag: "wx" });

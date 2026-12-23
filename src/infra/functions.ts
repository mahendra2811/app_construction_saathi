import { db } from "./supabase";

/** Calls an Edge Function and surfaces the message it wrote for the user. */
export async function callFunction<T>(
  name: string,
  body: Record<string, unknown>,
  fallback: string,
) {
  const { data, error } = await db().functions.invoke(name, { body });
  if (!error) return data as T;
  const response: unknown = error.context;
  const details =
    response instanceof Response
      ? ((await response.json().catch(() => undefined)) as { message?: unknown } | undefined)
      : undefined;
  throw new Error(typeof details?.message === "string" ? details.message : fallback);
}

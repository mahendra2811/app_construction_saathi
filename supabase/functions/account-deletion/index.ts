import { createClient } from "npm:@supabase/supabase-js@2.119.2";

Deno.serve(async (request) => {
  const publicOrigin = Deno.env.get("ACCOUNT_DELETION_PUBLIC_ORIGIN");
  const origin = request.headers.get("Origin");
  const headers = { "Cache-Control": "no-store", Vary: "Origin" };
  if (origin && origin !== publicOrigin) return new Response(null, { status: 403, headers });
  if (origin && publicOrigin === origin)
    Object.assign(headers, {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "authorization, apikey, content-type, x-client-info",
    });
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return new Response(null, { status: 405, headers });
  const respond = (body: unknown, status: number) => Response.json(body, { status, headers });

  const endpoint = Deno.env.get("SUPABASE_URL");
  const publicKey = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceKey =
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
  if (!endpoint || !publicKey || !serviceKey)
    return respond({ message: "Account deletion is unavailable." }, 503);
  const auth = { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false };
  const service = createClient(endpoint, serviceKey, { auth });
  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ message: "Enter valid request details." }, 400);
  }

  if (body?.source === "web") {
    if (!origin || origin !== publicOrigin)
      return respond({ message: "Open the official account deletion page." }, 403);
    if (typeof body.email !== "string" || body.email.length > 254 || body.website)
      return respond({ message: "Enter the email used for your account." }, 400);
    const { error } = await service.rpc("enqueue_account_deletion", {
      p_user: null,
      p_email: body.email,
    });
    if (error)
      return respond(
        {
          message:
            error.code === "54000" ? "Please try again later." : "Could not submit the request.",
        },
        error.code === "54000" ? 429 : 400,
      );
    return respond({ submitted: true }, 202);
  }

  const bearer = request.headers.get("Authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!bearer) return respond({ message: "Sign in before requesting deletion." }, 401);
  const client = createClient(endpoint, publicKey, { auth });
  const { data: identity, error: identityError } = await client.auth.getUser(bearer);
  const account = identity?.user;
  if (identityError || !account?.email)
    return respond({ message: "Sign in again before requesting deletion." }, 401);
  if (typeof body?.password !== "string" || !body.password || body.password.length > 1024)
    return respond({ message: "Enter your current password." }, 400);
  const { data: verified, error: verificationError } = await client.auth.signInWithPassword({
    email: account.email,
    password: body.password,
  });
  if (verificationError || verified.user?.id !== account.id)
    return respond({ message: "Could not verify your password." }, 403);
  await client.auth.signOut({ scope: "local" });
  const { data, error } = await service.rpc("enqueue_account_deletion", { p_user: account.id });
  if (error)
    return respond(
      { message: error.code === "23514" ? error.message : "Could not submit the request." },
      error.code === "23514" ? 409 : 500,
    );
  // Older access tokens lose tenant access via the pending-request check in verified_email().
  await service.auth.admin.signOut(bearer, "global");
  return respond({ reference: data }, 202);
});

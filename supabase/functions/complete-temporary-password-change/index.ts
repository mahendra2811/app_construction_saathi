import { createClient } from "npm:@supabase/supabase-js@2.119.2";

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer "))
    return Response.json({ message: "Sign in first." }, { status: 401 });
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
  if (!url || !anon || !service)
    return Response.json({ message: "Password update is unavailable." }, { status: 503 });
  try {
    const { password } = await request.json();
    if (typeof password !== "string" || password.length < 12 || password.length > 128)
      return Response.json(
        { message: "Use a password between 12 and 128 characters." },
        { status: 400 },
      );
    const caller = createClient(url, anon, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await caller.auth.getUser();
    if (error || !data.user || data.user.app_metadata.force_password_change !== true)
      return Response.json(
        { message: "This login does not require a temporary password change." },
        { status: 403 },
      );
    const admin = createClient(url, service, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error: guardError } = await admin.rpc("service_complete_temporary_password_guard", {
      p_user: data.user.id,
    });
    if (guardError) throw guardError;
    const { error: updateError } = await admin.auth.admin.updateUserById(data.user.id, {
      password,
      app_metadata: { ...data.user.app_metadata, force_password_change: false },
    });
    if (updateError) throw updateError;
    return Response.json({ updated: true });
  } catch (error) {
    console.error(
      "Temporary password change failed",
      error instanceof Error ? error.message : "unknown error",
    );
    return Response.json(
      {
        message: "Could not update the password. Try again or contact your company administrator.",
      },
      { status: 400 },
    );
  }
});

import { createClient } from "npm:@supabase/supabase-js@2.119.2";

/**
 * Whether this session began with a code sent to the email address. Read only after getUser() has
 * verified the token. The app has no phone sign-in, so an OTP session always means email.
 */
function openedByEmailCode(token: string) {
  const part = token.split(".")[1] ?? "";
  const claims: { amr?: { method?: string }[] } = JSON.parse(
    atob(part.replaceAll("-", "+").replaceAll("_", "/")),
  );
  return (
    Array.isArray(claims.amr) &&
    claims.amr.some((item) => ["otp", "magiclink", "recovery"].includes(item?.method ?? ""))
  );
}

/** Replaces an Owner-issued password. With an email code it also confirms the email address. */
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
    // bcrypt reads 72 bytes; a longer password would be cut without warning.
    if (
      typeof password !== "string" ||
      password.length < 8 ||
      new TextEncoder().encode(password).length > 72
    )
      return Response.json({ message: "Use a password of 8 to 72 characters." }, { status: 400 });
    const options = { auth: { persistSession: false, autoRefreshToken: false } };
    const token = authorization.slice(7);
    const caller = createClient(url, anon, options);
    const { data, error } = await caller.auth.getUser(token);
    if (error || !data.user?.email)
      return Response.json({ message: "Sign in again to continue." }, { status: 401 });
    const user = data.user;
    const admin = createClient(url, service, options);
    const { data: state, error: stateError } = await admin.rpc("service_temporary_password_state", {
      p_user: user.id,
    });
    if (stateError) throw stateError;
    const byEmail = openedByEmailCode(token);
    const login = state as { mustChange: boolean; expired: boolean; emailProven: boolean } | null;
    const flagged = user.app_metadata.force_password_change === true;
    if (!login || (!login.mustChange && !flagged && !(byEmail && !login.emailProven)))
      return Response.json(
        { message: "This login does not need a password change." },
        { status: 403 },
      );
    if (login.expired && !byEmail)
      return Response.json(
        {
          message:
            "This temporary password has expired. Ask your company Owner for a new one, or use Forgot password.",
        },
        { status: 403 },
      );
    // The Owner knows the temporary password, so it must not be kept.
    const same = await caller.auth.signInWithPassword({ email: user.email, password });
    if (same.data.session) {
      await caller.auth.signOut({ scope: "local" });
      return Response.json(
        { message: "Choose a password different from the current one." },
        { status: 400 },
      );
    }
    // Password first, then the guard: if a step fails, the login stays locked and can be retried.
    const { error: updateError } = await admin.auth.admin.updateUserById(user.id, { password });
    if (updateError) {
      if (updateError.code === "weak_password")
        return Response.json(
          { message: "Choose a stronger password with letters and numbers." },
          { status: 400 },
        );
      throw updateError;
    }
    // Ends every earlier session, including any opened with the temporary password.
    const { error: sessionError } = await admin.auth.admin.signOut(token, "global");
    if (sessionError) throw sessionError;
    const { error: guardError } = await admin.rpc("service_complete_temporary_password_guard", {
      p_user: user.id,
      p_email_proven: byEmail,
    });
    if (guardError) throw guardError;
    const { error: flagError } = await admin.auth.admin.updateUserById(user.id, {
      app_metadata: {
        ...user.app_metadata,
        force_password_change: false,
        email_unconfirmed: !(byEmail || login.emailProven),
      },
    });
    if (flagError) throw flagError;
    return Response.json({ updated: true });
  } catch (error) {
    console.error(
      "Temporary password change failed",
      (error as { code?: string } | null)?.code ?? "unknown",
    );
    return Response.json(
      { message: "Could not update the password. Sign in again and retry." },
      { status: 500 },
    );
  }
});

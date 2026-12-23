import { createClient } from "npm:@supabase/supabase-js@2.119.2";

function temporaryPassword() {
  const bytes = crypto.getRandomValues(new Uint8Array(30));
  const random = Array.from(
    bytes,
    (byte) => "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%"[byte % 58],
  ).join("");
  return `${random}A7!`;
}

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer "))
    return Response.json({ message: "Sign in first." }, { status: 401 });
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
  if (!url || !anon || !service)
    return Response.json({ message: "Temporary access is unavailable." }, { status: 503 });
  try {
    const body = await request.json();
    if (body.ownerConfirmedEmailAuthorization !== true)
      return Response.json(
        { message: "Confirm that you are authorized to provide access to this email address." },
        { status: 400 },
      );
    const caller = createClient(url, anon, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: actorData, error: actorError } = await caller.auth.getUser();
    if (actorError || !actorData.user)
      return Response.json({ message: "Sign in again to continue." }, { status: 401 });
    if (
      actorData.user.email?.toLowerCase() ===
      String(body.email ?? "")
        .trim()
        .toLowerCase()
    )
      return Response.json(
        { message: "Use account settings to change your own password." },
        { status: 400 },
      );
    const { data: invite, error: inviteError } = await caller.rpc("save_staff_and_invite", {
      p_grant: body.grant,
      p_operation: body.operation,
      p_person: {
        id: body.personId ?? undefined,
        name: body.name,
        email: body.email,
        phone: body.phone,
        skill: body.skill || null,
        siteId: body.workSite,
      },
      p_role: body.role,
      p_access_site: body.site ?? null,
    });
    if (inviteError)
      return Response.json(
        {
          message:
            inviteError.code === "PGRST202" ||
            inviteError.message.toLowerCase().includes("schema cache")
              ? "Staff invitations are not fully enabled on this database yet. Apply the latest Supabase migrations and reload the API schema."
              : inviteError.message,
        },
        {
          status: inviteError.code === "42501" ? 403 : inviteError.code === "PGRST202" ? 503 : 400,
        },
      );
    const saved = invite as {
      email: string;
      person_id: string;
      company_id: string;
      token: string;
      company_name: string;
      site_name: string | null;
    };
    const admin = createClient(url, service, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: foundId, error: findError } = await admin.rpc("service_find_auth_user", {
      p_email: saved.email,
    });
    if (findError) throw findError;
    const password = temporaryPassword();
    let userId = foundId as string | null;
    if (userId) {
      const { data: current, error: getError } = await admin.auth.admin.getUserById(userId);
      if (getError || !current.user) throw new Error("Could not load the existing login.");
      const appMetadata = { ...current.user.app_metadata, force_password_change: true };
      const { error: guardError } = await admin.rpc("service_set_temporary_password_guard", {
        p_user: userId,
        p_company: saved.company_id,
        p_person: saved.person_id,
        p_actor: actorData.user.id,
        p_required: true,
      });
      if (guardError) throw guardError;
      const { error: updateError } = await admin.auth.admin.updateUserById(userId, {
        password,
        email_confirm: true,
        app_metadata: appMetadata,
      });
      if (updateError) throw updateError;
    } else {
      const { data: created, error: createError } = await admin.auth.admin.createUser({
        email: saved.email,
        password,
        email_confirm: true,
        user_metadata: { name: body.name },
        app_metadata: { force_password_change: true },
      });
      if (createError || !created.user) throw createError ?? new Error("Could not create login.");
      userId = created.user.id;
      const { error: guardError } = await admin.rpc("service_set_temporary_password_guard", {
        p_user: userId,
        p_company: saved.company_id,
        p_person: saved.person_id,
        p_actor: actorData.user.id,
        p_required: true,
      });
      if (guardError) throw guardError;
    }
    const { error: auditError } = await admin.rpc("service_log_temporary_password", {
      p_company: saved.company_id,
      p_person: saved.person_id,
      p_actor: actorData.user.id,
    });
    if (auditError) throw auditError;
    return Response.json({
      password,
      person_id: saved.person_id,
      token: saved.token,
      company_name: saved.company_name,
      site_name: saved.site_name,
    });
  } catch (error) {
    console.error(
      "Staff provisioning failed",
      error instanceof Error ? error.message : "unknown error",
    );
    return Response.json(
      { message: "Could not create temporary access. Check the staff details and try again." },
      { status: 400 },
    );
  }
});

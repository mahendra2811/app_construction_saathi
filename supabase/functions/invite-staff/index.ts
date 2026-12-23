import { createClient } from "npm:@supabase/supabase-js@2.119.2";

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer "))
    return Response.json({ message: "Sign in to send an invitation." }, { status: 401 });

  const address = Deno.env.get("INVITE_MAILPIT_URL");
  const resendKey = Deno.env.get("INVITE_RESEND_API_KEY");
  const sender = Deno.env.get("INVITE_FROM_EMAIL");
  const redirect = Deno.env.get("INVITE_APP_REDIRECT");
  const endpoint = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  if (!endpoint || !key) {
    return Response.json({ message: "Invitation service is unavailable." }, { status: 503 });
  }

  let invitationData: {
    id: string;
    token: string;
    email: string;
    company_name: string;
    site_name: string | null;
    role: string;
    person_id: string;
  };
  try {
    const body = await request.json();
    const db = createClient(endpoint, key, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await db.rpc("save_staff_and_invite", {
      p_grant: body.grant,
      p_operation: body.operation,
      p_person: {
        ...(body.person ?? {}),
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
    if (error) {
      return Response.json(
        {
          message:
            error.code === "PGRST202" || error.message.toLowerCase().includes("schema cache")
              ? "Staff invitations are not fully enabled on this database yet. Apply the latest Supabase migrations and reload the API schema."
              : error.message,
        },
        {
          status: error.code === "42501" ? 403 : error.code === "PGRST202" ? 503 : 400,
        },
      );
    }
    invitationData = dataResult(data);
  } catch {
    return Response.json(
      { message: "Could not create the invitation. Try again." },
      { status: 400 },
    );
  }

  const unavailable = (message: string) =>
    Response.json({
      sent: false,
      invitationCreated: true,
      person_id: invitationData.person_id,
      message,
    });
  if (!redirect || (!address && !(resendKey && sender))) {
    return unavailable(
      "Invitation saved. Email delivery is not configured; the invited person can accept it in the app after verifying this email, or you can share an invitation link.",
    );
  }

  let link: URL;
  try {
    link = new URL(redirect);
    if (!address && (link.protocol !== "https:" || link.username || link.password)) {
      return unavailable(
        "Invitation saved, but the invitation email link is not configured. The invited person can accept it in the app after verifying this email.",
      );
    }
    link.searchParams.set("token", invitationData.token);
  } catch {
    return unavailable(
      "Invitation saved, but the invitation email link is invalid. The invited person can accept it in the app after verifying this email.",
    );
  }

  try {
    const roleLabel = invitationData.role
      .split("_")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
    const playStoreLink =
      Deno.env.get("INVITE_PLAY_STORE_LINK") ??
      "https://play.google.com/store/apps/details?id=com.pooniya.constructionsaathi";
    const subject = `You’re invited to ${invitationData.company_name} on Construction Saathi`;
    const text = [
      `You’re invited to join ${invitationData.company_name} on Construction Saathi.`,
      `Role: ${roleLabel}`,
      `Site: ${invitationData.site_name ?? "Company-wide"}`,
      `Sign in with the verified email address ${invitationData.email}, then accept the invitation in the app.`,
      `Download Construction Saathi: ${playStoreLink}`,
      `Accept invitation: ${link.href}`,
      "This invitation expires in 7 days.",
    ].join("\n\n");
    const deadline = AbortSignal.timeout(8000);
    const delivery = address
      ? await fetch(new URL("/api/v1/send", address), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            From: { Email: "local-invitations@example.test", Name: "Construction Saathi" },
            To: [{ Email: invitationData.email }],
            Subject: subject,
            Text: text,
          }),
          signal: deadline,
        })
      : await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${resendKey}`,
            "Content-Type": "application/json",
            "Idempotency-Key": `staff-invite-${invitationData.id}`,
          },
          body: JSON.stringify({ from: sender, to: [invitationData.email], subject, text }),
          signal: deadline,
        });
    if (!delivery.ok)
      return unavailable(
        "Invitation saved, but email delivery failed. The invited person can accept it in the app after verifying this email, or you can share an invitation link.",
      );
    return Response.json({
      sent: true,
      invitationCreated: true,
      person_id: invitationData.person_id,
    });
  } catch {
    return unavailable(
      "Invitation saved, but email delivery failed. The invited person can accept it in the app after verifying this email, or you can share an invitation link.",
    );
  }
});

function dataResult(value: unknown): {
  id: string;
  token: string;
  email: string;
  company_name: string;
  site_name: string | null;
  role: string;
  person_id: string;
} {
  if (
    !value ||
    typeof value !== "object" ||
    !("id" in value) ||
    typeof value.id !== "string" ||
    !("token" in value) ||
    typeof value.token !== "string" ||
    !("email" in value) ||
    typeof value.email !== "string" ||
    !("company_name" in value) ||
    typeof value.company_name !== "string" ||
    !("site_name" in value) ||
    (value.site_name !== null && typeof value.site_name !== "string") ||
    !("role" in value) ||
    typeof value.role !== "string" ||
    !("person_id" in value) ||
    typeof value.person_id !== "string"
  ) {
    throw new Error("Invitation response was invalid.");
  }
  return {
    id: value.id,
    token: value.token,
    email: value.email,
    company_name: value.company_name,
    site_name: value.site_name,
    role: value.role,
    person_id: value.person_id,
  };
}

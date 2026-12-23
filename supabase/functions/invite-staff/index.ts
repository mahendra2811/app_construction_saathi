import { createClient } from "npm:@supabase/supabase-js@2.119.2";

type DeliveryReason = "not_configured" | "rejected" | "timeout";

Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer "))
    return Response.json({ message: "Sign in to send an invitation." }, { status: 401 });
  const endpoint = Deno.env.get("SUPABASE_URL");
  const key = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const serviceKey =
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
  if (!endpoint || !key)
    return Response.json({ message: "Invitation service is unavailable." }, { status: 503 });

  let invitation: {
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
    const caller = createClient(endpoint, key, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await caller.rpc("save_staff_and_invite", {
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
    if (error) {
      const status = error.code === "42501" ? 403 : error.code === "PGRST202" ? 503 : 400;
      return Response.json(
        {
          message:
            error.code === "PGRST202"
              ? "Invitation service is unavailable. Try again later."
              : error.message,
        },
        { status },
      );
    }
    invitation = dataResult(data);
  } catch {
    return Response.json(
      { message: "Could not create the invitation. Check the details and try again." },
      { status: 400 },
    );
  }

  const service = serviceKey
    ? createClient(endpoint, serviceKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      })
    : undefined;
  async function finish(status: "sent" | "failed", reason?: DeliveryReason) {
    const { error } = service
      ? await service.rpc("service_record_invite_delivery", {
          p_invite: invitation.id,
          p_status: status,
        })
      : { error: new Error("service key missing") };
    if (error) console.error("invite delivery state not saved", invitation.id);
    return Response.json({
      invitationCreated: true,
      delivery: status,
      reason,
      invite_id: invitation.id,
      person_id: invitation.person_id,
      token: invitation.token,
      message:
        status === "sent"
          ? `Email sent to ${invitation.email}. They need to sign in with this email.`
          : "Invitation saved, but the email was not sent. Try again or share the invitation link.",
    });
  }

  const sender = Deno.env.get("INVITE_FROM_EMAIL");
  const resendKey = Deno.env.get("INVITE_RESEND_API_KEY");
  const redirect = Deno.env.get("INVITE_APP_REDIRECT");
  if (!sender || !resendKey || !redirect) return finish("failed", "not_configured");

  let link: URL;
  try {
    link = new URL(redirect);
    if (
      link.protocol !== "https:" ||
      link.username ||
      link.password ||
      link.pathname.replace(/\/$/, "") !== "/join"
    )
      return finish("failed", "not_configured");
    link.searchParams.set("token", invitation.token);
  } catch {
    return finish("failed", "not_configured");
  }

  const roleLabel = invitation.role
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  const subject = `You're invited to ${invitation.company_name} on Construction Saathi`.replace(
    /[\r\n]+/g,
    " ",
  );
  const playStoreLink =
    Deno.env.get("INVITE_PLAY_STORE_LINK") ??
    "https://play.google.com/store/apps/details?id=com.pooniya.constructionsaathi";
  const text = [
    `You're invited to join ${invitation.company_name} on Construction Saathi.`,
    `Role: ${roleLabel}`,
    `Site: ${invitation.site_name ?? "Company-wide"}`,
    `Sign in with the verified email address ${invitation.email}, then accept the invitation in the app.`,
    `Download Construction Saathi: ${playStoreLink}`,
    `Accept invitation: ${link.href}`,
    "This invitation expires in 7 days.",
  ].join("\n\n");
  const html = `<p>You're invited to join <strong>${escapeHtml(invitation.company_name)}</strong> on Construction Saathi.</p><p>Role: ${escapeHtml(roleLabel)}<br>Site: ${escapeHtml(invitation.site_name ?? "Company-wide")}</p><p>Sign in with the verified email address ${escapeHtml(invitation.email)}, then accept the invitation in the app.</p><p><a href="${escapeHtml(playStoreLink)}">Download Construction Saathi</a></p><p><a href="${escapeHtml(link.href)}">Accept invitation</a></p><p>This invitation expires in 7 days.</p>`;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
        "Idempotency-Key": `staff-invite-${invitation.id}`,
      },
      body: JSON.stringify({ from: sender, to: [invitation.email], subject, text, html }),
      signal: AbortSignal.timeout(8000),
    });
    console.info("invite delivery provider response", invitation.id, response.status);
    if (!response.ok) return finish("failed", "rejected");
    return finish("sent");
  } catch (error) {
    const timedOut = error instanceof DOMException && error.name === "TimeoutError";
    console.info(
      "invite delivery provider error",
      invitation.id,
      timedOut ? "timeout" : "rejected",
    );
    return finish("failed", timedOut ? "timeout" : "rejected");
  }
});

function escapeHtml(value: string) {
  return value.replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character]!,
  );
}

function dataResult(value: unknown): {
  id: string;
  token: string;
  email: string;
  company_name: string;
  site_name: string | null;
  role: string;
  person_id: string;
} {
  if (!value || typeof value !== "object") throw new Error("Invalid invite result.");
  const data = value as Record<string, unknown>;
  if (
    typeof data.id !== "string" ||
    typeof data.token !== "string" ||
    typeof data.email !== "string" ||
    typeof data.company_name !== "string" ||
    !(data.site_name === null || typeof data.site_name === "string") ||
    typeof data.role !== "string" ||
    typeof data.person_id !== "string"
  )
    throw new Error("Invalid invite result.");
  return data as ReturnType<typeof dataResult>;
}

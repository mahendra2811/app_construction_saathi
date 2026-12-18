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
  if ((!address && !(resendKey && sender)) || !redirect || !endpoint || !key) {
    return Response.json({ message: "Invitation email delivery is unavailable." }, { status: 503 });
  }

  try {
    const link = new URL(redirect);
    if (!address && (link.protocol !== "https:" || link.username || link.password)) {
      return Response.json({ message: "The invitation URL is not configured." }, { status: 503 });
    }
    const body = await request.json();
    const db = createClient(endpoint, key, {
      global: { headers: { Authorization: authorization } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data, error } = await db.rpc("create_invite", {
      p_grant: body.grant,
      p_email: body.email,
      p_role: body.role,
      p_site: body.site ?? null,
    });
    if (error) {
      return Response.json(
        { message: error.message },
        { status: error.code === "42501" ? 403 : 400 },
      );
    }

    link.searchParams.set("token", data.token);
    const subject = "Join Construction Saathi";
    const text = `Open this link and sign in with the email that received it:\n${link.href}`;
    const deadline = AbortSignal.timeout(8000);
    const delivery = address
      ? await fetch(new URL("/api/v1/send", address), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            From: { Email: "local-invitations@example.test", Name: "Construction Saathi" },
            To: [{ Email: data.email }],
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
            "Idempotency-Key": `staff-invite-${data.id}`,
          },
          body: JSON.stringify({ from: sender, to: [data.email], subject, text }),
          signal: deadline,
        });
    if (!delivery.ok) {
      return Response.json(
        { message: "The email could not be delivered. Try again or use the share option." },
        { status: 502 },
      );
    }
    return Response.json({ sent: true });
  } catch {
    return Response.json({ message: "Could not send the invitation. Try again." }, { status: 502 });
  }
});

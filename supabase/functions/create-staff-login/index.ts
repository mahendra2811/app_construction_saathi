import { createClient } from "npm:@supabase/supabase-js@2.119.2";

// No characters that look alike when read from a message or typed on a phone.
const letters = "ABCDEFGHJKMNPQRSTUVWXYZ";
const digits = "23456789";

function pick(from: string, count: number) {
  const limit = 256 - (256 % from.length);
  let result = "";
  while (result.length < count) {
    for (const byte of crypto.getRandomValues(new Uint8Array(count * 2)))
      if (byte < limit && result.length < count) result += from[byte % from.length];
  }
  return result;
}

// Example: Cs-K7MP-Q9XT-48. The fixed parts satisfy hosted letter, digit and symbol rules.
const temporaryPassword = () =>
  `Cs-${pick(letters + digits, 4)}-${pick(letters + digits, 4)}-${pick(digits, 2)}`;

function reply(body: Record<string, unknown>, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

type Failure = { code?: string; message: string };
// 42501 and 22023 are raised by our own SQL with text written for the Owner.
function refuse(error: Failure) {
  if (error.code === "42501") return reply({ message: error.message }, 403);
  if (error.code === "22023" || error.code === "23514")
    return reply(
      { message: error.code === "22023" ? error.message : "Check the staff details." },
      400,
    );
  throw error;
}

/** Adds a staff member with a temporary password, or replaces one the Owner still manages. */
Deno.serve(async (request) => {
  if (request.method !== "POST") return new Response(null, { status: 405 });
  const authorization = request.headers.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) return reply({ message: "Sign in first." }, 401);
  const url = Deno.env.get("SUPABASE_URL");
  const anon = Deno.env.get("SUPABASE_ANON_KEY") ?? Deno.env.get("SUPABASE_PUBLISHABLE_KEY");
  const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
  if (!url || !anon || !service)
    return reply({ message: "Staff logins are unavailable. Try again later." }, 503);

  try {
    const body = await request.json();
    const options = { auth: { persistSession: false, autoRefreshToken: false } };
    const caller = createClient(url, anon, {
      ...options,
      global: { headers: { Authorization: authorization } },
    });
    const admin = createClient(url, service, options);
    const { data: actor, error: actorError } = await caller.auth.getUser(authorization.slice(7));
    if (actorError || !actor.user) return reply({ message: "Sign in again to continue." }, 401);

    const password = temporaryPassword();
    const issue = (user: string, company: string, person: string, invite: string | null) =>
      admin.rpc("service_issue_temporary_password", {
        p_actor: actor.user.id,
        p_user: user,
        p_company: company,
        p_person: person,
        p_invite: invite,
      });
    // The guard goes on first, so a failure part-way leaves the login locked, never open.
    async function reset(user: string, company: string, person: string, invite: string | null) {
      const { error } = await issue(user, company, person, invite);
      if (error) return refuse(error);
      const { data: current, error: readError } = await admin.auth.admin.getUserById(user);
      if (readError || !current.user) throw readError ?? new Error("login missing");
      const { error: updateError } = await admin.auth.admin.updateUserById(user, {
        password,
        app_metadata: { ...current.user.app_metadata, force_password_change: true },
      });
      if (updateError) throw updateError;
    }

    if (body.resetUser) {
      // Runs as the Owner, so only logins this Owner manages are listed.
      const { data, error } = await caller.rpc("staff_logins", { p_grant: body.grant });
      if (error) return refuse(error);
      const login = (
        data as {
          user_id: string;
          person_id: string;
          company_id: string;
          email: string;
          name: string;
        }[]
      ).find((item) => item.user_id === body.resetUser);
      if (!login) return reply({ message: "This person manages their own password." }, 403);
      const refused = await reset(login.user_id, login.company_id, login.person_id, null);
      return (
        refused ?? reply({ status: "created", email: login.email, name: login.name, password })
      );
    }

    const { data: saved, error: saveError } = await caller.rpc("save_staff_and_invite", {
      p_grant: body.grant,
      p_operation: body.operation,
      p_person: {
        id: body.personId ?? undefined,
        name: body.name,
        email: body.email,
        phone: body.phone,
        siteId: body.workSite,
      },
      p_role: body.role,
      p_access_site: body.site ?? null,
    });
    if (saveError) return refuse(saveError);
    const staff = saved as { id: string; email: string; person_id: string; company_id: string };
    const { data: plan, error: planError } = await admin.rpc("service_prepare_staff_login", {
      p_actor: actor.user.id,
      p_invite: staff.id,
    });
    if (planError) return refuse(planError);
    const { action, userId } = plan as {
      action: "create" | "reset" | "existing";
      userId: string | null;
    };
    // Never touch the password of an account that already belongs to somebody.
    const existing = () => reply({ status: "existing", email: staff.email, name: body.name });
    if (action === "existing") return existing();
    if (action === "reset") {
      const refused = await reset(userId!, staff.company_id, staff.person_id, staff.id);
      return refused ?? reply({ status: "created", email: staff.email, name: body.name, password });
    }

    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: staff.email,
      password,
      email_confirm: true,
      user_metadata: { name: body.name },
      app_metadata: { force_password_change: true, email_unconfirmed: true },
    });
    // Somebody registered this address between the two steps.
    if (createError?.code === "email_exists") return existing();
    if (createError || !created.user) throw createError ?? new Error("login not created");
    const { error: guardError } = await issue(
      created.user.id,
      staff.company_id,
      staff.person_id,
      staff.id,
    );
    if (guardError) {
      await admin.auth.admin.deleteUser(created.user.id);
      return refuse(guardError);
    }
    return reply({ status: "created", email: staff.email, name: body.name, password });
  } catch (error) {
    // Log the kind of failure only: messages can repeat the staff member's details.
    console.error("create-staff-login failed", (error as Failure | null)?.code ?? "unknown");
    return reply({ message: "Could not create the staff login. Try again." }, 500);
  }
});

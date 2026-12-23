import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const statusResult = JSON.parse(
  execFileSync("supabase", ["status", "--output-format", "json"], { encoding: "utf8" }),
);
const status = statusResult.env ?? statusResult;
const endpoint = status.API_URL ?? status.PROJECT_URL;
const databaseUrl = status.DB_URL;
const publicKey = status.PUBLISHABLE_KEY ?? status.ANON_KEY;
const privateKey = status.SERVICE_ROLE_KEY ?? status.SECRET_KEY;
for (const url of [endpoint, databaseUrl]) {
  assert.match(new URL(url).hostname, /^(localhost|127\.0\.0\.1)$/);
}
const options = {
  auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
};
const admin = createClient(endpoint, privateKey, options);
const clients = {};
const suffix = randomUUID().slice(0, 8);
const password = `Fixture-${randomUUID()}`;

async function verifiedUser(name) {
  const email = `${name}-${suffix}@example.test`;
  const created = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  assert.ifError(created.error);
  const client = createClient(endpoint, publicKey, options);
  const signedIn = await client.auth.signInWithPassword({ email, password });
  assert.ifError(signedIn.error);
  clients[name] = { client, email, id: created.data.user.id };
  return clients[name];
}

async function rpc(client, name, args) {
  const result = await client.rpc(name, args);
  assert.ifError(result.error ? new Error(result.error.message) : null);
  return result.data;
}

async function denied(client, name, args) {
  const result = await client.rpc(name, args);
  assert.equal(result.error?.code, "42501", `${name} should reject the caller`);
}

function sql(command) {
  return execFileSync("psql", [databaseUrl, "-X", "-q", "-v", "ON_ERROR_STOP=1", "-Atc", command], {
    encoding: "utf8",
  }).trim();
}

const owner = await verifiedUser("owner");
const otherOwner = await verifiedUser("other-owner");
const outsider = await verifiedUser("outsider");
const mixed = await verifiedUser("mixed");
const operation = randomUUID();
const [grantA, retryGrant] = await Promise.all([
  rpc(owner.client, "create_company", { p_name: "Fixture Construction A", p_operation: operation }),
  rpc(owner.client, "create_company", { p_name: "Fixture Construction A", p_operation: operation }),
]);
assert.equal(grantA, retryGrant);
const grantB = await rpc(otherOwner.client, "create_company", {
  p_name: "Fixture Construction B",
  p_operation: randomUUID(),
});
const siteA = await rpc(owner.client, "create_first_site", {
  p_grant: grantA,
  p_name: "Foundation Site A",
});
const siteB = await rpc(otherOwner.client, "create_first_site", {
  p_grant: grantB,
  p_name: "Foundation Site B",
});
const companyA = (await rpc(owner.client, "workspaces"))[0].company_id;
const anotherSiteA = sql(
  `insert into app_private.sites(company_id,name) values ('${companyA}','Second Site A') returning id`,
);
await denied(owner.client, "workspace_home", { p_grant: grantB });
await denied(outsider.client, "invite_sites", { p_grant: grantA });
assert.deepEqual(await rpc(outsider.client, "workspaces"), []);

async function invite(inviter, grant, recipient, role, site) {
  return rpc(inviter, "create_invite", {
    p_grant: grant,
    p_email: recipient.email,
    p_role: role,
    p_site: site,
  });
}

async function inviteStaff(inviter, grant, recipient, role, accessSite, workSite = accessSite) {
  return rpc(inviter, "save_staff_and_invite", {
    p_grant: grant,
    p_operation: randomUUID(),
    p_person: {
      name: recipient.name ?? role,
      email: recipient.email,
      phone: recipient.phone ?? "1234567890",
      skill: "SKILLED",
      siteId: workSite,
    },
    p_role: role,
    p_access_site: accessSite,
  });
}

let workerGrant;
for (const role of ["site_manager", "accountant", "supervisor", "driver", "worker"]) {
  const user = await verifiedUser(role);
  const sent = await inviteStaff(
    owner.client,
    grantA,
    user,
    role,
    role === "accountant" ? null : siteA,
  );
  await denied(outsider.client, "accept_company_invite", { p_invite: sent.id });
  await denied(outsider.client, "accept_invite", { p_token: sent.token });
  const review = await rpc(user.client, "review_invite", { p_token: sent.token });
  assert.equal(review.role, role);
  const [grant, replayGrant] = await Promise.all([
    rpc(user.client, "accept_company_invite", { p_invite: sent.id }),
    rpc(user.client, "accept_company_invite", { p_invite: sent.id }),
  ]);
  assert.equal(replayGrant, grant);
  assert.equal(await rpc(user.client, "accept_invite", { p_token: sent.token }), grant);
  assert.equal(
    sql(
      `select count(*) from app_private.audit where action='invite.accepted' and target_id='${sent.id}'`,
    ),
    "1",
  );
  assert.equal((await rpc(user.client, "workspace_home", { p_grant: grant })).role, role);
  await denied(user.client, "invite_sites", { p_grant: grant });
  if (role === "worker") workerGrant = grant;
}
for (const [inviter, grant, role, site] of [
  [owner.client, grantA, "worker", siteA],
  [owner.client, grantA, "accountant", null],
  [owner.client, grantA, "site_manager", siteA],
  [otherOwner.client, grantB, "worker", siteB],
]) {
  const sent = await inviteStaff(
    inviter,
    grant,
    mixed,
    role,
    role === "accountant" ? null : site,
    grant === grantB ? siteB : siteA,
  );
  await rpc(mixed.client, "accept_invite", { p_token: sent.token });
}
assert.equal((await rpc(mixed.client, "workspaces")).length, 4);
assert.equal(
  sql(
    `select count(*) from app_private.people where company_id='${companyA}' and email='${mixed.email}' and active`,
  ),
  "1",
);
const differentSiteInvite = await owner.client.rpc("save_staff_and_invite", {
  p_grant: grantA,
  p_operation: randomUUID(),
  p_person: {
    name: "Mixed",
    email: mixed.email,
    phone: "1234567890",
    siteId: anotherSiteA,
  },
  p_role: "worker",
  p_access_site: anotherSiteA,
});
assert.equal(differentSiteInvite.error?.code, "22023");
await denied(mixed.client, "workspace_home", { p_grant: workerGrant });
await denied(mixed.client, "service_record_invite_delivery", {
  p_invite: randomUUID(),
  p_status: "sent",
});
const revoked = await invite(owner.client, grantA, outsider, "worker", siteA);
const current = await invite(owner.client, grantA, outsider, "worker", siteA);
await denied(outsider.client, "review_invite", { p_token: revoked.token });
sql(
  `update app_private.invites set expires_at = now() - interval '1 second' where id = '${current.id}'`,
);
await denied(outsider.client, "accept_invite", { p_token: current.token });
sql(
  `update app_private.memberships set active = false where company_id = '${companyA}' and user_id = '${clients.worker.id}'`,
);
await denied(clients.worker.client, "workspace_home", { p_grant: workerGrant });
await denied(createClient(endpoint, publicKey, options), "workspaces");
console.log(
  "PASS: two tenants, six roles, multi-role + multi-site, concurrent company creation, invited-email checks, replay, expiry, revoked access and scoped reads.",
);

const mail = new URL(status.MAILPIT_URL ?? status.INBUCKET_URL);
assert.match(mail.hostname, /^(localhost|127\.0\.0\.1)$/);
const callback = "constructionsaathi-development://auth/callback";
const publicClient = createClient(endpoint, publicKey, {
  auth: { ...options.auth, flowType: "pkce" },
});
const publicEmail = `signup-${suffix}@example.test`;
const signedUp = await publicClient.auth.signUp({
  email: publicEmail,
  password,
  options: { emailRedirectTo: callback, data: { name: "Signup fixture" } },
});
assert.ifError(signedUp.error);
assert(
  signedUp.data.session,
  "Local signup should return a session without waiting for email confirmation.",
);
assert.deepEqual(await rpc(publicClient, "workspaces"), []);

async function followEmail(email, subject) {
  const inbox = new URL("/api/v1/search", mail);
  inbox.searchParams.set("query", `to:${email}`);
  for (let attempt = 0; attempt < 25; attempt++) {
    const response = await fetch(inbox);
    if (!response.ok) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      continue;
    }
    const { messages = [] } = await response.json();
    const result = messages.find((item) => subject.test(item.Subject));
    if (!result) {
      await new Promise((resolve) => setTimeout(resolve, 350));
      continue;
    }
    const message = await fetch(new URL(`/api/v1/message/${result.ID}`, mail)).then((item) =>
      item.json(),
    );
    const link =
      (message.HTML ?? "").match(/href="([^"]+\/verify\?[^"]+)"/)?.[1] ??
      (message.Text ?? "").match(/https?:\/\/\S+\/verify\?\S+/)?.[0];
    assert(link, "email should contain an Auth verification link");
    const verify = new URL(link.replaceAll("&amp;", "&"));
    assert.match(verify.hostname, /^(localhost|127\.0\.0\.1)$/);
    const verified = await fetch(verify, { redirect: "manual" });
    assert(verified.status >= 300 && verified.status < 400);
    const redirect = new URL(verified.headers.get("location"));
    assert.equal(redirect.protocol, "constructionsaathi-development:");
    const code = redirect.searchParams.get("code");
    assert(code, "Auth should redirect with a PKCE code");
    return code;
  }
  throw new Error(`Timed out waiting for ${subject} in Mailpit`);
}

const recovery = await publicClient.auth.resetPasswordForEmail(publicEmail, {
  redirectTo: callback,
});
assert.ifError(recovery.error);
const recovered = await publicClient.auth.exchangeCodeForSession(
  await followEmail(publicEmail, /reset|recovery/i),
);
assert.ifError(recovered.error);
assert.equal(recovered.data.redirectType, "recovery");
const newPassword = `Reset-${randomUUID()}`;
assert.ifError((await publicClient.auth.updateUser({ password: newPassword })).error);
assert.ifError((await publicClient.auth.signOut({ scope: "global" })).error);
assert.ifError(
  (await publicClient.auth.signInWithPassword({ email: publicEmail, password: newPassword })).error,
);
const oldLogin = await publicClient.auth.signInWithPassword({ email: publicEmail, password });
assert.equal(oldLogin.error?.code, "invalid_credentials");
console.log(
  "PASS: local signup returns a session immediately. Mailpit password recovery and PKCE pass.",
);

if (process.env.CS_TEST_INVITE_DELIVERY === "1") {
  const deliveryPerson = await verifiedUser("delivery-recipient");
  const result = await owner.client.functions.invoke("invite-staff", {
    body: {
      grant: grantA,
      operation: randomUUID(),
      name: "Delivery Fixture",
      email: deliveryPerson.email,
      phone: "1234567890",
      skill: "SKILLED",
      workSite: siteA,
      role: "worker",
      site: siteA,
    },
  });
  if (result.error?.context instanceof Response) {
    const detail = await result.error.context.text();
    throw new Error(`Invite delivery failed: ${detail}`);
  }
  assert.ifError(result.error);
  assert.equal(result.data.invitationCreated, true);
  assert.equal(result.data.delivery, "sent");
  assert.equal(typeof result.data.token, "string");
  assert.equal(
    (await rpc(deliveryPerson.client, "review_invite", { p_token: result.data.token })).role,
    "worker",
  );
  console.log("PASS: Resend accepted the staff invitation. Inbox arrival is not asserted.");
}

export {
  assert,
  clients,
  endpoint,
  grantA,
  grantB,
  options,
  owner,
  otherOwner,
  publicKey,
  rpc,
  siteA,
  siteB,
  denied,
  password,
  inviteStaff,
};

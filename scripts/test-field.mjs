import { randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import {
  assert,
  clients,
  denied,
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
} from "./test-foundation.mjs";

const today = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());
const ownerDb = owner.client;
const manager = clients.site_manager.client;
const supervisor = clients.supervisor.client;
const driver = clients.driver.client;
const managerGrant = (await rpc(manager, "workspaces"))[0].grant_id;
const supervisorGrant = (await rpc(supervisor, "workspaces"))[0].grant_id;
const driverGrant = (await rpc(driver, "workspaces"))[0].grant_id;
const saveAdmin = (client, grant, action, data) =>
  rpc(client, "company_admin_save", { p_grant: grant, p_action: action, p_data: data });
const makeSite = await saveAdmin(ownerDb, grantA, "site", {
  name: "Materials destination",
  address: "Fixture Street",
});
const person = await saveAdmin(manager, managerGrant, "person", {
  name: "Site fixture person",
  phone: "9876500001",
  skill: "SKILLED",
  siteId: siteA,
});
await saveAdmin(manager, managerGrant, "crew", {
  name: "Stage 2 crew",
  siteId: siteA,
  supervisorId: person,
  members: [person],
});
const admin = await rpc(manager, "company_admin_snapshot", { p_grant: managerGrant });
assert(admin.people.some((row) => row.id === person));
assert(admin.crews.some((row) => row.members.includes(person)));
assert.equal(admin.grants.length, 0);
await denied(manager, "set_person_login", {
  p_grant: managerGrant,
  p_person: person,
  p_user: clients.driver.id,
});
await rpc(ownerDb, "set_person_login", {
  p_grant: grantA,
  p_person: person,
  p_user: clients.driver.id,
});
assert(
  (await rpc(ownerDb, "company_admin_snapshot", { p_grant: grantA })).people.some(
    (row) => row.id === person && row.user_id === clients.driver.id,
  ),
);
await rpc(ownerDb, "set_person_login", { p_grant: grantA, p_person: person });

await denied(manager, "company_admin_save", {
  p_grant: managerGrant,
  p_action: "person",
  p_data: { name: "Wrong site", phone: "9876500001", siteId: siteB },
});
await denied(manager, "company_admin_save", {
  p_grant: managerGrant,
  p_action: "company",
  p_data: { name: "Wrong role" },
});
const protectedOwner = await ownerDb.rpc("company_admin_save", {
  p_grant: grantA,
  p_action: "disable_grant",
  p_data: { id: grantA },
});
assert.equal(protectedOwner.error?.code, "23514");

const row = {
  p_grant: managerGrant,
  p_id: randomUUID(),
  p_kind: "progress",
  p_site: siteA,
  p_date: today,
  p_text: "Completed the footing layout",
  p_slots: ["site"],
};
const progress = await rpc(manager, "save_field_record", row);
assert.deepEqual(await rpc(manager, "save_field_record", row), progress);
await denied(manager, "save_field_record", { ...row, p_id: randomUUID(), p_site: siteB });
await denied(driver, "save_field_record", { ...row, p_id: randomUUID(), p_grant: driverGrant });
const photo = progress.photos.site;
const managerToken = (await manager.auth.getSession()).data.session.access_token;
const ownerToken = (await ownerDb.auth.getSession()).data.session.access_token;
const otherToken = (await otherOwner.client.auth.getSession()).data.session.access_token;
const storage = (token, grant) =>
  createClient(endpoint, publicKey, {
    ...options,
    accessToken: async () => token,
    global: { headers: { "x-workspace-grant": grant } },
  }).storage.from("field-evidence");
const bytes = Uint8Array.from([255, 216, 255, 224, 0, 2, 255, 217]);
const uploaded = await storage(managerToken, managerGrant).upload(photo, bytes, {
  contentType: "image/jpeg",
  upsert: true,
});
assert.ifError(uploaded.error);
assert.ifError((await storage(ownerToken, grantA).download(photo)).error);
assert((await storage(otherToken, grantB).download(photo)).error);
assert.deepEqual(
  await rpc(otherOwner.client, "field_history", { p_grant: grantB, p_kind: "progress" }),
  [],
);
const history = await rpc(ownerDb, "field_history", { p_grant: grantA, p_kind: "progress" });
assert(history.some((entry) => entry.id === row.p_id && entry.photos.includes(photo)));
const notices = await rpc(ownerDb, "field_notifications", { p_grant: grantA });
assert(notices.some((row) => row.record_id === progress.id && !row.read_at));

function complaint(grant, target) {
  return {
    p_grant: grant,
    p_id: randomUUID(),
    p_kind: "complaint",
    p_site: siteA,
    p_date: today,
    p_text: "This fixture complaint is private.",
    p_target: target,
  };
}
await denied(manager, "save_field_record", complaint(managerGrant, "SITE_MANAGER"));
const privateCase = await rpc(driver, "save_field_record", complaint(driverGrant, "OWNER"));
const visibleCase = await rpc(
  supervisor,
  "save_field_record",
  complaint(supervisorGrant, "SITE_MANAGER"),
);
const inbox = await rpc(manager, "field_history", { p_grant: managerGrant, p_kind: "complaint" });
assert(!inbox.some((entry) => entry.id === privateCase.id));
assert(inbox.some((entry) => entry.id === visibleCase.id));
await denied(manager, "field_decision", {
  p_grant: managerGrant,
  p_id: privateCase.id,
  p_status: "RESOLVED",
});
await rpc(ownerDb, "field_decision", {
  p_grant: grantA,
  p_id: privateCase.id,
  p_status: "RESOLVED",
});
assert(
  (await rpc(driver, "field_history", { p_grant: driverGrant, p_kind: "complaint" })).some(
    (entry) => entry.id === privateCase.id && entry.status === "RESOLVED",
  ),
);
const damage = await rpc(supervisor, "save_field_record", {
  ...complaint(supervisorGrant, null),
  p_kind: "damage",
  p_severity: "HIGH",
});
await rpc(manager, "field_decision", {
  p_grant: managerGrant,
  p_id: damage.id,
  p_status: "RESOLVED",
  p_note: "Marked safe.",
});

const material = await saveAdmin(ownerDb, grantA, "material", {
  name: `Cement ${randomUUID().slice(0, 8)}`,
  unit: "BAG",
  siteId: null,
});
const movements = (client, grant, kind, amount, extras = {}) =>
  rpc(client, "save_material_movement", {
    p_grant: grant,
    p_id: randomUUID(),
    p_site: siteA,
    p_kind: kind,
    p_material: material,
    p_quantity: amount,
    p_date: today,
    ...extras,
  });
await movements(manager, managerGrant, "IN", 25);
await movements(supervisor, supervisorGrant, "CONSUME", 5);
const dispatch = await movements(manager, managerGrant, "DISPATCH", 8, { p_counterpart: makeSite });
assert(
  (await rpc(ownerDb, "material_history", { p_grant: grantA, p_site: makeSite })).incoming.some(
    (row) => row.id === dispatch,
  ),
);
await movements(ownerDb, grantA, "RECEIVE", 8, { p_site: makeSite, p_dispatch: dispatch });
const from = await rpc(manager, "material_history", { p_grant: managerGrant, p_site: siteA });
const to = await rpc(ownerDb, "material_history", { p_grant: grantA, p_site: makeSite });
assert.equal(from.balances.find((item) => item.id === material).quantity, 12);
assert.equal(to.balances.find((item) => item.id === material).quantity, 8);
await assert.rejects(movements(manager, managerGrant, "CONSUME", 30), /enough stock/);
await assert.rejects(
  movements(ownerDb, grantA, "RECEIVE", 8, { p_site: makeSite, p_dispatch: dispatch }),
);
await denied(manager, "material_history", { p_grant: managerGrant, p_site: siteB });
console.log(
  "PASS: admin scope and last owner, progress idempotency, private photos, complaints and damage decisions, notifications, material stock and dispatch.",
);

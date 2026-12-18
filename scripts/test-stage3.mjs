import { randomUUID } from "node:crypto";
import { writeFileSync } from "node:fs";
import "./test-field.mjs";
import {
  assert,
  clients,
  denied,
  grantA,
  grantB,
  owner,
  otherOwner,
  rpc,
  siteA,
  siteB,
  password,
} from "./test-foundation.mjs";

const today = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
}).format(new Date());
const ownerDb = owner.client;
const supervisor = clients.supervisor.client;
const driver = clients.driver.client;
const accountant = clients.accountant.client;
const manager = clients.site_manager.client;
const worker = clients.mixed.client;
const getGrant = async (client, role, site) =>
  (await rpc(client, "workspaces")).find(
    (item) => item.role === role && (!site || item.site_id === site),
  ).grant_id;
const supervisorGrant = await getGrant(supervisor, "supervisor", siteA);
const driverGrant = await getGrant(driver, "driver", siteA);
const accountantGrant = await getGrant(accountant, "accountant");
const managerGrant = await getGrant(manager, "site_manager", siteA);
const workerGrant = await getGrant(worker, "worker", siteA);
const key = () => randomUUID();
const fleet = (db, grant, action, data, id = key()) =>
  rpc(db, "fleet_save", { p_grant: grant, p_action: action, p_id: id, p_data: data });
const money = (db, grant, action, data, id = key()) =>
  rpc(db, "money_save", { p_grant: grant, p_action: action, p_id: id, p_data: data });
const fleetView = (db, grant, site) => rpc(db, "fleet_snapshot", { p_grant: grant, p_site: site });
const moneyView = (db, grant, site, extra = {}) =>
  rpc(db, "money_snapshot", { p_grant: grant, p_site: site, ...extra });

const type = await fleet(ownerDb, grantA, "type", { name: "Twin-meter truck", tracking: "BOTH" });
const vehicle = await fleet(ownerDb, grantA, "vehicle", {
  site: siteA,
  type,
  registration: `QA-${key().slice(0, 8)}`,
});
await fleet(ownerDb, grantA, "assign", { vehicle, driver: driverGrant });
const wrong = await otherOwner.client.rpc("fleet_save", {
  p_grant: grantB,
  p_action: "assign",
  p_id: key(),
  p_data: { vehicle, driver: driverGrant },
});
assert.equal(wrong.error?.code, "42501");
const morningId = key();
const morning = { vehicle, date: today, reading: "100", hours: "20" };
await fleet(driver, driverGrant, "morning", morning, morningId);
assert.equal(await fleet(driver, driverGrant, "morning", morning, morningId), morningId);
await assert.rejects(fleet(driver, driverGrant, "morning", morning), /already saved/);
await assert.rejects(
  fleet(driver, driverGrant, "evening", { vehicle, date: today, reading: "99", hours: "22" }),
  /check constraint/,
);
await fleet(driver, driverGrant, "evening", { vehicle, date: today, reading: "110", hours: "22" });
await fleet(supervisor, supervisorGrant, "purchase", {
  site: siteA,
  date: today,
  litres: "400",
  pricePaise: "10000",
  amountPaise: "4000000",
});
await fleet(supervisor, supervisorGrant, "purchase", {
  site: siteA,
  date: today,
  litres: "500",
  pricePaise: "10200",
  amountPaise: "5100000",
});
const issueId = key();
const issue = { vehicle, date: today, litres: "450" };
await fleet(supervisor, supervisorGrant, "issue", issue, issueId);
assert.equal(await fleet(supervisor, supervisorGrant, "issue", issue, issueId), issueId);
await assert.rejects(
  fleet(supervisor, supervisorGrant, "issue", { vehicle, date: today, litres: "451" }),
  /enough diesel/,
);
const stocked = await fleetView(ownerDb, grantA, siteA);
assert.equal(stocked.stock, 450);
assert.equal(stocked.issues.find((item) => item.id === issueId).cost_paise, "4510000");
assert.equal(stocked.issues.length, 1);
await assert.rejects(
  fleet(driver, driverGrant, "acknowledge", {
    issue: issueId,
    decision: "CONFIRMED",
    reading: "111",
  }),
  /required meter/,
);
await fleet(driver, driverGrant, "acknowledge", {
  issue: issueId,
  decision: "CONFIRMED",
  reading: "111",
  hours: "23",
});
await fleet(accountant, accountantGrant, "review_issue", { record: issueId, decision: "VERIFIED" });
const ongoing = await fleetView(driver, driverGrant, siteA);
assert.equal(ongoing.issues.find((item) => item.id === issueId).cost_paise, null);
assert.equal(ongoing.issues.find((item) => item.id === issueId).ack, "CONFIRMED");
assert.equal(ongoing.days.find((item) => item.id === morningId).end_reading, 110);
await denied(otherOwner.client, "fleet_snapshot", { p_grant: grantB, p_site: siteA });
assert.equal((await fleetView(otherOwner.client, grantB, siteB)).vehicles.length, 0);
const fuelRace = await Promise.allSettled([
  fleet(supervisor, supervisorGrant, "issue", { vehicle, date: today, litres: "400" }),
  fleet(supervisor, supervisorGrant, "issue", { vehicle, date: today, litres: "400" }),
]);
assert.equal(fuelRace.filter((result) => result.status === "fulfilled").length, 1);
assert.equal((await fleetView(ownerDb, grantA, siteA)).stock, 50);
const damage = await rpc(driver, "report_vehicle_damage", {
  p_grant: driverGrant,
  p_id: key(),
  p_vehicle: vehicle,
  p_date: today,
  p_text: "Fixture vehicle issue",
  p_severity: "LOW",
});
assert(
  (await rpc(manager, "field_history", { p_grant: managerGrant, p_kind: "damage" })).some(
    (row) => row.id === damage.id && row.vehicle_id === vehicle,
  ),
);
await denied(driver, "save_field_record", {
  p_grant: driverGrant,
  p_id: key(),
  p_site: siteA,
  p_date: today,
  p_kind: "damage",
  p_text: "Denied without a vehicle",
  p_severity: "LOW",
});

const vendor = await money(ownerDb, grantA, "vendor", { name: "Fixture Vendor", site: siteA });
await fleet(driver, driverGrant, "fill", {
  vehicle,
  date: today,
  litres: "5",
  reading: "112",
  hours: "24",
  source: "SHOP_CREDIT",
  vendor,
  amountPaise: "505",
});
await fleet(driver, driverGrant, "fill", {
  vehicle,
  date: today,
  litres: "7.5",
  reading: "113",
  hours: "25",
  source: "SELF_PAY",
  amountPaise: "800",
});
await assert.rejects(
  fleet(driver, driverGrant, "fill", {
    vehicle,
    date: today,
    litres: "1",
    reading: "113",
    hours: "25",
    source: "SITE_STOCK",
    amountPaise: "50",
  }),
  /payment source/,
);
const requestId = await money(worker, workerGrant, "expense_request", {
  date: today,
  amountPaise: "12345",
  category: "SUPPLIES",
  note: "Fixture supplies",
});
const ownerNotices = () => rpc(ownerDb, "field_notifications", { p_grant: grantA });
const proofPermission = (client, grant) =>
  rpc(client, "record_proof_upload_allowed", {
    p_grant: grant,
    p_kind: "request",
    p_record: requestId,
  });
assert.equal(await proofPermission(worker, workerGrant), true);
assert.equal(await proofPermission(ownerDb, grantA), false);

assert.equal((await ownerNotices()).find((row) => row.record_id === requestId)?.needs_action, true);
await denied(ownerDb, "mark_workspace_notifications_read", { p_grant: grantB });
await rpc(ownerDb, "mark_workspace_notifications_read", { p_grant: grantA });
const readOwnerNotice = (await ownerNotices()).find((row) => row.record_id === requestId);
assert(readOwnerNotice?.read_at);
assert.equal(readOwnerNotice.needs_action, true);
const otherNotice = (
  await rpc(accountant, "field_notifications", { p_grant: accountantGrant })
).find((row) => row.record_id === requestId);
assert.equal(otherNotice?.read_at, null);

await denied(worker, "money_save", {
  p_grant: workerGrant,
  p_action: "decide_expense",
  p_id: key(),
  p_data: { request: requestId, decision: "APPROVED" },
});
const approvals = await Promise.allSettled([
  money(accountant, accountantGrant, "decide_expense", {
    request: requestId,
    decision: "APPROVED",
    category: "REPAIR",
  }),
  money(ownerDb, grantA, "decide_expense", {
    request: requestId,
    decision: "APPROVED",
    category: "REPAIR",
  }),
]);
assert.equal(approvals.filter((result) => result.status === "fulfilled").length, 1);
assert.equal(
  (await ownerNotices()).find((row) => row.record_id === requestId)?.needs_action,
  false,
);
assert.equal(await proofPermission(worker, workerGrant), false);
const desk = await moneyView(ownerDb, grantA, siteA);
assert.equal(desk.entries.filter((entry) => entry.id === requestId).length, 1);
assert.equal(desk.entries.find((entry) => entry.id === requestId).state, "VERIFIED");
assert.equal(desk.entries.find((entry) => entry.id === requestId).category, "REPAIR");
await assert.rejects(
  money(ownerDb, grantA, "void", { entry: requestId, note: "Cannot void finalized fixture" }),
  /final/,
);

const receiver = {
  recipient: workerGrant,
  site: siteA,
  date: today,
  kind: "WORK",
  decision: "GIVE",
  method: "CASH",
  amountPaise: "30000",
};
await money(ownerDb, grantA, "transfer", receiver);
await money(ownerDb, grantA, "transfer", { ...receiver, decision: "RETURN", amountPaise: "2000" });
const workerLedger = await moneyView(worker, workerGrant, siteA);
assert.equal(workerLedger.balance.balance, "15655");
assert.equal(workerLedger.requests.find((row) => row.id === requestId).status, "APPROVED");
await denied(supervisor, "money_save", {
  p_grant: supervisorGrant,
  p_action: "transfer",
  p_id: key(),
  p_data: receiver,
});
const pending = await money(ownerDb, grantA, "direct_expense", {
  site: siteA,
  date: today,
  amountPaise: "2500",
  category: "SUPPLIES",
  method: "VENDOR_CREDIT",
  vendor,
});
await money(accountant, accountantGrant, "review", {
  entry: pending,
  decision: "FLAGGED",
  note: "Check receipt",
});
await money(accountant, accountantGrant, "review", { entry: pending, decision: "VERIFIED" });
await money(ownerDb, grantA, "vendor_payment", {
  site: siteA,
  date: today,
  amountPaise: "701",
  vendor,
  kind: "VENDOR_PAYMENT",
  method: "UPI_BANK",
});
await money(ownerDb, grantA, "vendor_payment", {
  site: siteA,
  date: today,
  amountPaise: "200",
  vendor,
  kind: "VENDOR_RECEIPT",
  method: "CASH",
});
assert.equal((await moneyView(ownerDb, grantA, siteA, { p_vendor: vendor })).vendorBalance, "2504");
await denied(otherOwner.client, "money_snapshot", { p_grant: grantB, p_vendor: vendor });

const person = await rpc(ownerDb, "company_admin_save", {
  p_grant: grantA,
  p_action: "person",
  p_data: { siteId: siteA, name: "Salary fixture", phone: "9876500008" },
});
await rpc(ownerDb, "set_person_login", {
  p_grant: grantA,
  p_person: person,
  p_user: clients.mixed.id,
});
await money(ownerDb, grantA, "salary_rate", {
  site: siteA,
  date: today,
  amountPaise: "65000",
  person,
});
await money(accountant, accountantGrant, "transfer", {
  ...receiver,
  kind: "SALARY",
  amountPaise: "130000",
  method: "UPI_BANK",
});
assert.equal((await moneyView(ownerDb, grantA, siteA)).salaryPaid, "130000");
const bill = await rpc(ownerDb, "salary_bill", {
  p_grant: grantA,
  p_site: siteA,
  p_from: today,
  p_to: today,
});
assert.equal(bill.total, "130000");
assert.equal(bill.rows.find((row) => row.name === "Salary fixture").rate, "65000");
await denied(worker, "salary_bill", {
  p_grant: workerGrant,
  p_site: siteA,
  p_from: today,
  p_to: today,
});
assert(
  (await rpc(worker, "field_notifications", { p_grant: workerGrant })).some(
    (row) => row.record_id === requestId && row.message === "Expense approved",
  ),
);
assert(
  (await rpc(driver, "field_notifications", { p_grant: driverGrant })).some(
    (row) => row.record_id === issueId,
  ),
);
assert.deepEqual(await rpc(driver, "fleet_trips", { p_grant: driverGrant, p_site: siteA }), []);

assert.equal(
  (await moneyView(ownerDb, grantA, siteA)).salaryRates.find(
    (rate) => rate.name === "Salary fixture",
  ).paise,
  "65000",
);

const pendingIssue = fuelRace.find((item) => item.status === "fulfilled").value;
await rpc(ownerDb, "void_fuel", {
  p_grant: grantA,
  p_kind: "issue",
  p_record: pendingIssue,
  p_note: "Fixture correction",
});
await rpc(ownerDb, "void_fuel", {
  p_grant: grantA,
  p_kind: "issue",
  p_record: pendingIssue,
  p_note: "Fixture correction",
});
assert.equal((await fleetView(ownerDb, grantA, siteA)).stock, 450);
await assert.rejects(
  rpc(ownerDb, "void_fuel", {
    p_grant: grantA,
    p_kind: "issue",
    p_record: issueId,
    p_note: "Verified fixture",
  }),
  /final/,
);
await denied(supervisor, "fleet_save", {
  p_grant: supervisorGrant,
  p_action: "assign",
  p_id: key(),
  p_data: { vehicle, driver: driverGrant },
});
const vehicleHistory = await rpc(ownerDb, "vehicle_detail", {
  p_grant: grantA,
  p_vehicle: vehicle,
});
assert(vehicleHistory.assignments.some((item) => item.endedAt === null));
await denied(otherOwner.client, "vehicle_detail", { p_grant: grantB, p_vehicle: vehicle });
await rpc(ownerDb, "update_vehicle", {
  p_grant: grantA,
  p_vehicle: vehicle,
  p_name: "Maintenance fixture",
  p_status: "MAINTENANCE",
});
assert.equal(
  (await rpc(ownerDb, "vehicle_detail", { p_grant: grantA, p_vehicle: vehicle })).status,
  "MAINTENANCE",
);

console.log(
  "PASS: assignment and meters, FIFO pricing and concurrent overspend, driver acknowledgment and damage, fuel payment rules, race-safe expense approval, work cash, vendor credit, salary, and verified finality.",
);

if (process.env.CS_ANDROID_SMOKE_FIXTURE === "1") {
  writeFileSync(
    ".android-build/qa-owner.json",
    JSON.stringify({ email: owner.email, password, company: "Fixture Construction A" }),
    { mode: 0o600 },
  );
}

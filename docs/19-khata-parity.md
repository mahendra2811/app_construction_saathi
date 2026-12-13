# Khata parity and implementation map

This audit compares the Android Khata flow with TechBuilder's `KhataHubScreen` and its linked money sections. TechBuilder remains read-only. Native screen transitions replace web URL changes; each section has a back action to the Khata landing.

## Role coverage

| Role | Khata landing sections |
| --- | --- |
| Owner | Give money, Receive money, Give salary, Who holds what, Expense entry, Approvals, Vendors |
| Site Manager | Give money, Receive money, Give salary, Who holds what, Expense entry, Approvals, Vendors |
| Accountant | Give money, Receive money, Give salary, Who holds what, Approvals, Verification, Vendors |
| Supervisor | New expense request, My requests, Money I've taken |
| Driver | New expense request, My requests, Money I've taken |
| Worker | New expense request, My requests, Money I've taken |

The Owner's site picker remains available on Khata sections and nested money forms. Owner reads can cover all sites or one site; writes still require a valid site. Field roles see the work-cash restriction message where appropriate. The balance amount can be hidden or shown.

## Section and subpage map

| TechBuilder section | Android screen | Main actions and data |
| --- | --- | --- |
| Give money (work cash) | `Money` tab `give` | Creates a `WORK/GIVE` entry; recipient list follows the role chain and selected site; date is limited to 7 days for Owner and 2 days for other roles; history opens entry details. |
| Receive money (work cash) | `Money` tab `receive` | Creates a `WORK/RETURN` entry; eligible recipients follow the return direction; same date and history behavior as Give. |
| Give salary | `Money` tab `salary` | Creates salary payments with Cash or UPI/Bank; includes daily rate setup and salary bill by date range; lists salary history. |
| Who holds what | `Money` tab `rollup` | Calls the scoped Supabase `money_rollup` function and shows received, spent and remaining balance by active person. |
| Expense entry | `Money` tab `expense` | Opens direct expense entry and lists the last seven days. Existing category, note, vendor-credit and policy validation remains in the form and Supabase RPC. |
| Approvals | `Money` tab `approvals` | Filters Pending, Approved, Rejected and All; opens request detail; permitted Owner, Site Manager and Accountant can approve or reject. |
| Verification | `Money` tab `verify` | Accountant-only queue for pending or flagged entries; review form supports Verify or Flag with a required reason for Flag. |
| Vendors | `Money` tab `vendors` | Owner, Site Manager and Accountant can add vendors; Accountant and Site Manager edits are limited to their site. Record a payment, open vendor detail, see purchased/received/paid/balance lifetime totals and the six newest active months, then open separate Record a payment and Full history subpages. Full history filters 3/6/12 months or all time and All/Purchased/Paid/Received; totals are recomputed over visible months. |
| My requests | Field-role `Money` tab `requests` | Filter own expense requests and open request details; withdraw remains available for the request owner while pending. |
| Money I've taken | Field-role `Money` tab `taken` | Read-only salary and personal money received, with entry detail and pagination. |
| Ledger and entry detail | `Money` tab `ledger` and `Ledger entry` screen | Date filters, status, amount, notes, vendor, proof display where available, Accountant review and Owner/Site Manager void controls. |
| Money insights & charts | Khata landing link to Reports | Opens the app's existing reports destination. |

## Supabase behavior

- `money_snapshot_period` supplies site-scoped balance, requests, ledger entries, vendors, staff and salary data. Its keyset pagination remains in use for ledger pages.
- `money_save` continues to validate transaction amount, date, site, role chain, recipient, category, vendor, request ownership, review decision and duplicate operation ID.
- `money_rollup(p_grant, p_site)` aggregates non-void work cash and cash expenses server-side. It is restricted to Owner, Site Manager and Accountant grants.
- `money_vendor_ledger(p_grant, p_site, p_vendor)` returns complete vendor totals and month buckets from credit expenses, vendor payments/receipts and fuel fills. It checks the authenticated grant and vendor/site scope; it does not depend on the mobile history page size. Migration [202612130008_vendor_ledger.sql](../supabase/migrations/202612130008_vendor_ledger.sql) is applied to the linked Supabase project.
- `money_rollup(p_grant, p_site)` includes cash expense totals by category for the selected person. The native row opens a Khata detail screen with received, given, spent, balance and category totals. Migration [202612130009_money_rollup_categories.sql](../supabase/migrations/202612130009_money_rollup_categories.sql) is applied to the linked Supabase project.
- Site Managers now receive the site-scoped approval queue and can make request decisions, matching the TechBuilder Khata approval section.
- The database migrations are [202612130006_company_usernames.sql](../supabase/migrations/202612130006_company_usernames.sql) and [202612130007_money_rollup_and_approvals.sql](../supabase/migrations/202612130007_money_rollup_and_approvals.sql). The latter is applied to the linked Supabase project.

## Source comparison

- TechBuilder hub and role ordering: `../../../../techBuilder/web/src/features/khata/screens/khata-hub/index.tsx`, `../../../../techBuilder/web/src/features/khata/screens/khata-hub/constants.ts`, and `../../../../techBuilder/web/src/lib/nav.ts`.
- TechBuilder transaction form and work-cash direction rules: `../../../../techBuilder/web/src/features/khata/screens/khata/sections/money-form.tsx` and `../../../../techBuilder/backend/src/cash-transfers/balance-calc.ts`.
- Android implementation: [Money.tsx](../src/features/money/Money.tsx), the Supabase money migrations and [FoundationScreen.tsx](../src/features/foundation/FoundationScreen.tsx).

## Verification and known platform differences

- Source comparison covered the Khata role sections, section actions, work-cash direction, salary, expense, approval, verification, vendor and personal-money paths. Vendor detail and full-history screens now follow TechBuilder's lifetime totals, latest-month preview, separate payment/history destinations, period/type filters, and visible-period totals.
- ESLint and TypeScript checks passed after these changes. Supabase catalog checks confirmed the rollup function and Site Manager approval visibility/decision rules.
- The linked database was checked after applying the vendor ledger and rollup-category migrations: both RPCs exist and authenticated clients can execute them. ESLint, TypeScript and `git diff --check` pass. A device walkthrough and live form submissions were not run in this pass. The native app uses screens instead of browser URLs. Proof-photo capture/upload is intentionally outside this parity change; existing proof display remains available where the Android data supports it.
- “Who holds what” opens the person’s Khata balance and category totals; TechBuilder links to its full People analytics route. That broader analytics page is outside this Khata implementation. Verify the native navigation and totals on an Android device before calling the Khata experience fully accepted.

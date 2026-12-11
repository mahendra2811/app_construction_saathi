# TechBuilder source and parity inventory

Source snapshot `2fdf54c0d445ed52601bba51dea06668bc10f8bf`. Paths in this document are relative to the TechBuilder checkout. The route list catalogs page files, including aliases, and implementation must verify runtime reachability and action-level permissions.

## Navigation and nested features

The live web navigation registry is `web/src/lib/nav.ts`. Owner primary tabs are Home, Khata, Insights and Sites. Worker has Home and Khata. Site Manager, Accountant, Supervisor and Driver have Home, Khata, Progress and Fuel. Worker and Driver Khata have a per-user flag. More is a drawer in the web baseline, with legacy `/more` routes preserved as redirects. Keep native grouping recognizable and verify fallback when an action moves or disappears.

| Hub | Sections and implementation sources to trace |
| --- | --- |
| Khata | Personal request form/history for Worker, Driver and Supervisor. Money ledger, direct expense (Owner and Site Manager), approvals, Accountant verification, and vendor ledger as gated. Trace `web/src/lib/nav.ts` and `web/src/features/khata/screens/khata-hub`. |
| Fuel | Driver self-report and own fuel/acknowledgement. Supervisor Buy, Issue, Records and Fills. Monitor routes for Purchases, Issuances, Flags, Vehicle day, Buy, Issue, Entry, Fills and Analysis. Apply role filters from `web/src/features/fuel/screens` and backend. |
| Fleet | Add vehicle, types, vehicle-change requests, reminders and my requests, with role gates. Detail branches for vehicles and drivers, then logs, damage, documents and reminders. Trace `web/src/features/fleet/screens` and choose entity detail over a matching section alias only where the existing route does. |
| People | Logins, Add member, Labour master, Crews and Add crew. People detail can open a person-insights screen. Trace `web/src/features/people/screens`. |
| Progress and materials | Progress hub Report, Material and Damage. Driver Progress owns the current meter workflows, while Accountant Progress is a money-activity feed. Materials has Types, Entry and History. Trace `web/src/features/{progress,materials}/screens`. |
| Settings | Owner settings and site creation controls. Site Manager has Limits, Categories, Fields, Forms and Contacts. Check which persisted settings the actual entry forms read before promising runtime toggles. Trace `web/src/features/settings/screens`. |
| Insights, complaints, reports and gallery | Expand period/day/person/vehicle drill downs and custom graph actions, complaint compose/inbox/details, report sections and delivery, and upload plus gallery filters. Trace `web/src/features/{insights,complaints,reports,gallery}`. |
| Calculators | Expand catalogue by role plus Recent, Favourites, History and Settings. Verify category availability in `roles.ts`, routed tabs in `screens/calculators`, and every registry ID below. |

## Action-level parity ledger

For each page below, trace its layout and feature composition, then follow dynamic segments, conditional rendering, modal and inline controls, list item menus, notification links, forms and error paths. For each action inspect client call → DTO → controller → service → table/policy and source tests. Use the [authenticated demo audit](06-live-and-code-audit.md) for verified routes and redirects. Treat unexecuted actions as source-traced until exercised with an isolated test account.

Record one row per role and action with `role, web_route, sub_screen, action, web_source, legacy_handler, native_screen, supabase_interface, scopes, config_gate, offline_behavior, acceptance, evidence, disposition`. Track aliases, platform operator or public web links, retained historical data, intentionally staged features and sources that are inaccessible. Each row needs an explicit disposition before release.

## Page file index

Each route maps to `web/src/app/<route>/page.tsx`, with root mapped directly to `web/src/app/page.tsx`. Parameter markers follow filesystem conventions.

| Area | Route templates |
| --- | --- |
| owner (25) | `/owner/approvals`, `/owner/calculators/[[...section]]`, `/owner/complaints/[[...section]]`, `/owner/expense`, `/owner/fleet/[[...section]]`, `/owner/fleet/[id]`, `/owner/fleet/driver/[id]`, `/owner/fuel/[[...section]]`, `/owner/gallery`, `/owner/insights/[[...section]]`, `/owner/khata/[[...section]]`, `/owner/ledger`, `/owner/materials/[[...section]]`, `/owner/more`, `/owner/notifications`, `/owner`, `/owner/people/[[...section]]`, `/owner/people/[id]`, `/owner/profile`, `/owner/progress/[[...section]]`, `/owner/reports`, `/owner/settings/[[...section]]`, `/owner/sites/[id]`, `/owner/sites`, `/owner/vendors` |
| site-manager (24) | `/site-manager/approvals`, `/site-manager/calculators/[[...section]]`, `/site-manager/complaints/[[...section]]`, `/site-manager/expense`, `/site-manager/fleet/[[...section]]`, `/site-manager/fleet/[id]`, `/site-manager/fleet/driver/[id]`, `/site-manager/fuel/[[...section]]`, `/site-manager/gallery`, `/site-manager/insights/[[...section]]`, `/site-manager/khata/[[...section]]`, `/site-manager/ledger`, `/site-manager/materials/[[...section]]`, `/site-manager/more`, `/site-manager/notifications`, `/site-manager`, `/site-manager/people/[[...section]]`, `/site-manager/people/[id]`, `/site-manager/profile`, `/site-manager/progress/[[...section]]`, `/site-manager/reports`, `/site-manager/requests`, `/site-manager/settings/[[...section]]`, `/site-manager/vendors` |
| accountant (13) | `/accountant/approvals`, `/accountant/calculators/[[...section]]`, `/accountant/complaints`, `/accountant/fuel/[[...section]]`, `/accountant/khata/[[...section]]`, `/accountant/ledger`, `/accountant/more`, `/accountant/notifications`, `/accountant`, `/accountant/profile`, `/accountant/progress`, `/accountant/vendors`, `/accountant/verify` |
| supervisor (16) | `/supervisor/approvals`, `/supervisor/calculators/[[...section]]`, `/supervisor/complaints`, `/supervisor/expense`, `/supervisor/fleet/[[...section]]`, `/supervisor/fuel/[[...section]]`, `/supervisor/gallery`, `/supervisor/khata/[[...section]]`, `/supervisor/materials/[[...section]]`, `/supervisor/more`, `/supervisor/notifications`, `/supervisor`, `/supervisor/people/[[...section]]`, `/supervisor/profile`, `/supervisor/progress/[[...section]]`, `/supervisor/vehicle` |
| driver (13) | `/driver/calculators/[[...section]]`, `/driver/complaints`, `/driver/damage`, `/driver/expense`, `/driver/fuel/[[...section]]`, `/driver/khata/[[...section]]`, `/driver/meter`, `/driver/more`, `/driver/notifications`, `/driver`, `/driver/profile`, `/driver/progress`, `/driver/vehicle` |
| worker (8) | `/worker/calculators/[[...section]]`, `/worker/complaints`, `/worker/expense`, `/worker/khata/[[...section]]`, `/worker/more`, `/worker/notifications`, `/worker`, `/worker/profile` |
| admin (2) | `/admin/login`, `/admin` |
| dev (2) | `/dev/rbac-matrix`, `/dev/theme` |
| entry and public (18) | `/blog/[slug]`, `/blog`, `/change-password`, `/contact`, `/delete-account`, `/docs/[...slug]`, `/docs`, `/download`, `/features`, `/get-started`, `/login`, `/maintenance`, `/onboarding`, `/`, `/privacy`, `/roadmap`, `/terms`, `/~offline` |

Total page files in this snapshot **121**.

## Calculator registry IDs

Each entry needs native input, unit and result checks plus web-formula test vectors. Preferences and histories are local per account as appropriate.

| Registry file | Calculator IDs |
| --- | --- |
| `concrete.ts` | `concrete-volume`, `concrete-slab`, `concrete-column`, `concrete-beam`, `concrete-footing`, `concrete-staircase`, `pcc-calculator`, `concrete-cost-compare`, `curing-water` |
| `convert.ts` | `land-area-converter`, `unit-converter`, `feet-inch-converter`, `brass-cft-converter`, `cement-converter`, `material-weight`, `rate-converter`, `percentage` |
| `cost.ts` | `construction-cost`, `boq-builder`, `labour-cost`, `labour-productivity`, `material-cost`, `gst-calculator`, `contractor-rate`, `running-bill`, `profit-margin`, `emi-interest` |
| `earthwork.ts` | `excavation`, `backfilling`, `cut-fill`, `soil-compaction`, `truck-trips` |
| `finishes.ts` | `flooring-tiles`, `wall-tiles`, `paint`, `putty-primer`, `false-ceiling`, `waterproofing`, `marble-granite`, `skirting` |
| `fleet.ts` | `mileage`, `fuel-cost-trip`, `machine-hour-rate`, `hire-vs-own`, `vehicle-running-cost`, `load-capacity` |
| `labour.ts` | `daily-wage`, `overtime`, `piece-rate`, `pf-esi`, `salary-advance` |
| `masonry.ts` | `brickwork`, `blockwork`, `plaster`, `mortar`, `pointing`, `wall-area` |
| `mep.ts` | `ac-capacity`, `solar-electric`, `solar-water-heater`, `electrical-load`, `anti-termite`, `air-circulation`, `dugouts`, `dam-construction`, `plum-concrete`, `rail-construction` |
| `roads.ts` | `road-layers`, `bitumen`, `paver-blocks`, `road-area` |
| `roof.ts` | `roof-area-pitch`, `roof-sheets`, `shuttering`, `scaffolding`, `truss`, `plywood-sheet`, `precast-boundary-wall`, `baluster-railing` |
| `steel.ts` | `steel-weight`, `steel-slab`, `steel-column`, `steel-beam`, `steel-footing`, `bbs-cutting-length`, `lap-development-length`, `binding-wire`, `steel-cost` |
| `water.ts` | `water-tank`, `underground-sump`, `septic-tank`, `rainwater-harvesting`, `water-demand`, `pipe-volume`, `sewerage-slope`, `swimming-pool` |

Total registry IDs found **96**. Confirm the assembled registry exports and per-role gates at implementation.

## Supporting backend modules to trace

| Domain | TechBuilder modules in `backend/src/` |
| --- | --- |
| Identity, administration and policy | `auth`, `users`, `orgs`, `config`, `admin`, `common`, `db` |
| People and work locations | `sites`, `people`, `crews`, `attendance`, `leave` |
| Money | `accountant`, `approvals`, `cash-transfers`, `khata`, `vendors`, `salary`, `wage` |
| Operational records | `records`, `materials`, `complaints`, `reconciliation` |
| Fleet and diesel | `vehicles`, `vehicle-types`, `vehicle-docs`, `fuel-stock` |
| Reporting, inbox and attachments | `dashboards`, `insights`, `exports`, `notifications`, `media` |
| Historical/offline | `sync` |

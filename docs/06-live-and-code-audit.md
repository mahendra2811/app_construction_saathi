# Live and source audit

**Source:** TechBuilder commit `2fdf54c0d445ed52601bba51dea06668bc10f8bf`. **Runtime:** public demo on `techbuilder.pooniya.com`, checked 11 December 2026 in mobile-sized Chrome. Sign-in and onboarding completed for all six public demo roles. The walkthrough opened 112 signed-in URLs including aliases and selected subpages. It inspected rendered screens and their reads. Saves, uploads, approvals, report email and other mutations were left untested on the shared demo. Backend rules below come from source inspection.

## What to build from the running product

| Feature | What the demo showed | Current implementation to port |
| --- | --- | --- |
| Entry and language | Six one-tap role logins on `/login`. New sign-in can land on the onboarding carousel. Skip/finish opens the language picker before role Home. | `web/src/app/login/{login-form,demo-logins}.tsx`, `web/src/app/onboarding/page.tsx`, `web/src/components/layout/locale-toggle.tsx`. Use demo sign-in only for an intentionally enabled demo build or environment. The web language picker is part of the evidence. Native onboarding goes straight to the next step in English. |
| Six home screens | Owner and Site Manager show pending work across money, fleet, fuel and complaints. Accountant shows money approvals and verification. Supervisor has crew and field actions. Driver has morning/evening meter and fuel confirmation. Worker can submit expense requests and complaints and see money received. | `web/src/features/home/home-sections.ts`, role Home screens, `web/src/lib/nav.ts`. Preserve configured actions, scopes and dashboard differences. |
| Khata hub | Owner and Site Manager see Give work cash, Receive work cash, Give salary, Expense entry, Approvals and Vendors as visible for the demo. Accountant sees its separately gated actions, including Verify. Supervisor, Driver and Worker see request outcomes, approved expenses and money received. | `web/src/features/khata/screens/khata-hub/index.tsx` and folders `expense-entry`, `expense-request`, `khata`, `vendors`. Port amount conceal/reveal, Owner site selector, entry details, slice/full history and personal money rows where the source mounts them. |
| Expense approvals | Owner's direct expense appears through Khata. Supervisor approval list displayed request history. Viewing a request does not confer decision authority. | `backend/src/approvals/approvals.service.ts` `assertDecideScope` and `assertRequesterKhataOpen`. Apply type/site/crew checks and the self-decision rule. Show source-specific pending, approved, rejected and cancelled states. |
| Verification and salary | Accountant's `/accountant/khata/verify` showed four queues: expenses, cash transfers, salary and vendor payments. Salary and vendor payment drilldowns opened. Owner's `/owner/khata/salary` showed its own payment form and history. | `web/src/features/khata/screens/verify/index.tsx`, `backend/src/accountant`, `backend/src/cash-transfers`. Keep salary cash transfers distinct from the salary-rate history/bill in `features/people/screens/person-detail/sections/pay.tsx` and `backend/src/salary`. |
| Vendor credit and payments | Vendor entry was reachable through Owner Khata and from Site Manager/Accountant vendor URLs. Driver fuel offered shop credit as a payment source. | `web/src/features/khata/screens/vendors` implements vendor list, add form, detail, payment and history subpages. `backend/src/vendors` supplies the rules for ledger, payments and verification. |
| Fuel operations | Supervisor Buy stock, Issue to vehicle and Records opened. Driver Self-report opened with vehicle, litres, KM/hour readings and three payment sources: site stock, self-pay and shop credit. Accountant Match flags opened with date filters. | `web/src/features/fuel/screens/{driver-fuel,supervisor-fuel,fuel-monitor}`, `backend/src/fuel-stock`. Preserve driver acknowledgment, FIFO, fills review and role-specific buy/issue/entry/analysis capabilities where source gates permit. |
| Fleet, meter and switch | Driver Home and Progress exposed meter state/start reading, and Driver Vehicle exposed a change request. Owner's Fleet Reminders opened with late/upcoming time filters. Supervisor vehicle alias opened Fleet. | `web/src/features/progress/screens/driver-progress/sections` contains morning/evening forms. `web/src/features/fleet/screens` contains self-switch/request rules, crew fleet, detail, documents and reminders. The demo reached the request screen and start-reading form. |
| Progress, materials and damage | Owner's `/owner/progress/report` showed site, date and report fields. Site Manager's `/site-manager/progress/material` showed entry and recent entries. Supervisor Home exposed report, materials and damage actions. Driver Damage exposed severity and description. Accountant Progress showed **My work**, an activity view. | `web/src/features/{progress,materials,fleet}/screens`. Preserve configured fields, material units/history, damage status and source evidence slots. Model the Accountant view independently from field progress entry. |
| Complaints | Owner lookup by number. Site Manager had Inbox and My complaints. Field and Accountant forms offered Site Manager or Owner-only/private routing. | `web/src/features/complaints/screens`, `backend/src/complaints`. Port number lookup, audience, history and scoped resolve/withdraw controls. Photo support is org-gated. The video hint in the single-role form announces a future feature. |
| People and sites | Owner site list and Create site form opened. Site Manager People showed logins and crews. Labour master opened as Site team ID cards. | `web/src/features/{sites,people}`. Include add-member stages, optional create-login/person distinction, ID card and guardian fields, pay history, crew detail and membership, reset password, user status and scoped edits. These actions were traced in source. |
| Settings | Owner settings showed brand editing, expense caps/backdate windows and cutoff. The Site Manager demo opened Limits and per-form configuration, with entries for Expense, Expense request, Fuel, Damage, Progress, Material, Complaint and Vehicle switch. | `web/src/features/settings/screens/{owner-settings,sm-settings}`. Site fields, categories, limits and contacts have their own sections. `formsConfig` is persisted by settings. The inspected web consumers are settings files. Preserve the editor and storage behavior while treating runtime enforcement for individual forms as a separate change. |
| Insights and reports | Owner and Site Manager saw insights and date-range/report section selection. Owner custom graphs showed metric, comparison, period and save. Reports visibly included Attendance. | `web/src/features/insights/screens/insights` includes daily, money, people, vehicles, vendors, materials, progress and custom views. `web/src/features/reports/screens/reports/use-reports.ts` builds workbook downloads and calls email endpoint. Report generation and delivery behavior were traced in source. |
| Photos and gallery | Photo Gallery opened for Owner, Site Manager and Supervisor. | `web/src/lib/media.ts`, `web/src/lib/media-upload.ts`, `web/src/components/ui/media-strip.tsx`, `web/src/features/gallery`, and `backend/src/media`. Port org-gated photo and receipt fields found in progress, expense, fuel, damage, complaints and vehicle-document screens. In particular site progress has separate site/bill photos and Driver Progress has meter photos. Demo only verified the gallery surface. |
| Notifications and profile | The inbox showed All, Unread and Needs action when populated, with a mark-all action. All six roles reached Profile. | `web/src/features/notifications` and `web/src/features/profile`. Keep recipient-specific state and links, linked-person guardian set-once rule, and self money history where exposed. |
| Calculators | All six roles opened the hub with tabs, category/search and grid/list controls. Driver Mileage and Worker Settings opened. The Worker settings displayed bigha size and vehicle capacity inputs. | `web/src/features/calculators` includes per-role availability, recent/favourites/history, personal settings, sharing and calculation definitions. See the [96-calculator source list](02-source-inventory.md#calculator-registry-ids). |

## Features whose client-plan documents were deleted

Commit `464240d` removed the round 11–15 Markdown files under `docs/client-plan`. The rebuild scope below comes from their surviving code and the live pages above. Deletion of a planning file does not change a feature's disposition.

| Deleted planning round | Retain from current product |
| --- | --- |
| Round 11 · Fuel | Driver self-report, payment sources, Supervisor buy/issue/history and Accountant match flags. See `web/src/features/fuel`. |
| Round 12 · Khata | Role-specific money actions, Owner direct expense, Accountant queues, vendor ledger and self money/request history. See `web/src/features/khata`. |
| Round 13 · Insights | Owner/Site Manager insights and saved custom graphs where exposed. See `web/src/features/insights`. |
| Round 14 · Home | Six separate home experiences, quick actions, scoped summaries and actionable work. See `web/src/features/home`. |
| Round 15 · Owner Progress | Owner-selected site and entry form with progress, material and damage branches. See `web/src/features/progress/screens/progress-hub`. |

## Partial, historical and operator surfaces

| Finding | Mobile scope |
| --- | --- |
| Attendance is visible as an Owner completeness count and reports section. Attendance controller/service still exist. | Port those read/report paths. The current web tree provides no dedicated attendance-marking screen. |
| Leave/advance/wage controllers and types survive. Trip data is read in reports and fleet history. Current salary history is written from member setup/People details. | Keep existing report/history data needed by reachable web flows. Dedicated leave application, advance-entry, wage-rate and trip-entry screens have no client path identified in the current audit. |
| The voice upload helper and translations remain. Complaint video is a placeholder. | No operational voice/video capture found in the current web entry flows. Preserve photo behavior and keep unsupported controls out of parity. |
| Legacy `sync` still exists. `sync.service.ts` returns an empty pull change list. | Preserve connection feedback. Full offline submission and synchronization is outside existing web parity. |
| `web/src/app/admin` and `features/admin` implement operator-only tenant creation, organization list and handover. | Record as a protected operator surface. The six demo logins do not verify platform admin. |
| Legacy URLs still exist. | In the demo, `/more` returned to role Home, role `/ledger` returned to Khata, `/driver/meter` went to Progress, Supervisor Materials went to Progress, and Supervisor Vehicle and Site Manager Requests went to Fleet. Count these as aliases, then port the underlying hub actions. |

## Live reachability log

Each requested URL below returned HTTP 200 after navigation for that role. Where present, the alias table above and the redirect ledger below identify the final route. This is screen-load evidence. Seed data, org flags and record state affect actual rendered controls, and the audit did not exhaust every dynamic ID or mutation.

| Role | Requested pages under the role prefix |
| --- | --- |
| Owner (27) | `/`, `/approvals`, `/calculators`, `/complaints`, `/expense`, `/fleet`, `/fleet/reminders`, `/fuel`, `/gallery`, `/insights`, `/insights/custom`, `/khata`, `/khata/salary`, `/khata/vendors`, `/ledger`, `/materials`, `/more`, `/notifications`, `/people`, `/profile`, `/progress`, `/progress/report`, `/reports`, `/settings`, `/settings/create-site`, `/sites`, `/vendors` |
| Site Manager (25) | `/`, `/approvals`, `/calculators`, `/complaints`, `/expense`, `/fleet`, `/fuel`, `/gallery`, `/insights`, `/khata`, `/ledger`, `/materials`, `/more`, `/notifications`, `/people`, `/people/labour-master`, `/profile`, `/progress`, `/progress/material`, `/reports`, `/requests`, `/settings`, `/settings/forms`, `/settings/limits`, `/vendors` |
| Accountant (17) | `/`, `/approvals`, `/calculators`, `/complaints`, `/fuel`, `/fuel/flags`, `/khata`, `/khata/verify`, `/khata/verify/salary`, `/khata/verify/vendor-payments`, `/ledger`, `/more`, `/notifications`, `/profile`, `/progress`, `/vendors`, `/verify` |
| Supervisor (19) | `/`, `/approvals`, `/calculators`, `/complaints`, `/expense`, `/fleet`, `/fuel`, `/fuel/buy`, `/fuel/issue`, `/fuel/records`, `/gallery`, `/khata`, `/materials`, `/more`, `/notifications`, `/people`, `/profile`, `/progress`, `/vehicle` |
| Driver (15) | `/`, `/calculators`, `/calculators/mileage`, `/complaints`, `/damage`, `/expense`, `/fuel`, `/fuel/self-report`, `/khata`, `/meter`, `/more`, `/notifications`, `/profile`, `/progress`, `/vehicle` |
| Worker (9) | `/`, `/calculators`, `/calculators/settings`, `/complaints`, `/expense`, `/khata`, `/more`, `/notifications`, `/profile` |

| Redirected request | Final route |
| --- | --- |
| `/accountant/approvals` | `/accountant/khata` |
| `/accountant/ledger` | `/accountant/khata` |
| `/accountant/more` | `/accountant` |
| `/driver/expense` | `/driver/khata` |
| `/driver/meter` | `/driver/progress` |
| `/driver/more` | `/driver` |
| `/owner/approvals` | `/owner/khata` |
| `/owner/expense` | `/owner/khata` |
| `/owner/ledger` | `/owner/khata` |
| `/owner/more` | `/owner` |
| `/owner/vendors` | `/owner/khata` |
| `/site-manager/approvals` | `/site-manager/khata` |
| `/site-manager/ledger` | `/site-manager/khata` |
| `/site-manager/more` | `/site-manager` |
| `/site-manager/requests` | `/site-manager/fleet` |
| `/supervisor/expense` | `/supervisor/khata` |
| `/supervisor/materials` | `/supervisor/progress` |
| `/supervisor/more` | `/supervisor` |
| `/supervisor/vehicle` | `/supervisor/fleet` |
| `/worker/expense` | `/worker/khata` |
| `/worker/more` | `/worker` |

## Public web and install surfaces

The public homepage and `/login`, `/onboarding`, `/download`, `/privacy`, `/terms`, `/delete-account`, `/contact`, `/get-started`, `/features`, `/docs`, `/blog`, `/roadmap` and `/api/v1/health` returned HTTP 200. The download page displayed an APK button. Its artifact was left uninstalled. Native onboarding, help, privacy, terms and account-deletion access belong in the handoff. Marketing, docs, the blog, the existing APK and browser installation can remain on the website.

The live onboarding slide claims the product works offline. The current service worker handles GET requests and navigation fallback, and the legacy pull implementation returns an empty change list. Treat the slide as copy. A reliable offline write-and-replay workflow needs implementation and testing before using that claim for Android.

# Construction Saathi parity ledger

TechBuilder baseline is `2fdf54c0d445ed52601bba51dea06668bc10f8bf`. Android signup and workspace selection follow the [company administration spec](07-signup-and-company-admin.md). The [source inventory](02-source-inventory.md) and [audit](06-live-and-code-audit.md) supply legacy actions and distinguish source evidence from flows visited in the live reference.

| Stage | Launch action | Source | Expected access or correctness check |
| --- | --- | --- | --- |
| 1 | Public signup, verification, login and reset | Android company administration spec | An unverified user cannot create a company. Verify email, reset password, and open authorized workspaces. Old credentials fail after reset. |
| 1 | Create company and first site | Android spec and TechBuilder company/site workflows | Retrying a company operation returns the same Owner grant. One site's creation cannot affect another company. |
| 1 | Invite and join | Android company administration spec | The invited verified email joins once. Wrong email and expired or superseded invitations are denied. |
| 1 | Select company, role and site | Android spec and TechBuilder role layouts | Six Home entry points. Multi-role and multi-site choices do not widen active permissions. Cross-tenant calls and revoked access are denied. |
| 2 | Company, sites, staff, crews and assignments | TechBuilder company/site/people/crew screens and guards | Owner privileges, active site limits, audit history and last Owner protection. |
| 2 | Progress, materials, damage and complaints | TechBuilder field flows, service validation and record media | Field inputs match wired flows. Record visibility, blocked writes, private evidence, safe retry and draft recovery. |
| 3 | Vehicle assignment, readings and history | TechBuilder fleet and driver workflows | Active assignments, meter continuity and authorized historical reads. |
| 3 | Diesel purchases, issuance, acknowledgment and review | TechBuilder fuel stock services and FIFO fixtures | No negative stock or duplicate issuance. Review and acknowledgment follow scoped transitions. |
| 3 | Khata, work cash, expenses, approvals and verification | TechBuilder cash transfer, approvals and records services | Exact paise, no self-approval or duplicate booking, correct ledger effects under concurrent updates. |
| 3 | Salary and vendor payments and history | TechBuilder salary and vendor-ledger services | Reconcile exact totals and enforce authorized roles and finality. |
| 4 | Scoped Home metrics, notifications and evidence links | Android Stage 4, TechBuilder dashboards and notifications | Role totals and photo access match current grants. A link to another workspace requires confirmation. |
| 4 | Excel download and share | TechBuilder reports and exports | Check role and date scope, exact paise, formula-like user text, folder save and workbook totals against fixtures. |
| 4 | Calculators (96 registry entries) | TechBuilder `web/src/features/calculators` | Match role visibility, units, conditional inputs, formula outputs, preferences and history; exercise representative conversions and construction quantities on Android. |
| 4 | Insights and custom graphs | TechBuilder `web/src/features/insights`, `insights_summary` RPC | Check owner and manager site scope, date limits, aggregates against fixtures, empty/error states and chart values. |
| 4 | Help, policies and account deletion | Android signup and company administration spec | Reauthenticate in app, preserve sole-Owner protection, verify the public request page and operator process. |

See the [held list](00-MASTER-PLAN.md#held-for-a-later-stage) for deferred features. Extend each row into test evidence as its stage is implemented.

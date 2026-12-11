# Construction Saathi Android build decisions

Android and English are the first release, through Google Play. The [master plan](00-MASTER-PLAN.md) owns the launch scope and five stages. This document records how to build and verify them. The owner authorized Stages 1–3 in order.

## Stack and responsibility

| Area | Decision |
| --- | --- |
| Mobile | Expo, React Native, Expo Router, Hermes and strict TypeScript. Verify the compatible Expo SDK set at bootstrap and pin it with npm. Start with a custom Android dev build so file handling, camera and auth links can be tested early. |
| UI and forms | Use React Native primitives, `StyleSheet`, and shared color, spacing, type and state tokens. Build one Button with primary, secondary and danger variants, one form-field pattern, and reusable list, loading and error states. Keep theme tokens ready for light and dark surfaces. Use React Hook Form and Zod where form state and validation warrant them. Add a library when it solves a concrete gap. |
| Data and session | Use TanStack Query for server state and component state for screen interactions. Store session secrets with the verified SecureStore adapter and approved drafts in SQLite. Scope data and drafts by environment, account, company, role grant and site. Cancel or ignore stale reads when the workspace changes. |
| Backend | Use Supabase Auth, Postgres, RLS, private Storage and Edge Functions. Use typed, scoped queries for reads and transactional SQL functions for money, stock, assignments and approvals. Reserve Edge Functions for boundaries such as invite delivery, Auth administration and workbook generation when needed. Run local Supabase with synthetic fixtures, then use separate staging and production projects. |
| Testing and delivery | Use Jest and React Native Testing Library for app behavior, pgTAP and authenticated integration tests for data access, Maestro for Android journeys, GitHub Actions for repeatable checks, and EAS for signed builds. Ignore local `.env` files and commit a placeholder `.env.example` with the Expo public Supabase URL and publishable key names. |

## Use TechBuilder as the behavioral reference

Keep TechBuilder read-only at `/Users/pooniya0092/Documents/p_project/techBuilder/`. Start from commit `2fdf54c0d445ed52601bba51dea06668bc10f8bf`. The link is a source and product reference. Android talks to its own Supabase backend. Shared production data and any web migration need the separate [coexistence decision](04-data-and-coexistence.md).

For each launch action, trace the web screen, shared validation, backend service and tests. Record the source path and commit, eligible role and scope, required user inputs, calculation or transition, and expected outcomes in the parity ledger. The existing FIFO diesel logic, cash balance and vendor ledger tests are good starting points. Port pure logic or fixtures when they fit. When the logic belongs in Postgres, preserve its behavior with the same fixtures and check ordering, rounding and totals. Record any deliberate change to behavior alongside its test. If the app and web disagree, reproduce the case with the same synthetic inputs before deciding which behavior to ship.

## Use GaadiPulse as the Android implementation reference

The local GaadiPulse checkout is `/Users/pooniya0092/Documents/p_project/a_App/9. GaadiPulse/`, reviewed at commit `1b411e8257c1c2a40de2b40a8274c1045ef7432c`. Use it read-only for Android patterns and release practice. Construction permissions, calculations and required form inputs continue to come from TechBuilder and the Construction Saathi specs.

| GaadiPulse example | Apply in Construction Saathi |
| --- | --- |
| `src/features/records/useExpenseHistory.ts`, `src/lib/connectivity.ts`, `src/lib/onlineFetch.ts` | Use bounded cursor pages with server-side filters and totals for long histories. Connect query refresh to Android foreground and reconnect, cancel obsolete reads and show a clear retry path. Choose freshness based on each feature's data and permission requirements. |
| `src/components/ui/fields.tsx`, `FormError.tsx`, `ConnectivityNotice.tsx`, and `src/lib/supabase.ts` | Reference shared numeric and meter inputs, accessible field errors and connectivity feedback. GaadiPulse's chunked SecureStore adapter exposes a session-size case worth testing. Verify interrupted refresh, replacement and recovery with Construction Saathi's own sessions. |
| `.github/workflows/ci.yml`, `.easignore`, `eas.json`, `.maestro/first-run.yaml`, `docs/archieve/STAGE_HANDOFF_TEMPLATE.md` | Reuse the workflow shape. Validate public Expo config in CI with placeholders, exclude credentials and local build artifacts from uploads, use dedicated dev/preview APK and production AAB profiles, and record actual checks, build identity and device evidence in each handoff. Extend the first-run smoke test with authenticated journeys against synthetic staging fixtures. |
| `docs/STAGE_7_HANDOFF.md`, `src/features/reports/export.ts` | Reuse the small scoped report preview and temporary-file share pattern. GaadiPulse builds PDF and CSV. Construction Saathi uses server-generated Excel and adds a separate Android Downloads action. Test export scope and workbook totals. |
| Local `docs/EXPENSE_RPC_FIX_2026-12-01.md` | The notes record an expense screen deployed before its Supabase RPC was available. Apply and verify additive backend changes in the target environment before distributing a dependent build. Smoke-test the changed RPCs through the intended backend with a real authenticated staging session. Keep existing RPC contracts available while older builds are supported. |

GaadiPulse's performance handoff documents useful implementation choices and leaves physical-device cold-start measurements open. Establish a Construction Saathi baseline on its own signed build and representative data.

## Fast screens, short forms and fewer requests

- **Load the current job first.** Target one workspace bootstrap read after session restoration and one scoped summary read for the first role Home. Authentication, token refresh and media transfers are measured separately. Load deeper lists, thumbnails, reports and secondary sections when opened. Count requests on the Home screen and one representative form per stage. Combine reads when they serve the same interaction. Keep independent requests separate when they have different refresh needs.
- **Keep reads small.** Return only the displayed fields, paginate long lists, and compute counts and totals in SQL with appropriate indexes. Reuse cached lookup data within its scope and refresh affected queries after writes. Use virtualized lists for long history and thumbnails for evidence previews.
- **Ask for data once.** Carry a validated company, site or assignment from the active workspace when there is a clear choice. Prefill known units and defaults, show conditional fields only when relevant, and keep notes and photos optional where the business rule allows. Keep money, quantity, meter and finality fields visible when users need to verify them. The server derives actor, scope, audit data and authoritative dates or totals. Use one idempotent business mutation per submit when feasible, with a separate upload for file bytes.
- **Measure on Android.** Record the Stage 1 release-mode baseline on the same physical Android device and network scenario. Track cold start to usable screen, first Home load, form save, request count and bytes, JS bundle and installed build size. Compare each stage to that baseline and investigate meaningful regressions before progressing. Keep heavy spreadsheets, charting and unused feature modules out of the startup path. Keep production dependencies limited to shipped workflows.

## Security, drafts and Excel

- Supabase checks live membership and assignment for every scoped read, write and attachment. SQL owns money in integer paise, authoritative business dates, permissions, stock ordering, audit records and concurrency. The mobile UI catches input mistakes early. Sensitive and final writes require server confirmation and retries reuse an operation key. Clear scoped drafts on sign-out or when the app confirms access was revoked.
- For standard Excel reports, the app sends the selected date range and report sections. The server rechecks access, uses the same scoped totals as the app and generates a bounded `.xlsx`. The phone downloads into app cache for preview or sharing. An explicit **Save to Downloads** action can publish the finished workbook to `Download/Construction Saathi/` using Android's `MediaStore.Downloads` on Android 10+, with system **Save As** as the fallback. Keep the app's cached copy temporary and show the user where the saved copy went. Confirm the flow on a physical Android device without requesting broad storage access. [Android shared storage](https://developer.android.com/training/data-storage/shared/media) · [Android system file picker](https://developer.android.com/training/data-storage/shared/documents-files)

## AI rules, reusable jobs and automation

| Mechanism | Use |
| --- | --- |
| Project instructions | Keep `AGENTS.md` as the shared entry point and `CLAUDE.md` importing it. Add brief directory-specific guidance only when rules differ. Every task starts with the current stage and parity ledger and ends with changes, checks, evidence and remaining gaps. |
| Reusable agent jobs | Start with three on-demand roles. A parity researcher reads TechBuilder and updates the ledger. A Supabase reviewer checks migrations, permissions, transaction invariants and denied cases. An Android QA reviewer runs device journeys and records performance and accessibility findings. The three project agent definitions live under `.codex/agents/`. The lead integrates each completed stage. Give agents separate outputs or branches when they are working on the same feature. |
| Scripts and CI | Put the actual checks behind commands both people and agents can run. Run locked install, lint, typecheck and unit tests on PRs. Replay migrations, verify generated types and run database tests when backend changes warrant them. Scan for secrets. At each stage checkpoint, run targeted Android smoke tests and attach the results. Start a staging build only when requested or when the agreed stage workflow calls for it. CI handles enforcement regardless of the AI used. |
| Hooks and scheduled jobs | Start with CI. Add a quick optional commit hook for staged-file scanning if useful. Add an AI hook only for a recurring issue that needs immediate feedback. Keep hooks fast and put shared checks in scripts. A read-only TechBuilder drift report is the first candidate for a scheduled job once the reference starts changing regularly. It lists changed contracts, role guards and unresolved parity items without importing code automatically. Keep production release and real data changes under operator approval. |

## Ship, defer, and verify in order

**Ship** public signup, verification and reset, company setup, staff and workspace administration, six role homes, daily field records, fleet and diesel, Khata and approvals, essential in-app notifications, record photos, basic Excel and Play-required support and account flows.

**Defer** iOS and Hindi to keep the device and language test scope focused. Hold full offline syncing, push, and audio/video until their reliability and permissions are scoped. Hold calculators, standalone gallery and analytics, fleet document vault, email report delivery and marketing pages because the daily workflows can ship with record photos, Home summaries and Excel download. Hold universal prefetching, real-time listeners across every screen, and large asynchronous export jobs until measurements show a need. Capture the reason and what would justify reopening each item in the ledger.

1. **Foundation.** Build the app shell, local Supabase and two-company fixtures. Pass a device walkthrough of signup, company creation, invite, password reset and workspace switching, with denied cross-company access. Establish the performance baseline and local/CI checks.
2. **Company admin and field work.** Verify site and crew setup, role assignments, progress, materials, damage and complaints, including photos and draft recovery.
3. **Fleet, fuel and money.** Verify readings, diesel FIFO and acknowledgments, cash, expenses, approvals, salary and vendor totals. Test duplicate requests and simultaneous decisions.
4. **Staging.** Apply the intended migrations and verify changed RPCs with authenticated staging sessions before distributing the signed APK. Verify all six roles, weak-network behavior, accessibility, reports in Android Downloads, account deletion and recovery on real devices.
5. **Google Play.** Verify backend compatibility with both the candidate and any supported older builds before rollout. Validate the signed AAB through the authorized Play track, confirm the production package and listing, complete review and verify the Play-installed app after authorized publication.

Each stage closes with passing checks, one reproducible walkthrough, and known issues recorded before the next stage begins.

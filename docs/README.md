# Construction Saathi Android rebuild

**Build brief · 11 December 2026**  
Build a standalone Android app using **React Native with Expo and TypeScript**. Use **Supabase Auth, Postgres, Storage and Edge Functions** as its backend. The Android implementation follows the staged handoff below.

## What to build from

- **New project location** — `/Users/pooniya0092/Documents/p_project/a_App/10. Construction_saathi`. This directory owns the Android app and the implementation handoff. See [repository instructions](../AGENTS.md) for the linked TechBuilder reference and where to write changes.
- **Product reference** — TechBuilder commit `2fdf54c0d445ed52601bba51dea06668bc10f8bf`. Use `web/src/app` and `web/src/features` for flows, `shared/src` for contracts, and `backend/src` for enforced rules. Keep read access to TechBuilder while implementing. Customer data and credentials are outside the handoff.
- **Observed baseline** — all six public demo accounts signed in and opened 112 role URLs, including redirects and selected subpages. Public install/support pages and the API health endpoint also loaded. See the [live and source audit](06-live-and-code-audit.md) for specific evidence and limits. The inspected backend uses NestJS, Drizzle and Postgres. Production database contents, Play Console status and the native crash were outside this audit.
- **Product target** — English-only at launch, six organization roles, the core daily workflows verified in the web audit, and Android-native navigation, forms and sharing. Launch architecture defaults to an online system of record with draft recovery. Full offline writes are outside current web parity. Revisit Hindi at the end of the build or in a later release if needed. The owner later expanded scope to include Calculators and Insights; see the [expanded feature pass](20-expanded-feature-parity.md).
- **Scope rule** — use current screen wiring, service guards, DTOs and tests, together with what is reachable on the live demo. Keep code-only, partial and retired capabilities explicit. The [audit](06-live-and-code-audit.md) identifies implemented features whose planning files were removed. The old `app/` is excluded from the rebuild inputs.

## Start here

Read the [master plan](00-MASTER-PLAN.md) for the stack, five testable stages, and path from local setup to Google Play production. Use the following documents for feature, architecture and release details.

## Supporting documents

1. [Live and source audit](06-live-and-code-audit.md) — role walkthrough, actual features, removed planning files, and code-only behavior.
2. [Product flows and parity](01-product-flows.md) — all six roles, native feature workflows, scope rules and acceptance.
3. [Source inventory](02-source-inventory.md) — every current web page and domain entry point, plus how to expand dynamic hubs.
4. [React Native and Supabase](03-architecture.md) — repo layout, identity, RLS, storage, server write boundaries and offline design.
5. [Data and coexistence](04-data-and-coexistence.md) — source artifacts, mapping, clean pilot, migration rehearsal and rollback.
6. [Delivery and Google Play](05-delivery-and-play.md) — ordered implementation stages, tests, Android packaging and review.
7. [Public signup and company admin](07-signup-and-company-admin.md) — first launch, email Auth, company creation, staff invites, workspace selection and account deletion.
8. [Android build decisions](08-android-build-decisions.md) — stack, TechBuilder parity, performance, Android downloads and the AI development workflow.
9. [Parity ledger](09-parity-ledger.md) — source references and verification expectations by stage.
10. [Stage 1 handoff](10-stage-1-handoff.md) — Android development build and local Supabase evidence.
11. [Stage 2 handoff](11-stage-2-handoff.md) — company administration, field records and Android draft recovery.
12. [Stage 3 handoff](12-stage-3-handoff.md) — fleet, fuel and money implementation and deferred verification.
13. [Stage 4 handoff](13-stage-4-handoff.md) — launch features and hosted staging checklist.
14. [Stage 5 handoff](14-stage-5-handoff.md) — release profiles, Play draft submission and remaining approvals.
15. [Form validation audit](15-form-validation-audit.md) — Android forms, TechBuilder references, input rules and remaining gaps.
16. [TechBuilder UI parity](16-techbuilder-ui-parity.md) — non-Home Android screens and verification.
17. [Supabase-only business data cutover](17-supabase-only-cutover.md) — cloud drafts, one-time local draft migration and hosted migration blocker.
18. [App usability checklist and audit](18-app-usability-audit.md) — loading, refresh, downloads, field usability, accessibility and implementation gaps.
19. [Khata parity and implementation map](19-khata-parity.md) — role sections, nested pages, RPC behavior and verification limits.
20. [Expanded Android feature parity](20-expanded-feature-parity.md) — Calculators, Insights, explicit exclusions and remaining acceptance.

## Handoff prompt for the new repository

> Start with the master plan and its phase gates. Read the supporting docs and use the pinned TechBuilder commit as the source for web behaviors, contracts and business rules. Establish a fresh Expo React Native Android app and local Supabase backend with synthetic fixture data for six organization roles. Turn the source inventory into a feature ledger, with positive and denied test cases for launch actions. Mark optional pages as held and keep them out of launch navigation. Implement the delivery stages in order and test with signed Android builds against an isolated staging project. Preserve scoped money, assignment, inventory and media behavior as specified. Record product gaps and differing legacy rules in the ledger. Keep production data import, existing Play listing migration and release behind the prerequisites in the migration and release docs.

## Current implementation handoffs

- [Invite and workspace access handoff](26-invite-access-handoff.md) — root causes, local SQL evidence and required owner actions.
- [Staff logins with a temporary password](28-staff-temporary-logins.md) — current way to add staff, security rules and deployment order.
- [Photo upload release flag](27-photo-upload-flag.md) — disabled-by-default control, storage behavior and operator steps.
- [Implementation prompt](25-codex-implementation-prompt.md) — scoped implementation requirements and acceptance checks.

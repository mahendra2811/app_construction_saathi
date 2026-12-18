# React Native and Supabase architecture

## Repository and runtime

Use React Native with an Expo SDK and React Native versions verified as compatible at bootstrap. Use Expo Router, TypeScript strict, TanStack Query for server data, schema-driven forms, shared English message definitions for common labels and errors, Expo SecureStore for session secrets and Expo SQLite for approved drafts. Use a development build early to exercise Android native modules and permission handling. Keep package versions pinned with a lockfile. [Supabase's Expo React Native setup](https://supabase.com/docs/guides/getting-started/quickstarts/expo-react-native) · [Expo APK builds](https://docs.expo.dev/build-reference/apk/)

```text
app/                     Expo Router routes, role shells and deep-link targets
src/features/            Screen components, forms, queries and domain adapters
src/ui/                  Native primitives, theme, loading and error states
src/contracts/           Pure types, enums, validation and exact number/date helpers
src/messages/            Shared English labels and error messages
src/infra/               Supabase client, session, local storage and diagnostics
supabase/config.toml     Local service and auth defaults
supabase/migrations/     Ordered, reviewed SQL for tables, grants, policies and RPCs
supabase/functions/      Auth provisioning, integrations and server secrets
supabase/seed.sql        Synthetic two-tenant fixtures and all role scopes
supabase/tests/          Schema, RLS, permission and transaction tests
e2e/                     Role journeys for signed Android candidates
docs/                    This handoff, parity ledger and operator runbooks
```

```mermaid
flowchart LR
  U[Android app] --> A[Supabase Auth]
  U --> R[Data API with caller JWT]
  U --> E[Edge Functions]
  U --> S[Private Storage]
  R --> P[Postgres RLS and guarded RPCs]
  E --> P
  E --> S
  A --> P
```

Local, staging and production use separate projects, fixtures and app build profiles. Android ships only the Supabase URL and publishable key. Keep administrative/API, mail, EAS and signing credentials server-side or in the respective secret stores. Keep error telemetry free of login inputs, tokens, document links, phone numbers, request payloads and financial evidence.

## Identity contract

Use public email/password signup with verified email, approved recovery links and real email delivery. The [signup and company admin spec](07-signup-and-company-admin.md) describes first launch, company creation, staff invitations and sole-Owner deletion handling.

1. Treat the Supabase Auth user ID as the account identifier. Keep the verified login identity distinct from company memberships, role grants, site/crew assignments and business person records. Signup metadata grants no staff role or existing membership.
2. Require an authenticated, verified user to create a company. Create the new tenant and Owner membership atomically. Grant staff membership by consuming a scoped invite for the same verified email. Keep invite delivery retryable and ownership handover transactional.
3. Check active membership, role and assignment server-side for every company-scoped read and write, including Storage. Validate the selected company, role grant and site scope against live memberships and assignments. A role or site supplied by the client is a requested context. For scoped Data API/RPC calls, enforce that context in policy or a guarded server query, and use equivalent checks for Storage and Edge Functions. Never widen a request by combining other role grants for the same identity. Keep context per request or session so switching devices cannot change another device's active scope. Partition local caches, drafts and pending requests by environment, account, company, role grant and site scope. Invalidate or ignore in-flight reads from the previous context on switch.
4. Test token refresh, password reset revocation and membership offboarding separately. Where access must stop immediately, use server-side live membership or revocation checks for existing access tokens.
5. Use a Supabase auth storage adapter with Android Keystore-backed protection, sized and tested with realistic session payloads. If payload size requires a different encrypted store, keep its encryption key in SecureStore and test recovery. Verify refresh serialization, app foreground/background lifecycle, process death, expired secure entries and device logout. Store cleared account data by explicit account+environment keys and abandon stale in-flight requests after sign-out.

Supabase Auth can deliver JWTs tied to database authorization. Business scope still comes from active membership and assignment rows. [Supabase Auth](https://supabase.com/docs/guides/auth) · [Supabase RLS](https://supabase.com/docs/guides/database/postgres/row-level-security)

## Data and authorization boundaries

| Operation                                                  | Suggested interface                                                            | Requirements                                                                                                                                                                                                                                                                                   |
| ---------------------------------------------------------- | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Self bootstrap and authorized lists/details                | Typed Data API reads or reviewed invoker views/RPCs                            | Explicit grants and RLS. Expose only necessary columns. Index org/scope/filter columns. Test pagination stability and export scope.                                                                                                                                                            |
| Ordinary create/edit                                       | Guarded RPC by default, or a reviewed table policy for genuinely simple writes | Validate actor, related org and scope, config, dates and fields. Verify both old and new rows where relevant. Audit writes.                                                                                                                                                                    |
| Money, approvals, assignment, stock and scoped bulk writes | Postgres transactional RPCs                                                    | Derive actor from Auth, lock or version-check state, recheck scope on related rows, write audit and related records atomically. No direct client grants that can bypass these checks.                                                                                                          |
| Auth admin, signed integrations and mail delivery          | Edge Functions                                                                 | Authenticate and authorize the request before any privileged client call. Keep privileged operations small. For external delivery, track attempts separately from the transaction and deduplicate with a delivery key.                                                                         |
| Evidence and documents                                     | Private Supabase Storage + authorized metadata/attachment workflow             | Authorize by parent visibility and actor scope. Restrict paths, MIME and size, attach only to valid parents, issue short-lived reads, and remove staged orphans. Choose authenticated fetch for materials requiring immediate revocation, since issued signed URLs remain usable until expiry. |

Use tenant IDs on owned tables, tenant-aware foreign keys where applicable and role/assignment checks at access time. Use security-invoker views over protected data where supported. Review every security-definer function for fixed search path, qualified references, least-privilege ownership, explicit execute grants and server scope checks. Deny broad unauthenticated grants. Test the actual Android JWTs against Data API, Storage, RPCs and Edge Functions. The legacy `SET LOCAL app.org_id` design provided context in a NestJS transaction. Supabase policies must derive tenant access from verified Auth and membership instead. [Supabase RLS guidance](https://supabase.com/docs/guides/database/postgres/row-level-security) · [Supabase Storage access control](https://supabase.com/docs/guides/storage/security/access-control)

### Invariants

- Preserve source UUIDs when verified. Use compatible client UUIDv7 for retryable creates. Server records idempotency by actor/org, operation and key and binds it to the request content. Reuse of a key with changed data returns a conflict. A committed retry must acknowledge the original outcome even if an ordinary validation window has now closed, subject to the actor retaining access.
- Store currency in integer paise. Transport values that could exceed JavaScript's exact integer range as decimal strings, then format for display. Match legacy rounding and report totals using fixtures.
- Store UTC timestamps separately from authoritative Asia/Kolkata business dates. Apply organization cutoff and source role-specific backdating rules server-side. Test midnight, cutoff crossing and inaccurate device clocks.
- Preserve audited versions, entered-by/verified-by identity, soft deletion and void history. Enforce expected versions and constrained status transitions for money, approvals, assignments and stock. Capture stable error codes, field errors and a reference ID users can share with support.
- Generate Supabase database types from migrations. Keep source-derived validation and service-facing types in pure modules. Pick a versioned feature API/RPC convention and test app/backend compatibility across a release window.

## Network failure and offline

V1 keeps financially or operationally authoritative submissions online. Preserve eligible local form drafts across a process restart and visibly label them **Draft**, including after an uncertain server response. For an uncertain submission, check by operation key before offering to resend. Encrypt sensitive drafts where device storage is approved, expire them, and purge on logout and user change. Treat confidential cached records and attachments as opt-in per feature following a deliberate local storage decision.

Full offline is a subsequent milestone. List the write actions explicitly eligible for replay. Use a persisted outbox with dependency order, retries/backoff, surfaced failure and explicit conflict resolution. Build a real scoped change feed with monotonic cursors, tombstones and a scope-loss reset/purge path. Exercise replay after process death, duplicate or out-of-order events, attachment failures and access revocation. Keep approval, verification, identity and irreversible stock/financial changes online unless a separately tested concurrency and audit design justifies offline support. The legacy `backend/src/sync/sync.service.ts` pull returns an empty change list, so use it only to understand the previous interface.

# UI and workflow improvement prompt handoff

**Date:** 18 December 2026  
**Scope:** Implementation requested in `promtp.md`, limited to the standalone Android project. No TechBuilder files, production service, production data, invitations, or production photo settings were changed.

## Changes made

- `src/ui/primitives.tsx`: moved refresh to a compact accessible header control, retained pull-to-refresh, replaced the inline unsaved-change notice with a centered dimmed confirmation, made the bottom bar surface white while its surrounding safe area is transparent, and reduced the drawer to 76% width with a 300dp cap. Dirty-form navigation still dismisses on Android Back or backdrop tap; only explicit discard invokes the pending navigation callback.
- `src/features/home/WorkspaceHome.tsx`: Home shows a small `Updated today/yesterday at HH:mm` label in Asia/Kolkata time when the query timestamp is from today or yesterday.
- `src/features/company-admin/CompanyAdmin.tsx`: person skill choices are labeled as a single choice and rendered as accessible radio-style chips. The database stores one `skill` string with a five-value check constraint; the RPC saves that single string.
- `src/features/money/Money.tsx`: owner Khata site selection uses compact horizontal chips keyed by authorized sites and `All sites`. Existing query keys use the selected site, and the all-sites selection maps to a null site under the Owner grant. The Cash with me summary starts hidden and has a compact accessible eye control; hidden values use a generic accessibility label.
- `src/infra/evidence.ts` and `src/features/field/FieldWork.tsx`: image processing accepts source files up to 12 MB, emits JPEGs capped at 2 MB, resizes to at most 1920px and retries at three quality/dimension settings. Evidence controls disappear and staged local photos are cleared when the verified workspace flag is off. Temporary processed files and cache-backed camera originals are cleaned up. The existing private storage bucket accepts only JPEGs up to 2 MB.
- `supabase/migrations/20261218120000_record_evidence_default_off.sql`: record evidence defaults off for new companies and existing companies are switched off. Authenticated client requests cannot turn the flag back on. Existing field bootstrap/UI checks, record reservation RPC checks, proof-scope checks, and Storage RLS all consult the company flag.

## Existing flow trace and findings

- **Invitation delivery:** `supabase/functions/invite-staff/index.ts` authenticates via the caller bearer token and calls `create_invite` as that user. That RPC requires an Owner grant, normalizes the email, validates site/role scope, revokes a prior active invite in the same scope, and stores a SHA-256 token hash. The function sends through local Mailpit when configured or Resend otherwise, uses an 8-second timeout and provider idempotency key, and returns an error if the provider rejects the request. A delivery failure leaves an unusable pending invite row; retry creates a replacement and revokes the failed one. Provider secrets were not read. No Mailpit endpoint or local Supabase stack was available, so delivery was not exercised.
- **Acceptance/authorization:** `eligible_invite` requires an unexpired, unrevoked token and a verified Auth email equal to the normalized invite email. `accept_invite` locks the invitation, revalidates it, creates membership and the exact role/site grant, marks the invite accepted, and returns the grant. Repeated acceptance by the same identity returns its grant. Source review found no evidence that client metadata alone grants workspace access. New/existing user acceptance, wrong-email denial, and concurrent retry were not runtime-tested.
- **Workspace bootstrap:** `FoundationScreen` restores Auth, fetches `workspaces()`, validates the selected grant with `workspace_home`, and has no-workspace/invite and chooser branches. `require_workspace` and query keys scope requests by grant, and explicit workspace selection refetches membership data. These paths were inspected but multi-company, revoked-access, stale-response, deep-link, and Android restart scenarios were not walked on device.
- **Evidence lifecycle:** camera/library URI is passed to `expo-image-manipulator`; a temporary JPEG is uploaded via grant-scoped Storage. Record metadata is reserved through the database before upload; the private bucket and RLS validate the company/record/grant. Record reads return object paths only when the object exists; the UI requests short-lived signed URLs. Failed upload keeps the saved record and offers an upload retry on the form. The actual 5 MB device image, visual readability, cancellation, storage failure and retry were not tested on device. The new default-off migration was not applied locally.

## Verification

- `npm run typecheck` — passed.
- `npm run lint` — passed.
- `npm run build:check` — passed; Expo exported an Android JS bundle. Expo emitted a pre-existing warning that no `iosAppId` is configured; this does not affect the Android export.
- `npx prettier --check src/ui/primitives.tsx src/features/company-admin/CompanyAdmin.tsx src/features/home/WorkspaceHome.tsx src/features/money/Money.tsx src/infra/evidence.ts` — passed.
- `npx supabase status` — unavailable: no managed stack exists for this project. Docker is not installed in the environment. Therefore the migration, SQL policies, local Supabase tests, Mailpit delivery, and backend denial cases were not executed.
- No Android device/emulator walkthrough was available. Screen reader behavior, 360dp layout, dialog keyboard/backdrop behavior, multi-role journeys, real image processing, and workspace isolation remain unverified at runtime.

## Remaining work

Run the required local Supabase migration and database suites in an environment with Docker/local Supabase, then use synthetic accounts and Mailpit to execute the invite, evidence-disabled/enabled, and workspace isolation cases. Storage enforces declared JPEG MIME and byte limits, but does not decode image dimensions; a future trusted upload boundary should validate decoded dimensions before evidence is enabled outside local testing. Walk the screens on Android at 360dp and a larger width, including TalkBack, keyboard and Back behavior. Evidence must remain disabled in hosted environments unless deliberately enabled through a trusted operator after those checks.

## Follow-up: pause all photo uploads

**Date:** 18 December 2026

- Removed photo selection and upload UI/code from field progress, damage, complaint and finance proof forms. Existing authorized record-evidence viewing remains read-only.
- Vehicle Vault attachments are now PDF-only. Existing document viewing remains available; new image attachments are rejected by the picker and the Storage bucket MIME allowlist.
- Removed the photo picker/manipulator dependencies and picker config plugin. The now-unused `src/infra/evidence.ts` and `src/ui/PhotoAttachment.tsx` were deleted.
- Added `20261218130000_disable_photo_uploads.sql`: a database trigger rejects new/updated field photo metadata, field-evidence Storage insert/update policies deny writes, and `reserve_proof` rejects upload reservations. Existing read policies and signed viewing remain intact.
- The existing `20261218120000_record_evidence_default_off.sql` still sets the workspace flag off and prevents authenticated clients from enabling it. The new write denials are independent of that flag.
- Verification: `npm run lint` passed before dependency restoration. `npm run typecheck` failed because `node_modules` lacked Expo/TypeScript packages after npm dependency cleanup. `npm ci --ignore-scripts --no-audit --no-fund` was started to restore the lockfile install but did not finish during this run; TypeScript and Android build verification remain outstanding. Supabase migration/runtime checks and Android walkthrough were not run; Docker/local Supabase and an Android device were unavailable.

## Follow-up: pre-Home authentication and onboarding UI

**Date:** 18 December 2026

- `src/ui/primitives.tsx`: auth and entry screens now use keyboard padding with the entry-header offset and allow the form content to grow/scroll while preserving the shared shell. Existing button, field, help and safe-area primitives remain in use.
- `src/features/foundation/FoundationScreen.tsx`: clarified signup, passwordless login, recovery and code verification purpose; gave passwordless login a distinct secondary surface; named the reset/login code actions; explained the post-recovery login; grouped invitation company/role/site details; clarified workspace access checks and final workspace opening; and adjusted chooser emphasis. Existing Supabase Auth methods, verification calls, invite acceptance RPC and server workspace validation were left unchanged.
- Flow trace: signed-out routing is handled by the `welcome/signup/login/code-login/forgot/check/reset` modes; verification remembers its `codeSource`; invite review is loaded via `review_invite` and accepted via `accept_invite`; no-access company creation uses `create_company`; workspace choices come from `workspaces()` and are validated through `workspace_home` before Home. App callback/deep-link parsing in `src/infra/appLinks.ts` was not modified.
- `npm run typecheck` — passed.
- `npx prettier --check src/features/foundation/FoundationScreen.tsx src/ui/primitives.tsx` — passed.
- `npm run android` — debug APK built and installed/launched on the Pixel 10 Android 17 emulator. `adb` reports 1080×2424 at 420 dpi (approximately 411dp width). The emulator surface was not available to the UI automation, so screen appearance, keyboard, 360dp, larger-width, TalkBack, text scaling and interaction walkthroughs were not visually/device verified.
- `npm run lint` — blocked before linting by the installed dependency mismatch: ESLint reports configured rule `@typescript-eslint/no-wrapper-object-types` is missing from the installed TypeScript ESLint plugin. No dependency files were changed for this prompt.
- Auth journeys requiring Supabase were not exercised: success/failure login, signup/verification/resend/change email, code login, recovery/password update, invite matching/mismatching accounts, company creation retry, multi-workspace selection, and offline/expired/revoked cases. No production Auth, SMTP, invitation, or company data was used.

## Follow-up: shared navigation, Home and Khata UI

**Date:** 18 December 2026

- `src/ui/primitives.tsx`: the role-specific four-tab navigation now floats with side and safe-area-aware bottom insets, a compact white bordered/elevated surface, selected tab background/text/icon styling and 56dp targets. Scroll and list content receive extra bottom room so the bar does not cover the final item. The surrounding screen remains transparent/page-colored. The workspace header inset now receives a matching `colors.chrome` backdrop and keeps dark status icons.
- The workspace drawer now has a fixed Sign out footer, separate from its scrollable destinations. It calls the existing `logOut` callback from the shared workspace navigation provider through the dirty-form navigation guard; session and scoped-query cleanup remain in the existing foundation logout flow.
- `src/features/home/WorkspaceHome.tsx`: action groups use two columns from 320dp at standard font scale, with the existing one-column fallback for larger text. Home identity now shows greeting/name, company display name and role; the username, date and sign-out control were removed from the card. Freshness is below the card and uses Asia/Kolkata time with a dated fallback for older successful data. Home hides the header refresh icon while retaining pull-to-refresh.
- `src/features/money/Money.tsx`: the vertical balance rows became horizontally swipeable compact cards. All amounts start masked; the 56dp eye control and any masked card reveal/hide the entire summary. Hidden accessibility labels contain no amount. Existing role-specific metrics, values, site scope and rupee formatter remain in use.
- `npm run typecheck` — passed.
- `npx prettier --check src/ui/primitives.tsx src/features/home/WorkspaceHome.tsx src/features/money/Money.tsx` — passed.
- `git diff --check` — passed.
- `npm run android` — Android debug build succeeded and installed/launched on Pixel 10 / Android 17. Emulator is 1080×2424 at 420 dpi (about 411dp wide). CUA could not access the emulator surface, so this confirms build/install only; visual acceptance is unverified.
- `npm run lint` remains blocked by the existing installed dependency mismatch documented above (`@typescript-eslint/no-wrapper-object-types` is configured but missing from the installed plugin).
- Not walked on device: 360dp, alternate widths, all six role Home variants, nav/drawer destination taps, sign-out and unsaved-form confirmation, long labels/counts, large font fallback, status-bar seam/gesture inset, Khata horizontal/vertical gesture interaction, amount visibility/TalkBack, and long currency values. These remain acceptance items, not passed checks.

## Follow-up: Google Mobile Ads native module startup crash

**Date:** 18 December 2026

- Root cause: `AdsProvider.tsx` and `InlineBanner.tsx` imported `react-native-google-mobile-ads` at module scope. Expo Go or a dev binary without the ads native package therefore threw from `TurboModuleRegistry.getEnforcing` while Expo Router loaded the route tree, before `adsAllowedOnDevice()` could return false.
- `src/features/ads/config.ts` now lazily loads and caches the ads SDK only on Android outside Expo Go, with a safe null fallback if the native module is unavailable. `AdsProvider.tsx` and `InlineBanner.tsx` no longer statically import the package, so an unsupported/stale binary can start without ads.
- The Expo config still includes the Google Mobile Ads plugin for native builds. Rebuilt and installed the development Android app; generated `PackageList.java` contains `ReactNativeGoogleMobileAdsPackage`. The resumed development app log after installation had no new `TurboModuleRegistry`/ads-module error. Older pre-install errors remained in logcat history.
- `npm run typecheck`, Prettier checks for the three ads files, and `git diff --check` — passed. `npm run android` — build/install/launch passed.
- Expo Go intentionally does not load or show ads. If an older installed binary is used, rebuild it with `npm run android` (or a fresh EAS development build) to enable the native ads SDK.

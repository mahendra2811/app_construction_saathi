# Supabase-only business data cutover

Construction Saathi uses Supabase as the only source of truth for business records. Lists, forms, settings, history and uploaded evidence are read from or written to Supabase. The only prior business-data exception was encrypted SQLite field drafts (`progress`, `damage`, `complaint`).

## Changes in this cutover

- Added `workspace_drafts` in the private schema with user, company and role-grant scope. Authenticated RPCs read, save and delete drafts after `require_workspace` verifies the current grant.
- The draft API accepts only the three supported draft kinds, caps JSON payloads at 16 KB and rejects photo paths. Local photo attachments are discarded during legacy migration because these drafts have no attachment upload flow.
- “Save draft” now confirms only after the Supabase RPC succeeds. Final record submission clears the Supabase draft only after the record save succeeds.
- After sign-in and workspace loading, the app attempts a one-time migration of all unexpired local drafts for that account. Each row is deleted only after its remote save succeeds. A missing workspace or failed upload leaves that row in the encrypted local database and reports an error. Opening a draft form also retries a failed migration.
- On successful migration, the old SQLite database and its encryption key are deleted. The SQLite reader remains as a one-time upgrade bridge for existing installs; new drafts are never written locally.
- Logout no longer deletes drafts. They remain associated with the account and can be restored after signing back in.

## Local state that remains by design

Supabase Auth refresh/access tokens remain in Android Keystore protected SecureStore so the client can authenticate. The selected workspace and first-run tour flag are device preferences. These values are not business records and do not act as confirmation of a business operation. All success messages for business writes follow an acknowledged Supabase response.

## Apply and verify

The app’s `.env` targets project `bcdxiilhitrozxkbzqjk` (`construction_saathi_app`). The CLI is now logged into the correct account and this checkout is linked to that project. Migrations `202612130001` through `202612130005` have been applied. A read-only catalog check confirmed `app_private.workspace_drafts` and all three draft RPCs exist remotely; the migration history now matches local files.

Before distributing the updated app:

1. Keep the CLI linked to `bcdxiilhitrozxkbzqjk`; do not link or push this checkout to GaadiPulse.
2. Install an updated app build over the existing Android install with its current signing identity, then open a field draft while signed in. The installed `com.pooniya.cs.development` build is non-debuggable and its app-private files cannot be read with `run-as`; the emulator also blocks root access. Do not uninstall it, since that would erase any legacy local drafts before the app migration can run.
3. Verify a draft save, fetch, final submission and deletion in the updated app. Confirm the remote row is present before the local migration deletes the legacy database/key. A network failure must show an error and must not claim success.

The connected target is an Android 17 emulator with `com.pooniya.cs.development` version `1.0.0` installed. Its private draft database could not be inspected or migrated because the installed build is non-debuggable and the emulator does not permit root access. The source migration is ready to run on first draft access after a compatible app update is installed.

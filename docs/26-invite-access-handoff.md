# Invite and access handoff

> Superseded for adding staff by [docs/28](28-staff-temporary-logins.md). Resend and the `/join` link are no longer needed for that flow.

## Root cause and fix

| Finding | Root cause                                                                                | Change                                                                                                                                     |
| ------- | ----------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| A       | `save_staff_and_invite` referenced a variable as a table qualifier and failed with 42P01. | New migration corrects the transaction path.                                                                                               |
| B–C     | `provision-staff` could reset an existing account password and bypass email proof.        | Removed the working-tree function; invitation flow now uses a verified account and invite token. Hosted function still needs owner action. |
| D       | Existing inactive membership/grant was not restored.                                      | New acceptance path restores exact membership/grant under the invite transaction.                                                          |
| E, G    | Existing people could duplicate or have profile fields overwritten by partial data.       | Invite RPC reuses same-site person data and rejects conflicting site assignments.                                                          |
| F       | Inbox acceptance replay was not idempotent.                                               | Acceptance returns the existing result for a repeated accepted token.                                                                      |
| H       | Provider delivery outcome was not stored or shown.                                        | Stores sent/failed state and presents retry/share paths.                                                                                   |
| I       | Hosted Edge Function requires Resend configuration.                                       | Function validates HTTPS `/join` redirect and reports provider status; secrets remain untouched.                                           |
| J       | Tests bypassed the failing invite RPC.                                                    | Foundation test now uses `save_staff_and_invite`; invite replay script added.                                                              |

## Access behavior

Acceptance requires a verified matching email. The user sees the company/role/site before accepting. After acceptance the app reloads workspace grants and shows the chooser when multiple are available. One selected grant is active per action, and server RPCs continue to authorize the grant.

## Verification

The new migration was replayed with all 48 migrations on a temporary PostgreSQL 17 database. Direct SQL checks exercised invite creation, wrong-email rejection, successful acceptance and replay; the accepted audit and staff/grant counts were checked. Hosted Supabase, Auth email, Resend delivery and Android behavior were not verified. The automated `db:test:invites` script requires local Supabase credentials/services and still needs a run.

## Owner actions

- Confirm hosted Auth has Confirm email enabled.
- Undeploy hosted `provision-staff` and review any temporary passwords already issued.
- Configure a verified Resend sender and `INVITE_RESEND_API_KEY`, `INVITE_FROM_EMAIL`, `INVITE_APP_REDIRECT` in the approved secret store.
- Approve and deploy the migration, Edge Function, then app release in that order. Check the supported older app versions before removing the old function.
- Restore the `https://techbuilder.pooniya.com/join` route and asset links; prior audit observed HTTP 502.

## Final implementation status

The app source now typechecks, lints and exports for Android. The migration file includes the invite correction and delivery tracking. The photo release flag migration was also applied to the temporary PostgreSQL replay database and `photo_uploads` returned false. The managed Supabase integration suite remains blocked because `supabase status` reports that no local managed stack exists.

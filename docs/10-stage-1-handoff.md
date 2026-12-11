# Stage 1 checkpoint

The Expo Android development APK installed on the Pixel 10 emulator. The walkthrough went from a new account through Mailpit verification, Owner company creation, first-site creation, app restart and logout. The development APK measured about 90 MiB, and the first Expo Hermes export measured about 3.3 MB of JavaScript bytecode. These are development and export measurements. Physical-device, release-mode timing remains open.

Local Supabase tests passed with two synthetic companies, all six roles, multiple roles and sites for one account, duplicate company requests, wrong-email and expired invitations, membership revocation, and cross-company denial. Mailpit delivery and PKCE signup and password recovery passed through the Auth API. Staff invitation email delivery also passed via the local Edge Function and Mailpit. The release uses the implementation plan's local-only configuration at this checkpoint.

Reference commit and expected behavior are in the [parity ledger](09-parity-ledger.md). See the [root README](../README.md) for local setup and test commands.

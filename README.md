# Construction Saathi Android

See the [implementation index](docs/README.md) and [parity ledger](docs/09-parity-ledger.md).

## Android setup with hosted Supabase

1. Run `npm ci`.
2. Set `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY` in the ignored `.env` file. Use the hosted HTTPS project URL and publishable key. Remove any older Supabase overrides from `.env.local`.
3. Apply the migrations and deploy the Edge Functions to the hosted project. Configure custom SMTP for Supabase Auth and the email provider for staff invitations. See the [release handoff](docs/14-stage-5-handoff.md).
4. Install the [Supabase Auth email templates](supabase/email-templates/README.md). Start an Android emulator or connect a device and run `npm run android`. Enter the emailed code in the app for signup verification, code sign-in and password recovery.

Run `npm run lint`, `npm run typecheck` and `npm run build:check` for basic checks. The separate SQL fixture tests use a disposable loopback database. `npm run db:reset` recreates that local database and removes its fixture and test data.

## Stage 3 database fixture tests

Replay pending migrations against the local fixture database before running `npm run db:test:stage3`.

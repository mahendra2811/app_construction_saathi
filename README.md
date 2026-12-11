# Construction Saathi Android

See the [implementation index](docs/README.md) and [parity ledger](docs/09-parity-ledger.md).

## Local Android setup

1. Run `npm ci`.
2. Run `npm run db:start`. On Apple silicon without Docker, use the Supabase native runtime. Give it a local directory whose full path contains no spaces.

   ```sh
   export SUPABASE_HOME="/tmp/construction-saathi-runtime-$UID"
   npm run db:start -- --runtime native
   ```
3. Run `npm run android:env` once to create the emulator-only `.env.local`. The script uses the local publishable key and Android's `10.0.2.2` host alias. With a USB Android device, use `adb reverse tcp:54321 tcp:54321` and set the URL to `http://127.0.0.1:54321` in that local file.
4. Start an Android emulator and run `npm run android`. Local signup goes straight to company setup or the pending invitation while signup confirmation is disabled. Keep confirmation enabled in hosted environments until the OTP flow is ready. Use the local Mailpit inbox on port 54324 for password recovery. Open recovery links on the device that requested the email, because the PKCE verifier lives on that device.
5. To send staff invitations through Mailpit, copy `supabase/functions/.env.example` to `supabase/functions/.env` and run `npx supabase functions serve --env-file supabase/functions/.env` in another terminal using the same runtime. The example URL is for the native runtime. For a container runtime use a Mailpit address reachable from its Edge Function container.

Run `npm run lint`, `npm run typecheck`, `npm run build:check` and `npm run db:test` before a checkpoint. For mail delivery coverage, run `CS_TEST_INVITE_DELIVERY=1 npm run db:test` while the local functions process is running. The database tests use synthetic accounts against a loopback endpoint. `npm run db:reset` recreates the local database and removes its fixture and test data.

## Stage 3 testing pass

Replay pending migrations against the local fixture database before running `npm run db:test:stage3`. To also prepare an Android Owner fixture, run the same command with `CS_ANDROID_SMOKE_FIXTURE=1`. The fixture is written to the ignored `.android-build/` directory. With a development APK installed and Metro running, run `ANDROID_SERIAL=<device> python3 e2e/android-smoke.py --fleet-money`.

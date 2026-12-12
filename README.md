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





# this is local setup for my use case, not the official instructions

<!-- my use case -->
cd "/Users/pooniya0092/Documents/p_project/a_App/10. Construction_saathi"

## 1. Run locally on Android

Start an Android emulator or connect a phone with USB debugging enabled.

npm ci
adb devices
npm run android -- --device

This builds and installs the Expo development client. Once it’s installed, use npm start for day-to-day JavaScript changes. To check that your Expo dependencies match the SDK, run npx expo install --check. Expo development builds (https://docs.expo.dev/develop/development-builds/create-a-build/)

## 2. Build and install the signed staging APK

The EAS project is linked, and its preview environment already has the hosted Supabase URL and publishable key.

eas env:exec preview 'npm run release:check -- preview'
eas env:exec preview 'eas build -p android --profile preview'

Once the new build finishes, install it on an emulator through Expo or download the APK and install it on your phone with adb. The staging APK runs without Metro. Expo APK installation (https://docs.expo.dev/build-reference/apk/)

# Expo install on an emulator
eas build:run -p android --profile preview --latest

# Install the downloaded APK on a connected phone
adb install -r ~/Downloads/construction-saathi-preview.apk

To build that same preview profile on your Mac instead of in the EAS cloud:

mkdir -p .android-build
eas env:exec preview \
  'eas build -p android --profile preview --local --output .android-build/construction-saathi-preview.apk'
adb install -r .android-build/construction-saathi-preview.apk

## 3. Host the public account deletion page

The Supabase backend is already hosted. The public deletion page is the remaining web hosting task. Here’s a Vercel example that prepares the page using the Supabase URL in your .env and uploads only the generated page. Vercel deploy CLI (https://vercel.com/docs/cli/deploy)

mkdir -p .android-build/deletion-site
node --env-file=.env --input-type=module <<'NODE'
import { readFileSync, writeFileSync } from 'node:fs';

const endpoint = new URL(
  '/functions/v1/account-deletion',
  process.env.EXPO_PUBLIC_SUPABASE_URL
);
const page = readFileSync('site/account-deletion.html', 'utf8');

writeFileSync(
  '.android-build/deletion-site/index.html',
  page.replace('ACCOUNT_DELETION_FUNCTION_HTTPS_URL', endpoint.href)
);
NODE

npx vercel deploy .android-build/deletion-site --prod

After deployment, use the final public HTTPS origin below. Use the scheme and hostname only, with no path or trailing slash. Supabase function secrets (https://supabase.com/docs/guides/functions/secrets)

npx supabase secrets set --project-ref bcdxiilhitrozxkbzqjk \
  ACCOUNT_DELETION_PUBLIC_ORIGIN=https://your-deletion-site.vercel.app

## 4. Build for Google Play

Once production signing and the final HTTPS URLs are configured, build the AAB for com.pooniya.cs. Use the AAB for Play Console and the preview APK for direct device installation. Expo Android submission (https://docs.expo.dev/submit/android/)

eas env:exec production 'npm run release:check -- production'
eas env:exec production 'eas build -p android --profile production'

For the basic checks you requested:

npm run lint
npm run typecheck
npm run build:check 
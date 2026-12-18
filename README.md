# Construction Saathi for Android

Construction Saathi is an Expo React Native app. Hosted Supabase is the only business-data backend. The Android package IDs are `com.pooniya.constructionsaathi.development`, `com.pooniya.constructionsaathi.preview` and `com.pooniya.constructionsaathi` for development, preview and Play production.

Read the [implementation index](docs/README.md), [parity ledger](docs/09-parity-ledger.md) and [Supabase-only cutover notes](docs/17-supabase-only-cutover.md) for feature scope and backend status.

**Updating Google Play?** Start with the [Play Store update guide](docs/play-store-updates.md) for the current signed AAB, version changes, signing setup and production upload.

## Requirements

- Node.js 24 and npm.
- Android Studio with an Android SDK and emulator, or an Android phone with USB debugging enabled.
- Expo account access to `@mahi0092/construction_saathi_app` for EAS builds.
- Supabase access to `construction_saathi_app` (`bcdxiilhitrozxkbzqjk`) for migrations and function deployment.

Install dependencies from the repository root:

```bash
npm ci
npx expo install --check
```

## Environment setup

For local development, copy `.env.example` to `.env` and fill in the hosted Supabase project URL and its **publishable** key:

```bash
cp .env.example .env
```

Required client values:

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://bcdxiilhitrozxkbzqjk.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=YOUR_SUPABASE_PUBLISHABLE_KEY
```

Keep `.env` private. The app must only contain the Supabase publishable/legacy anon key. Never put a Supabase secret or `service_role` key in an `EXPO_PUBLIC_` variable or in the Android app. Production config also requires the approved HTTPS app-link, support, privacy, terms and account-deletion URLs; see [.env.example](.env.example) and the [Stage 5 handoff](docs/14-stage-5-handoff.md).

For EAS cloud builds, create the same variables in the Expo project’s `development`, `preview` and `production` environments. Example:

```bash
npx eas login
npx eas env:set --environment preview --name EXPO_PUBLIC_SUPABASE_URL --value 'https://bcdxiilhitrozxkbzqjk.supabase.co' --visibility plaintext
npx eas env:set --environment preview --name EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY --value 'YOUR_SUPABASE_PUBLISHABLE_KEY' --visibility sensitive
npx eas env:list --environment preview
```

Repeat for `development` and `production` as needed. The publishable key is designed for client use; database permissions must still be enforced by Supabase functions, RLS and grants.

Production builds also require the approved HTTPS links in the `production` EAS environment:

```bash
npx eas env:set --environment production --name EXPO_PUBLIC_APP_LINK_ORIGIN --value 'https://your-app-domain.example' --visibility plaintext
npx eas env:set --environment production --name EXPO_PUBLIC_SUPPORT_URL --value 'https://your-app-domain.example/support' --visibility plaintext
npx eas env:set --environment production --name EXPO_PUBLIC_PRIVACY_URL --value 'https://your-app-domain.example/privacy' --visibility plaintext
npx eas env:set --environment production --name EXPO_PUBLIC_TERMS_URL --value 'https://your-app-domain.example/terms' --visibility plaintext
npx eas env:set --environment production --name EXPO_PUBLIC_ACCOUNT_DELETION_URL --value 'https://your-app-domain.example/account-deletion' --visibility plaintext
```

To pull an EAS environment into an ignored local file:

```bash
npx eas env:pull --environment development --path .env.local
```

## Run on an Android emulator or phone

Start an emulator in Android Studio or connect a phone with USB debugging enabled. Check that ADB sees it:

```bash
adb devices -l
```

Build and install the development app (`com.pooniya.constructionsaathi.development`):

```bash
npm run android -- --device
```

Start Metro for subsequent JavaScript and TypeScript changes:

```bash
npm start
```

Useful development commands:

```bash
npx expo start --dev-client --clear  # restart Metro and clear its cache
npx expo install --check             # check Expo package compatibility
npm run lint                         # ESLint
npm run typecheck                    # TypeScript
npm run build:check                  # Android JavaScript/assets export
```

`build:check` creates an export bundle; it is not an installable APK and does not check Android signing.

## Supabase CLI and backend changes

The app connects to hosted Supabase. The `supabase/migrations` files are the versioned source for that hosted schema; keep them in the repository. Local Supabase is used only by the disposable SQL integration tests and CI, not by the installed app.

Log in and link the CLI once per machine:

```bash
npx supabase login
npx supabase projects list
npx supabase link --project-ref bcdxiilhitrozxkbzqjk
```

The link command may ask for the Supabase **database password**. This is not the publishable key or API secret. Check the linked target and migration history before changing the backend:

```bash
npx supabase projects list
npx supabase migration list --linked
npx supabase db push --linked --dry-run
```

Apply reviewed, pending migrations to the linked Construction Saathi project:

```bash
npx supabase db push --linked
```

Deploy updated Edge Functions when their source changes:

```bash
npx supabase functions list --project-ref bcdxiilhitrozxkbzqjk
npx supabase functions deploy --project-ref bcdxiilhitrozxkbzqjk
```

Set a server-only function secret when required (do not use `EXPO_PUBLIC_`):

```bash
npx supabase secrets set --project-ref bcdxiilhitrozxkbzqjk SECRET_NAME='secret-value'
```

Supabase Auth email templates are maintained in [supabase/email-templates](supabase/email-templates/README.md) and pasted into the Supabase Dashboard. Never deploy SQL or functions to another project by mistake; check the project reference before each backend change.

### Optional disposable local SQL tests

The Android app does not connect to this local stack. CI uses a throwaway Supabase database to test migrations with fixtures. Run it locally only when working on SQL tests and Docker is available:

```bash
npm run db:start
npm run db:reset
npm run db:test:stage3
npx supabase stop
```

`db:reset` deletes and recreates the **local disposable** database. It does not reset the hosted project.

## EAS builds: development, APK and AAB

Check the Expo account and linked project:

```bash
npx eas login
npx eas whoami
npx eas project:info
```

The checked-in EAS profiles are:

| Profile          | App ID                                       | Artifact               | Use                                           |
| ---------------- | -------------------------------------------- | ---------------------- | --------------------------------------------- |
| `development`    | `com.pooniya.constructionsaathi.development` | Development client APK | Metro and native development                  |
| `preview`        | `com.pooniya.constructionsaathi.preview`     | APK                    | Hosted staging and direct installs            |
| `production-apk` | `com.pooniya.constructionsaathi`             | Production-signed APK  | Direct installation of the production package |
| `production`     | `com.pooniya.constructionsaathi`             | AAB                    | Google Play upload                            |

Build a development client or hosted preview APK:

```bash
npx eas build --platform android --profile development
npx eas build --platform android --profile preview
```

Run the release preflight, then build the production APK for direct device installation:

```bash
npx eas env:exec production 'npm run release:check -- production-apk'
npx eas env:exec production 'eas build --platform android --profile production-apk'
```

For a Play Store AAB, first complete the [production signing setup](docs/play-store-updates.md#prepare-signing-once). To build in EAS cloud:

```bash
npx eas env:exec production 'npm run release:check -- production'
npx eas env:exec production 'eas build --platform android --profile production'
```

EAS prints a build URL. Download the artifact from that page or use the commands below for the latest preview APK:

```bash
npx eas build:list --platform android --limit 10
npx eas build:run --platform android --profile preview --latest
```

### Build locally with EAS

EAS local builds require Android build tools and Java installed on the Mac. The output folder is ignored by Git.

```bash
mkdir -p .android-build
npx eas env:exec preview 'eas build --platform android --profile preview --local --output .android-build/construction-saathi-preview.apk'
npx eas env:exec production 'eas build --platform android --profile production-apk --local --output .android-build/construction-saathi-production.apk'
npx eas env:exec production 'eas build --platform android --profile production --local --output .android-build/construction-saathi-production.aab'
```

APK files can be installed directly. AAB files cannot; Play generates device-specific APKs from the uploaded bundle. **Google Play submissions use the production AAB, not an APK.** The APK profile is for direct installation and verification. [Expo APK build guide](https://docs.expo.dev/build-reference/apk/) · [Expo Android submission guide](https://docs.expo.dev/submit/android/)

## Install, launch and inspect an APK

Install a downloaded APK on the connected device or emulator:

```bash
adb devices -l
adb install -r "$HOME/Downloads/construction-saathi-preview.apk"
```

Launch by package ID:

```bash
adb shell monkey -p com.pooniya.constructionsaathi.preview 1
```

Useful device commands:

```bash
adb shell pm list packages | grep 'com.pooniya.constructionsaathi'
adb logcat -s ReactNativeJS Expo
```

Use `adb install -r` only for an update signed with the same Android signing key as the installed app. Do not uninstall a build that may contain legacy drafts; uninstalling erases its private app data.

## Google Play release

From the project root on the release Mac, run:

```bash
npm run release:play
```

This increments the patch version and production version code, builds and verifies a signed AAB for `com.pooniya.constructionsaathi`, then prints the version, file path and SHA-256. Upload the root file printed by the command, named `play-release-DD-MM-YYYY.aab` using India Standard Time. Each successful build refreshes the daily root copy and archives a versioned copy under `.android-build/play-releases/`. If you already prepared the version and code manually, use `npm run release:play -- --current`. See the [Play Store update guide](docs/play-store-updates.md) for signing requirements and upload steps.

## Common project checks

```bash
npm ci
npx expo install --check
npm run lint
npm run typecheck
npm run build:check
npm run release:check -- preview
npx supabase migration list --linked
```

See the [release handoff](docs/14-stage-5-handoff.md) for release prerequisites, signing and remaining Play Console tasks.

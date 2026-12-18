# Update Construction Saathi on Google Play

Use the existing Play listing for `com.pooniya.constructionsaathi`. Run the commands below in the Android repository root.

## Build the next release

```bash
npm run release:play
```

The command increments the patch version and production version code together. For example, a checkout at **2.0.1 (6)** builds **2.0.2 (7)**. The source of truth is `version` and `androidVersionCode` in [package.json](../package.json). Expo reads both values from that file. Check the highest uploaded Play code if another checkout has also produced releases.

The build uses a temporary workspace, loads the EAS production environment, generates native Android files and signs the AAB with the local upload key. It verifies the package, version, code, signature and certificate before updating the repository's package and lockfile versions. Upload the root file printed by the command, named `play-release-DD-MM-YYYY.aab` using India Standard Time. The command refreshes the daily copy after verification and prints its path, the versioned archive path under `.android-build/play-releases/`, and the SHA-256. A build or verification failure leaves the version available to retry.

If you already prepared a version and code, build them once with:

```bash
npm run release:play -- --current
```

The command preserves earlier release files. To publish a previously built bundle, use the file already in the release folder. The earlier 2.0.0 (5) candidate is archived separately at `.android-build/play-release-2.0.0-5/construction-saathi-2.0.0-5-play-signed.aab`.

## Release Mac requirements

Use Python 3.11 or later, rsync, the Android SDK, JDK, installed npm dependencies and an EAS CLI session with access to the production environment. The command uses the local upload key from the release Mac's private `construction_saathi_app/play-upload-reset-2026-12-15` credential directory. On another release machine, set `CS_UPLOAD_KEY_DIR` to the equivalent private directory containing `upload-keystore.jks` and `keystore-credentials.txt` with the existing `storepass`, `keypass` and `alias` entries.

For final verification, install `bundletool` on PATH or set `BUNDLETOOL_JAR` to its standalone JAR. The release Mac can also use its previously verified local copy. The local build signs directly with the approved upload key. The EAS-managed credential instructions below apply to the alternative EAS Build workflow.

## Prepare signing once

EAS defaults to managed credentials for this project's production profile. Use the upload key registered under **Play Console → App integrity → App signing → Upload key certificate**. On the release Mac, the approved replacement keystore is in the private credential store under `construction_saathi_app/play-upload-reset-2026-12-15/upload-keystore.jks`, with alias `upload`. Retrieve the passwords from that store.

If the production package already has that key in EAS, proceed to the build. Otherwise, run the interactive credentials manager. The following commands load the required production configuration into the CLI and keep the environment file in the ignored build directory:

```bash
mkdir -p .android-build
eas env:pull --environment production --path .android-build/eas-production.env
APP_VARIANT=production node --env-file=.android-build/eas-production.env "$(command -v eas)" credentials --platform android
```

Select **production**, confirm the displayed application identifier is `com.pooniya.constructionsaathi`, then open **Keystore** and supply the existing keystore when prompted. Use it as the default build credential for this package. Confirm its SHA-256 matches the Play upload certificate. The reset certificate for this release begins with `29:A3:F3:45` and ends with `75:2A:3E:B4:E8`. [Expo existing credentials guide](https://docs.expo.dev/app-signing/existing-credentials/)

## Upload to the existing listing

1. In **Play Console → Construction Saathi → Production → Create new release**, upload the verified AAB. If Play already has this version code from internal testing, select the bundle from the release library or promote the tested release.
2. Confirm the version name and code shown by Play, enter release notes, and resolve any blocking validation messages. Save as draft to pause, or follow the review and rollout prompts when ready.
3. After rollout, check the **Production** track for availability and verify both an update from the previous Play build and a clean install. Record the published version, code and bundle checksum in the [release handoff](14-stage-5-handoff.md). [Google Play release guide](https://support.google.com/googleplay/android-developer/answer/9859348)

Manual upload uses your Play Console login. If using EAS Submit for an internal draft, it additionally needs a Google service account authorized for this app. With that credential configured, use the exact filename printed by your build in place of the example below:

```bash
eas env:exec production 'APP_VARIANT=production eas submit --platform android --profile internal-draft --path play-release-18-12-2026.aab'
```

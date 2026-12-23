# Stage 5 release handoff

The repository has separate EAS profiles for a signed staging APK and a production AAB. Play submission uses the separate `internal-draft` profile. A draft upload does not send changes for review. Heavy testing was deferred. A Play release has not been created.

The previous hosted preview uses `com.pooniya.cs.preview`, version `0.1.0` (code `1`). The EAS APK signature, hosted Supabase configuration and bundled OTP screens were verified. It targets Android API 36 and includes `arm64-v8a`, `armeabi-v7a`, `x86` and `x86_64`. [Previous hosted Android preview build](https://expo.dev/accounts/mahi0092/projects/construction_saathi_app/builds/ab929c48-8d39-4202-a663-f7dcdc0b42e4)

- EAS-reported Git revision `1e8d90652c0e4fa643d67cc6cc1b1d3b914c875c`
- APK SHA-256 `98e751b8e1c38844c541e45e1307c863451edc2205d19e8905470c31378576f6`
- Preview signing certificate SHA-256 `cc25bc50304aaf3bba8013016d71d0f6d9d2cb2d57f65d82c81eb606562bfecd`
- A clean Android API 36 emulator installed the signed APK, cold-launched it, and displayed the welcome screen and signup and login controls. Physical-device and full workflow testing remain pending.

## Current Android candidate

The signed preview build runs under `@mahi0092/construction_saathi_app` for `com.pooniya.cs.preview`, version `1.0.0` (code `1`). It includes the form policy changes and the native document picker. [Current EAS preview build](https://expo.dev/accounts/mahi0092/projects/construction_saathi_app/builds/96d38b82-e8d6-47a7-a0ae-576c67ee0bb6)

- EAS-reported source revision `0627457a11a4e2f70bafce6aebb0c8762f2ad204`, with the form changes included in the uploaded working tree
- APK SHA-256 `83777f07bd1d0e5ccd651a8b409dbe78a054b3a5cdafe1e4432d9da880eaa8e4`
- Verified signing certificate SHA-256 `cc25bc50304aaf3bba8013016d71d0f6d9d2cb2d57f65d82c81eb606562bfecd`
- Android target API 36 with `arm64-v8a`, `armeabi-v7a`, `x86`, and `x86_64`
- The dedicated Android API 36 emulator installed the APK and signed in to the hosted QA workspace. Android's file picker selected a PNG, the vault uploaded it, and the stored bytes matched the source. Opening the attachment handed the signed URL to Chrome. The Money workbook saved directly to `Downloads/Construction Saathi` and passed XLSX archive validation. Physical-device acceptance remains pending.

The [TechBuilder UI update](16-techbuilder-ui-parity.md) follows this hosted preview. It has a separate local Android build and uses the same hosted Supabase project.

## Hosted backend setup

The `construction_saathi_app` project has migrations `202612110001` through `202612110022`, with versions recorded in `supabase_migrations.schema_migrations`. The dedicated Construction Saathi QA workspace has Owner, Site Manager, Accountant, Supervisor, Driver, and Worker access. Password sign-in, shared invitation acceptance for the five staff roles, and workspace Home passed against the hosted API. The workspace has an active site and assigned vehicle, diesel stock, and separate pending expense approval and ledger verification entries. Credentials are stored locally in an ignored owner-readable QA file for private handoff.

The hosted project has all three Edge Functions from `supabase/functions`. A demo Owner received an XLSX workbook and an anonymous export was rejected. A separate synthetic account verified deletion request intake and the pending reference. A wrong password was denied. The hosted vault passed private attachment upload, signed retrieval, and anonymous denial. All six Auth email templates use one-time codes. Delivery of a live sign-in OTP from `app.callnest@gmail.com` through Supabase Auth SMTP was confirmed by the recipient.

Staff invitation links work through the share flow. Email delivery for staff invitations needs `INVITE_RESEND_API_KEY`, `INVITE_FROM_EMAIL` and `INVITE_APP_REDIRECT` from the approved sender and website. The public deletion form needs `ACCOUNT_DELETION_PUBLIC_ORIGIN` set to its deployed HTTPS origin. Use the [code-based Auth email templates](../supabase/email-templates/README.md) when provisioning another environment. [Supabase Edge Function deployment](https://supabase.com/docs/guides/functions/deploy)

The linked Supabase project now has both the notification inbox and evidence-permission migrations. A post-deployment migration-history check matched all 37 local versions, including `20261213180000` and `20261213180100`.

The native 2.0.0 development APK built successfully for arm64, installed over the matching development package on the emulator and cold-launched to the Log in and Create account controls (min SDK 24, target SDK 36). Lint, TypeScript and Android export passed. An isolated production prebuild with fixture URLs generated the published application ID and version code 5. The production preflight subsequently passed with the owner-provided URLs loaded from EAS. Production signing and Play-delivered upgrade testing are pending.

The unsigned production bundle is `.android-build/play-release-2.0.0-5/construction-saathi-2.0.0-5-unsigned.aab`, SHA-256 `1605c4b391d679c5ce023029568b6440415a69390dbbd846d1cc12c9a954ddd0`. Bundletool validated the bundle and manifest (production package, version 2.0.0, code 5, minimum SDK 24, target SDK 36 and both TechBuilder HTTPS paths). The bundle includes all four configured ABIs and requests 16 KB ZIP alignment. All 52 arm64 and x86_64 native libraries passed the 16 KB ELF load-segment alignment check. Device-specific APKs generated from this bundle with the local QA signer installed cleanly on the emulator, cold-launched to Log in, and opened Create account. The temporary install was removed. Production upload signing, a Play-delivered update and verified domain association remain outstanding.

## Decisions and access still needed

- **App identity.** The native update targets the existing `com.pooniya.constructionsaathi` listing. Development and preview append their respective suffixes. Earlier APK records above describe the retired preview identity. The old TWA APK contains version 1.1.0 (4). Native 2.0.0 uses candidate code 5. The owner confirmed that the highest Play code was 4 when preparing this release. The historical TWA AAB signer SHA-256 is `63:A9:54:CC:5C:FD:6B:4A:5A:2A:10:B7:C7:18:D3:A8:E5:59:E0:1B:27:84:F5:B6:C3:0C:1A:D3:CD:8C:04:2C`. The supplied Play upload certificate matches that fingerprint. EAS has no production credential set for this application ID. The local keystore requires its password before signing.
- **Expo and signing.** This checkout is linked to the `@mahi0092/construction_saathi_app` Expo project and its preview environment uses the hosted Supabase project. Configure the verified upload identity for production using the existing keystore after recovering its credentials. [Construction Saathi Expo project](https://expo.dev/accounts/mahi0092/projects/construction_saathi_app)
- **Backend and official URLs.** EAS production uses the approved Supabase project. The owner chose the [shared privacy and contact page](https://www.pooniya.com/privacy/construction-saathi) for support, privacy, terms and deletion. It returned HTTP 200 and includes contact and deletion instructions. A separate terms section was not visible. Invite and activity links use `https://techbuilder.pooniya.com`. The supplied Play deployment certificate fingerprint is `28:26:AE:B8:6C:99:8C:CE:BA:E5:B5:01:62:E4:C1:1A:4C:E4:C9:24:39:D0:A3:4E:88:71:B6:EE:3D:47:BF:D3`. The [website association file](../site/.well-known/assetlinks.json) preserves the reference site's fingerprints and includes the Play deployment and hybrid certificates. Merge it with any newer live entries and serve it at `/.well-known/assetlinks.json`. The host returned HTTP 502 from the build machine. Verify live association and both routes on a Play-installed device.
- **Play authorization.** Confirm Play listing access, the initial track and approval to upload, submit for review and publish. Google Play may require a closed test before production for eligible new personal accounts. Check the actual account status in Play Console. [Google Play testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465)

## Candidate sequence

With the approved environment variables loaded, resolve the configurations without contacting Supabase or uploading a build:

```sh
eas env:exec preview 'npm run release:check -- preview'
eas env:exec production 'npm run release:check -- production'
```

The app config provides the linked Expo owner, project ID and production Android package. Set the appropriate hosted Supabase URL and publishable key in each environment. Production also requires the HTTPS app-link origin, support, privacy, terms and account deletion URLs listed in [the environment example](../.env.example).

Load the EAS environment before invoking the build so the client can evaluate the dynamic Expo config. Use `eas env:exec preview 'eas build --platform android --profile preview'` for the staging APK. Use `eas env:exec production 'eas build --platform android --profile production'` once the production build is authorized. The npm bundle export checks JavaScript and assets. Native signing, manifest and ABI verification require the signed artifact.

After device acceptance and explicit upload authorization, upload the exact AAB to the approved Play track. Use `APP_VARIANT=production eas submit --platform android --profile internal-draft --path /path/to/candidate.aab` in the approved production environment for an internal draft when Expo Submit is configured. The first upload may need to happen through Play Console. Sending for review and rolling out are separate operations. [Expo Android submission](https://docs.expo.dev/submit/android/) · [Expo submission profiles](https://docs.expo.dev/eas/json/#android-specific-options)

## Data safety draft

| Data in the app                                                      | Use and collection                                                                                                                                 |
| -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| Signup name, email, and account ID                                   | Required for account authentication and workspace access. Supabase Auth processes credentials and emailed verification codes.                      |
| Staff and vendor details                                             | Used when an authorized user adds a member, guardian contact, vendor, or invitation. Contact fields vary by form.                                  |
| Site records, pay, expenses, cash movements, and vendor transactions | Recorded when a user submits the corresponding workflow. Visible according to the active company, site, and role.                                  |
| Evidence photos and vehicle documents                                | Optional uploads for the corresponding records, stored in private Supabase buckets. The device camera and document picker are used when requested. |
| Excel exports                                                        | Generated from authorized data. The user can save a copy on the device or choose an app through the Android share sheet.                           |
| Account deletion                                                     | In-app requests verify the current password and create an operator case. The website path requires publication and the configured public origin.   |

Verify provider handling, retention, and all SDK data flows against the production artifact before completing the declaration. [Google Play Data safety guidance](https://support.google.com/googleplay/android-developer/answer/10787469)

## Local release automation verification

On December 18, 2026, `npm run release:play -- --current` built the prepared version 2.0.1 (code 6). Bundletool verified the production identity and version, and the signed AAB passed signature and upload certificate checks. The local file is `.android-build/play-releases/construction-saathi-2.0.1-6-play-signed.aab`, SHA-256 `709a962038c891f4fd356b7bb7f99998c6e9c71fb0aa93bffe482d53873bb3d2`. Lint and TypeScript passed. An isolated fixture verified the automatic patch and code increment, retry after verification failure and protection against overwriting an existing release. Device acceptance and Play submission of code 6 are pending.

## Release record

Record the final artifact SHA-256, Git revision, backend migration version, Expo build ID, package, Android version code, upload and Play signing fingerprints, physical-device results, approved Play track, listing URLs and operator. Before rollout, confirm current [Play target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878), supported ABIs and current Play advisories. Test both an update from the public TWA and a new installation before production rollout.

On launch, verify a clean install and all six roles against the approved backend. Watch Play vitals and Supabase errors. If a rollout needs to stop, the operator halts it in Play Console and checks compatibility with the last delivered binary before advancing the backend or releasing a corrected build. The release is complete when the owner-approved production listing is live and those checks pass.

## Staff invite function deployment gate

The replacement `invite-staff` function requires `INVITE_RESEND_API_KEY`, `INVITE_FROM_EMAIL` and HTTPS `INVITE_APP_REDIRECT` ending in `/join`. Do not deploy or change hosted secrets until the owner approves. Before rollout, undeploy the unsafe hosted `provision-staff` function and review any temporary passwords it may have issued. Check compatibility for older app versions because removing the function can affect them. See [invite handoff](26-invite-access-handoff.md).

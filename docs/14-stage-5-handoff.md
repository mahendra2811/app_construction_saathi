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

## Decisions and access still needed

- **App identity.** The owner confirmed `com.pooniya.cs` as the final production package for the separate Construction Saathi listing. It matches the supplied Firebase registration. Development and staging use `com.pooniya.cs.development` and `com.pooniya.cs.preview`. Verify production package availability and the Play signing setup in Console.
- **Expo and signing.** This checkout is linked to the `@mahi0092/construction_saathi_app` Expo project and its preview environment uses the hosted Supabase project. Confirm the Android upload key for the production Play listing and keep it in the approved store. [Construction Saathi Expo project](https://expo.dev/accounts/mahi0092/projects/construction_saathi_app)
- **Backend and official URLs.** The owner approved the existing hosted Supabase project for production. EAS production has its URL and publishable key and the approved [privacy policy](https://www.pooniya.com/privacy/construction-saathi). The approved privacy page returned HTTP 200. Production preflight is waiting on the four URL settings. The owner will publish [support](../site/support.md), [terms](../site/terms.md) and [account deletion](../site/account-deletion.md) and provide their URLs and the App Links origin. Confirm the deletion process and host the association file for Android App Links. See the [Stage 4 handoff](13-stage-4-handoff.md).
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

| Data in the app | Use and collection |
| --- | --- |
| Signup name, email, and account ID | Required for account authentication and workspace access. Supabase Auth processes credentials and emailed verification codes. |
| Staff and vendor details | Used when an authorized user adds a member, guardian contact, vendor, or invitation. Contact fields vary by form. |
| Site records, pay, expenses, cash movements, and vendor transactions | Recorded when a user submits the corresponding workflow. Visible according to the active company, site, and role. |
| Evidence photos and vehicle documents | Optional uploads for the corresponding records, stored in private Supabase buckets. The device camera and document picker are used when requested. |
| Excel exports | Generated from authorized data. The user can save a copy on the device or choose an app through the Android share sheet. |
| Account deletion | In-app requests verify the current password and create an operator case. The website path requires publication and the configured public origin. |

Verify provider handling, retention, and all SDK data flows against the production artifact before completing the declaration. [Google Play Data safety guidance](https://support.google.com/googleplay/android-developer/answer/10787469)

## Release record

Record the final artifact SHA-256, Git revision, backend migration version, Expo build ID, package, Android version code, upload and Play signing fingerprints, physical-device results, approved Play track, listing URLs and operator. Before rollout, confirm current [Play target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878), supported ABIs and current Play advisories. The separate Play listing uses `com.pooniya.cs`.

On launch, verify a clean install and all six roles against the approved backend. Watch Play vitals and Supabase errors. If a rollout needs to stop, the operator halts it in Play Console and checks compatibility with the last delivered binary before advancing the backend or releasing a corrected build. The release is complete when the owner-approved production listing is live and those checks pass.

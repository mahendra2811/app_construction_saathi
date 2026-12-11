# Stage 5 release handoff

The repository has separate EAS profiles for a signed staging APK and a production AAB. Play submission uses the separate `internal-draft` profile. A draft upload does not send changes for review. Heavy testing was deferred. A Play release has not been created.

The first hosted Android preview build uses the `com.pooniya.constructionsaathi.preview` package and an EAS-managed signing key. [Hosted Android preview build](https://expo.dev/accounts/mahi0092/projects/construction_saathi_app/builds/a1f6e1cc-962d-46db-b13a-9c0f12b36397)

## Hosted backend setup

The `construction_saathi_app` project has migrations `202612110001` through `202612110014`. They were applied in order in a single transaction through the SQL Editor, with their versions recorded in `supabase_migrations.schema_migrations`. The demo account owns a synthetic company and site. Sign-in, workspace listing and the Owner dashboard passed against the hosted API.

The hosted project has all three Edge Functions from `supabase/functions`. A demo Owner received an XLSX workbook, an anonymous export was rejected, and the account deletion function rejected a request without a password. All six Auth email templates use one-time codes. Delivery of a live sign-in OTP from `app.callnest@gmail.com` through Supabase Auth SMTP was confirmed by the recipient.

Invitation email delivery needs `INVITE_RESEND_API_KEY`, `INVITE_FROM_EMAIL` and `INVITE_APP_REDIRECT` from the approved sender and website. The public deletion form needs `ACCOUNT_DELETION_PUBLIC_ORIGIN` set to its deployed HTTPS origin. Use the [code-based Auth email templates](../supabase/email-templates/README.md) when provisioning another environment. [Supabase Edge Function deployment](https://supabase.com/docs/guides/functions/deploy)

## Decisions and access still needed

- **App identity.** Confirm whether this is an update of the TechBuilder TWA package `com.pooniya.constructionsaathi` or a separate app. The Firebase package `com.pooniya.cs` is a separate candidate and needs Play Console confirmation. If updating, confirm the existing signing chain and set the EAS remote Android version code so the next uploaded version exceeds the highest code in Play Console.
- **Expo and signing.** This checkout is linked to the `@mahi0092/construction_saathi_app` Expo project and its preview environment uses the hosted Supabase project. Confirm the Android upload key for the production Play listing and keep it in the approved store. [Construction Saathi Expo project](https://expo.dev/accounts/mahi0092/projects/construction_saathi_app)
- **Backend and official URLs.** Provide the approved staging and production Supabase projects, Auth settings and HTTPS links. Apply the migrations and deploy the functions in the selected projects. Host the public deletion page and Android App Links association file. Confirm account deletion processing and publish the policy for the native app. See the [Stage 4 handoff](13-stage-4-handoff.md).
- **Play authorization.** Confirm Play listing access, the initial track and approval to upload, submit for review and publish. Google Play may require a closed test before production for eligible new personal accounts. Check the actual account status in Play Console. [Google Play testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465)

## Candidate sequence

With the approved environment variables loaded, resolve the configurations without contacting Supabase or uploading a build:

```sh
eas env:exec preview 'npm run release:check -- preview'
eas env:exec production 'npm run release:check -- production'
```

The app config provides the linked Expo owner and project ID. Set `ANDROID_PRODUCTION_PACKAGE` in production. Set the appropriate hosted Supabase URL and publishable key in each environment. Production also requires the HTTPS app-link origin, support, privacy, terms and account deletion URLs listed in [the environment example](../.env.example).

Load the EAS environment before invoking the build so the client can evaluate the dynamic Expo config. Use `eas env:exec preview 'eas build --platform android --profile preview'` for the staging APK. Use `eas env:exec production 'eas build --platform android --profile production'` once the production build is authorized. The npm bundle export checks JavaScript and assets. Native signing, manifest and ABI verification require the signed artifact.

After device acceptance and explicit upload authorization, upload the exact AAB to the approved Play track. Use `APP_VARIANT=production eas submit --platform android --profile internal-draft --path /path/to/candidate.aab` in the approved production environment for an internal draft when Expo Submit is configured. The first upload may need to happen through Play Console. Sending for review and rolling out are separate operations. [Expo Android submission](https://docs.expo.dev/submit/android/) · [Expo submission profiles](https://docs.expo.dev/eas/json/#android-specific-options)

## Release record

Record the final artifact SHA-256, Git revision, backend migration version, Expo build ID, package, Android version code, upload and Play signing fingerprints, physical-device results, approved Play track, listing URLs and operator. Before rollout, confirm current [Play target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878), supported ABIs and current Play advisories. For a TWA update, verify the upgrade path on a Play-installed build.

On launch, verify a clean install and all six roles against the approved backend. Watch Play vitals and Supabase errors. If a rollout needs to stop, the operator halts it in Play Console and checks compatibility with the last delivered binary before advancing the backend or releasing a corrected build. The release is complete when the owner-approved production listing is live and those checks pass.

# Delivery, Android build and Google Play review

## Implementation order

| Stage | Work | Exit evidence |
| --- | --- | --- |
| 1. Bootstrap | Initialize the separate private repo, pin compatible Expo/React Native tools, create Android dev application ID and local Supabase config, seed two tenant orgs with all six roles. Start feature ledger from the source inventory. | Fresh checkout can start Supabase and install an Android dev build. CI lints and typechecks app/functions and checks migrations. |
| 2. First complete slice | Public signup, email verification, password recovery, company creation, staff invites, multi-company/role/site selection and Settings switching, one secured read, one draft-enabled write, audit, English error messages and a notification. | Run two tenants against local and staging. Prove blocked cross-tenant read/write plus revoked and password-reset behavior from real device sessions. |
| 3. Daily workflows | Port role shells, sites/people/config, progress/materials/complaints, fleet/fuel, money, verification and ledgers. Build one domain end-to-end before the next. | Feature ledger links to native screen, SQL/API and test evidence. Prove transaction rollback, exact figures and parallel-operation safety. |
| 4. Core launch coverage | In-app notifications, basic Excel reports, in-record photo evidence, supported deep links, privacy/support and error/offline states. Complete device and accessibility coverage. | All launch action rows pass or carry an approved difference. Keep calculators and held add-on pages out of the release candidate. Validate clean installs across the device matrix. |
| 5. Release candidate | Pin app ID, signing, version and backend environment. Build a staged APK and signed AAB. Perform Play review prep, restore drill and security/telemetry review. | Clean and update install tested as applicable. Reviewer journeys and rollback are reproducible. Production eligibility and publishing require authorization. |

Before implementation record the repo owner/remote, chosen Expo project, app identity direction and Supabase organization for staging. Before production record the data ownership mode and operator responsible for Play, signing, support, retention and cutover. These decisions can be deferred during local fixture work.

## Test matrix and definition of done

- **App CI** — clean install, typecheck, lint, selected unit and component tests, supabase migration reset with fixture seeds, DB/RLS tests, a signed-candidate smoke run, and repeatable build instructions.
- **Domain and access** — each role in each of two organizations, mixed-role membership for a single email, valid and invalid company/role/site choices, same-tenant wrong-site or wrong-crew denial, self vs other, cross-tenant IDs, inactive membership, changing assignment, force password change, unauthorized media URLs and aggregate/report denial. Test direct Data API / RPC / Function callers as well as navigation.
- **High-impact actions** — duplicate/delayed writes, concurrent expense approval/cancel, verification/void, money balances, FIFO stock, vehicle reassignment, stale edit and server rollback. Retain SQL/fixture evidence with amounts and timestamps.
- **Android matrix** — oldest version supported by the chosen SDK, target Android version, low-memory phone, recent physical device, small/large screens, large fonts, TalkBack and English text layout. Cover killed process, expired auth, permission denial, airplane mode, weak cellular, attachment retries, rotation where supported, back stack and safe areas/edge-to-edge.
- **Artifact gate** — install release-like APK on physical hardware. Install the signed AAB via a Play test track, then verify first launch, login, all six journeys, system back, cold resume and upgrade as applicable. Record versionCode, Git SHA, backend migration IDs and environment with the evidence. Avoid shipping developer menus, test secrets or production troubleshooting controls.

## Play Console identity decision

The current TWA source declares package `com.pooniya.constructionsaathi` and versionCode 4. These are file values. Get the current Play listing, track histories, app signing and upload certificate fingerprints, highest versionCode, access rights and rollout status from Play Console.

- **Update the TWA listing** only if the same Play app ID and compatible signing chain are confirmed, with a versionCode greater than every uploaded relevant build. Use the Play test track to install over a real existing TWA build and verify session re-entry, links, shortcuts, boot, app data boundaries, reviewer access and recovery.
- **Create a separate listing** if the desired release is a separate app identity. Choose an available package ID with approval and keep dev/staging app IDs distinct. Test alongside the existing TWA. Clarify listing names and where existing users should go.
- **Build and handoff** — use an APK for local device installation and a production AAB for Play. Use separate EAS profiles for dev, staging and production, or document the corresponding local Gradle build. Confirm target API, native ABI compatibility and any Play Console warnings on the submission date. Keep signed artifacts accessible to the operator. [Expo Android submission](https://docs.expo.dev/submit/android/) · [Google Play target API requirements](https://support.google.com/googleplay/android-developer/answer/11926878)

## Play review and rejection prevention

| Review area | Required preparation |
| --- | --- |
| Reviewer access | Create stable non-production accounts within a review org using the candidate's backend. Provide English instructions in Play Console for email, password, public signup and six role journeys with seeded data. Test from a fresh install and without network/IP location assumptions. Reviewer accounts should reach every gated feature and remain valid throughout review. [Google Play sign-in requirements](https://support.google.com/googleplay/android-developer/answer/15748846) |
| Privacy and Data safety | Inventory identity/contact, user content/photos/docs, finance/work records, diagnostics, location if enabled, and third-party SDKs against what the final build actually collects or shares. Publish a reachable privacy policy. Document purpose, retained audit records, deletion/support and any processors. [Google Play User Data policy](https://support.google.com/googleplay/android-developer/answer/10144311) |
| Account deletion | Provide a visible in-app request flow and a public request page. Verify the existing web page can handle native accounts or connect it to the new support workflow. Test request receipt, identity verification, associated data handling and retained records where justified. Public signup makes in-app and external account-deletion request access part of the release gate. [Google Play account deletion requirements](https://support.google.com/googleplay/android-developer/answer/13327111) |
| Android permissions | Request access at the feature point with a clear rationale. Prefer Android's system picker or document picker for selected evidence. Add camera, microphone, location or notification manifest permissions only when a shipped function needs them. Verify permission-denied behavior and give the reviewer steps for restricted flows. [Google Play permission declaration](https://support.google.com/googleplay/android-developer/answer/9214102) |
| Listing and declarations | Create native screenshots and accurate copy, icon, feature graphic, support URL and contact details in English. Complete content rating, audience, ads, app access, Data safety and any additional Console declarations based on final behavior. Capture pre-launch reports and fix crash/ANR or broken screen findings. [Prepare for Google Play review](https://support.google.com/googleplay/android-developer/answer/9859455) |
| Testing and rollout | Start on internal testing, then closed testing when required. Eligible newer personal accounts need 12 closed testers opted in continuously for 14 days before applying for production access. Confirm account-specific requirements in Console. Use staged rollout for an update. For a first listing, use closed testing and selected launch countries. Plan crash monitoring, supported-version windows and pause/rollback ownership. [Play testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465) |

If a rejection already exists, record the Play Console notice verbatim in a private issue, including policy, affected version/track and reproducible steps. Tie the fix to a regression test and reviewer instructions before resubmission. No specific rejection notice was available in the inspected sources.

## Reviewer walkthrough to validate before submission

1. Exercise public signup and company creation in staging. For the repeatable review journey, the pre-verified Owner signs in, opens the site dashboard, reviews scoped data and generates a sample report.
2. Site Manager records progress with a selected photo and opens it in history.
3. Supervisor issues pre-seeded diesel stock to the assigned vehicle. Driver acknowledges if the fixture requires it, records a fill and opens history.
4. Worker submits a sample expense. Accountant decides the request and shows the verification outcome. Seed a separate pending verification item so the reviewer can demonstrate the second tick and a flagged entry.
5. From each role, inspect notification links, denied or out-of-scope states, English copy, help/privacy/deletion request access, and logout. Use throwaway staged data and reset the demo org between review cycles.

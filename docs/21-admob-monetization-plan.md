# AdMob monetization and placement plan

**Status:** Banner foundation implemented on 18 December 2026. Interstitial, native advanced, and app-open ads remain deferred.

**Scope:** Android release of Construction Saathi. The app uses Expo SDK 58 / React Native and native custom builds. AdMob identifiers below are public app/ad unit IDs, not account credentials.

## 1. Goals and product constraints

- Add modest ad inventory without interrupting field work, financial records, safety-critical actions, or report delivery.
- Start with banner inventory on passive, scrollable screens. Use full-screen ads only at explicit, infrequent transitions.
- Keep ad requests and rendering non-blocking: SDK errors, no-fill, offline state, or consent restrictions must leave the app fully usable.
- Use Google test ad units on development and preview builds. Serve the supplied live units only from the production build.
- Avoid promising a revenue amount. Revenue depends on fill, eligible traffic, geography, consent, engagement, advertiser demand, and policy compliance.

The project has six organization roles and contains company, worker, vehicle, expense, and site data. Ads should not read or use that business data for targeting. Keep ad behavior the same across roles unless a role is explicitly excluded for usability or policy reasons.

## 2. Supplied AdMob identifiers

| Type            | Construction Saathi unit                 | Planned use                                                                                                |
| --------------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Android app     | `ca-app-pub-6987276683420538~7854852868` | Native SDK app configuration; required for every ad format.                                                |
| Banner          | `ca-app-pub-6987276683420538/3153453850` | Inline adaptive banner inventory on Home, Insights, and Calculators.                                       |
| Interstitial    | `ca-app-pub-6987276683420538/2418956686` | A natural-break ad before entering Insights, subject to cooldown and frequency limits.                     |
| Native advanced | `ca-app-pub-6987276683420538/4985410275` | Possible later experiment in long Insights content after a separate design and policy review.              |
| App open        | `ca-app-pub-6987276683420538/9443530035` | Do not enable in the initial release; reconsider only after usage data and a separate interruption review. |

These IDs are public identifiers embedded in the app binary. Do not put them in `.env` as if they were secrets. Keep any private account access, signing keys, service credentials, or customer data out of source control. The app ID belongs in Expo native build configuration so the config plugin can place it in Android's manifest.

## 3. Placement matrix

| Screen / transition                                                                                                               | Initial ad format                        | Placement and behavior                                                                                                                                                                                                    | Decision                                                                                                          |
| --------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Owner, Site Manager, Accountant, Supervisor, Driver, Worker Home                                                                  | Inline adaptive banner                   | One clearly labeled `Ad` card after the role-specific dashboard and before the lower-priority action groups, or near the end if the home screen is short. It scrolls with the page and never replaces a task/action card. | **Phase 1 candidate.** Role-aware visibility and per-session cap; suppress if it crowds the primary daily action. |
| Insights overview and detail sections                                                                                             | Inline adaptive banner                   | One ad after a complete summary/chart section, not between a metric label and its value. On detail sections, place it after the main data panel. Do not show repeated units while switching sections.                     | **Phase 1 candidate.** Strongest contextual banner slot because users browse longer summaries.                    |
| Calculators list                                                                                                                  | Inline adaptive banner                   | Place after the calculator search/category controls and first content group, or at list end. For long lists prefer inline adaptive size in the scrolling content.                                                         | **Phase 1 candidate.** Keep the ad away from inputs, computed results, save/share actions, and history.           |
| Calculator detail/result                                                                                                          | None initially                           | Calculation output and formula are task-critical; avoid ad between input, result, and save/share actions.                                                                                                                 | Exclude in first release.                                                                                         |
| Excel Reports configuration/export                                                                                                | None                                     | No ad in the date/site/section form, during workbook generation, or between completion and save/share. Export is a user-requested task and currently has explicit progress/cancel handling.                               | Exclude banners and interstitials from the export flow.                                                           |
| After report export                                                                                                               | Interstitial only as a future experiment | If ever enabled, show only after successful file save/share flow is fully complete and only on a later natural navigation transition; never delay or obscure the Android share/save sheet.                                | Not in initial release. Need a product review and frequency experiment first.                                     |
| Khata, expense, approvals, verification, money, diesel/fuel, fleet, progress, materials, complaints, admin/forms, onboarding/auth | None initially                           | These pages contain consequential records, data entry, money, approvals, or access setup.                                                                                                                                 | Exclude in first release. Revisit only with evidence that a particular read-only page has spare space.            |
| App cold start / resume                                                                                                           | No app-open ad                           | Do not cover the splash/loading screen or show after switching back from camera/files/system UI.                                                                                                                          | Exclude in first release. App-open is especially disruptive for quick field sessions.                             |
| Full-screen Insights entry                                                                                                        | Interstitial                             | At most on a user-initiated transition into Insights, before the Insights page opens; never on each Insights subpage. Load ahead of time and proceed immediately if not ready.                                            | Phase 2 experiment only, after consent, frequency, and UX validation. Default off until explicitly approved.      |
| Native advanced in Insights                                                                                                       | Native advanced                          | Potentially one clearly labeled sponsored card after multiple real data panels in a long scroll. Native implementation must visibly disclose advertising and preserve an ad asset's required attribution/click behavior.  | Defer. Avoid simultaneous native and banner inventory on the same screen in the first rollout.                    |

### Banner sizing and layout

- Use **inline adaptive banners** for placements inside scrollable Home, Insights, and calculator content. Their height adapts to available width; reserve flexible space and do not assume a fixed 50dp height.
- Do not use a permanent bottom-anchored banner across the app. It would reduce the usable viewport on smaller devices and compete with bottom navigation and thumb-zone actions.
- Measure available content width after page padding/safe areas. Render an opaque surface, allow height changes, and hide the reserved slot cleanly when no ad is returned.
- Label the containing card `Ad` or `Advertisement` with readable text. Preserve separation from controls so accidental taps are not encouraged.
- Begin with one banner opportunity per screen visit and cap repeat requests/refreshes. Follow AdMob's configured refresh behavior; do not implement a rapid custom refresh loop.

## 4. Revenue and experience strategy

1. **Start with banners.** They offer repeatable, lower-interruption inventory and provide baseline fill/impression data. Use three high-intent browsing areas only: Home, Insights, Calculators.
2. **Add interstitials cautiously.** They can produce more revenue per impression but impose a large interruption cost. Test one user-initiated Insights entry opportunity with a session cooldown, a daily cap, and a no-delay fallback. Do not show on every visit or subpage change.
3. **Defer native ads.** Native ads need careful asset layout, visible disclosure, and user interaction compliance. They should not masquerade as company/site records, financial metrics, calculator results, or action buttons.
4. **Do not ship app-open ads initially.** Users often open the app for a quick site task; an overlay at launch/resume can damage task completion and retention. Review only after field usage and retention metrics justify it.
5. **Tune based on evidence.** Compare eligible ad requests, fill rate, impressions per active user, crashes/ANRs, task completion, screen exit rate, and repeat use. Do not optimize revenue in isolation. AdMob reporting may be reviewed alongside Play vitals and app analytics, with privacy review for any analytics integration.

## 5. Technical implementation outline

### Native SDK and environment configuration

- Select a maintained React Native Google Mobile Ads package with an Expo config plugin compatible with the project's exact Expo SDK/React Native versions. Validate compatibility before installing; ads require a rebuilt custom Android client and are unavailable in Expo Go.
- Add the Android app ID to the Expo config plugin and add the plugin to `app.config.ts`. Keep the current development, preview, and production Android application IDs intact.
- Keep ad unit IDs in typed build configuration (or public Expo build variables), mapped by `APP_VARIANT`. Use Google's official sample/test units for development and preview; map to the supplied live units only for production builds.
- Do not allow a development build accidentally to request live production inventory. Add config validation that fails closed if the production unit IDs are selected outside the production profile.
- Initialize the Mobile Ads SDK once, only after the required privacy/consent steps have completed. Keep initialization asynchronous and do not block navigation or the first useful screen.
- Add a small shared ad layer: ad eligibility/config, lifecycle management, load/error/no-fill state, banner wrapper, and interstitial preload/show controller. Keep presentation code out of business-domain services.
- Ensure only one interstitial presentation is active at once. Dispose/reload banner instances as screens unmount; do not retain stale screen instances through role/workspace switches.

### Consent, privacy, and Play declarations

- Integrate Google's User Messaging Platform (UMP) flow where applicable. Request consent information on each app launch, show required messages before requesting ads, provide a privacy-options entry point where required, and honor limited/non-personalized or no-ad outcomes.
- Confirm supported regions, age/audience declaration, child-directed treatment, and the app's actual user base. Construction/accounting tools are intended for business users, but do not infer that every user is an adult without confirming the audience settings.
- Review the privacy policy and Google Play Data safety disclosures for the SDK's collection/sharing behavior and ad ID usage. Align the manifest and Play declarations with the actual dependency version and SDK behavior.
- In Play Console mark the app as containing ads. Revisit target audience, content rating, and any advertising ID declaration/update required at submission.
- Avoid personalized ads based on workspace, financial, worker, attendance, vehicle, or site data. Do not pass customer-entered values, email, role, company, site, or report values into ad request targeting.

## 6. Common issues and mitigations

| Risk / issue                                             | Mitigation                                                                                                                                                                             |
| -------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Missing or malformed AdMob app ID can fail startup/build | Validate the app ID format and inspect the merged production manifest before a release build. Use the test app ID in test profiles as appropriate.                                     |
| Expo Go cannot load native ad module                     | Use a development build or EAS/local native build; document this in setup instructions. Rebuild after config-plugin changes.                                                           |
| Live ads accidentally clicked during development         | Only use official sample/test unit IDs in development and preview, and test devices in any permitted live-unit debugging scenario. Never click live ads to test them.                  |
| No fill / new units not yet serving                      | Treat no-fill as normal; hide the empty slot and preserve layout. Allow the supplied unit's stated activation delay; do not use repeated rapid refreshes to force fill.                |
| Consent not settled before first request                 | Gate ad requests behind UMP status and the applicable request flags. Do not initialize/request ads in a way that races a required consent message.                                     |
| Layout jumps or overlapping controls                     | Use adaptive dimensions, dynamic height callbacks, reserved layout space, safe-area-aware widths, and small-screen testing at 360dp. Keep ad and primary actions separated.            |
| Ads slow or crash low-end devices                        | Load asynchronously, keep only a small number of ad views alive, avoid competing requests, test memory/ANR behavior on low-memory Android, and make all SDK failures non-fatal.        |
| Ads interfere with file sharing or app resume            | Do not present during Android system sheets or on app resume. Use foreground state and action state to suppress full-screen presentation.                                              |
| Interstitial overuse reduces trust/retention             | Add an explicit per-session and per-day cap, a minimum time since previous display, and show only at the approved Insights transition. Proceed without waiting if the ad is not ready. |
| Native ad looks like user data or a control              | Use a dedicated card with a visible Ad/Sponsored label and SDK-compliant assets/click behavior. Do not blend into business records.                                                    |
| Play policy or Data safety mismatch                      | Review the final merged manifest, SDK data disclosures, privacy policy, consent flow, and Play Console declarations for the exact release dependency/build.                            |

## 7. Rollout stages and acceptance

### Stage A — Review and compatibility

- Confirm the user approves the proposed screen placements and the planned exclusion of app-open ads and first-release native ads.
- Verify the chosen library's latest maintained release supports this Expo/React Native toolchain and Android build setup.
- Review UMP/consent, intended age/audience, privacy policy, Play ads declaration, and Data safety changes.
- Check ad unit activation and account/app status in AdMob.

### Stage B — Banner foundation (test inventory only)

- Add the SDK, Expo config plugin, build-variant unit mapping, consent gate, and shared banner wrapper.
- Implement banner slots on Home, Insights, and Calculators only, using test IDs in all non-production builds.
- Confirm no ad appears on auth/onboarding, money entry/review, field write flows, report export, or app-open/resume.

### Stage C — Interstitial experiment (disabled until approved)

- Add a preloaded interstitial controller with session/day caps and a minimum cooldown.
- Enable only on explicit navigation into Insights, and only after the ad is ready and consent permits a request.
- If load fails, user has recently seen one, the app is offline, or navigation is otherwise delayed, open Insights immediately.
- Keep this feature-flagged off until the user reviews the concrete behavior and the staging walkthrough.

### Stage D — Staging verification and release readiness

- Build/install a development or preview custom client on physical Android devices; verify test ads, no-fill, offline, consent-required, consent-denied, and app lifecycle behavior.
- Walk through all six roles and confirm ads never cover primary actions, forms, navigation, system share/save sheets, or bottom controls.
- Check 360dp layout, larger text, screen reader labels, screen re-entry, role/workspace switching, memory use, crashes/ANRs, and ad load failures.
- Verify test and production artifacts resolve to the intended unit IDs and application ID; inspect the final merged manifest.
- Complete Play Console ad/Data safety/privacy declarations based on the exact release SDK.

### Stage E — Production measurement and tuning

- Release banner-only first. Observe fill and user impact before enabling interstitial inventory.
- Review AdMob requests/impressions/revenue alongside Play vitals and meaningful product outcomes (successful task flows, exports, return use).
- Change one placement or frequency variable at a time. Remove any slot that causes noticeable task friction or poor performance.

## 8. Open decisions for plan review

1. Approve the initial banner slots: Home, Insights, and Calculators, with no ads on records, forms, approvals, or report export.
2. Keep interstitials disabled in the first banner release, then decide whether to trial one on entry to Insights.
3. Exclude app-open ads and native advanced ads initially; reconsider them only after banner data and a design/policy review.
4. Confirm the audience/age configuration and privacy-policy owner before enabling production requests.
5. Decide whether banner visibility should be uniform across roles or whether any roles (for example, workers/drivers performing quick daily tasks) should have ads suppressed.

## 9. Implementation handoff (18 December 2026)

Implemented in this repository:

- Added `react-native-google-mobile-ads` 17.6.1 and its Expo config plugin with the supplied Android app ID.
- Added a root consent/SDK provider and a privacy-options entry in Settings when UMP says one is required.
- Added inline adaptive banner slots to role Home, Insights, and the Calculators list. They render only on native Android custom builds, after consent permits ad requests, and disappear on load failure/no-fill.
- Development and preview package IDs select Google's official test banner unit. Only the exact production package selects the supplied live banner unit. The app ID is a public native identifier; no AdMob credential was placed in `.env`.
- Banner requests explicitly request non-personalized ads. Interstitial, native advanced, and app-open unit IDs are not used by the app.

Local checks completed: `npm run lint`, `npm run typecheck`, and `npm run build:check` passed. Public Expo config resolved for development, preview, and production; package identities and native plugin app ID were inspected.

Still unverified: a new native Android custom build and install, live device rendering/consent behavior, no-fill/offline behavior on device, all-role visual placement, AdMob account/unit serving state, privacy-policy and Play Console/Data safety declarations, and low-memory/performance effects. An Android device walkthrough is required before treating ads as release-ready. The SDK is native and cannot run in Expo Go. Do not publish until the remaining privacy/policy review is complete.

## 10. References

## 9. References

- [Google Mobile Ads SDK Android quick start](https://developers.google.com/admob/android/quick-start) — app ID, SDK setup, initialization and test setup.
- [Google banner implementation guide](https://developers.google.com/admob/android/banner) — adaptive banners and test-ad guidance; inline adaptive banners suit scrollable content.
- [Google interstitial implementation guide](https://developers.google.com/admob/android/interstitial) — full-screen ad load and presentation behavior.
- [Google native advanced guide](https://developers.google.com/admob/android/native) — native asset implementation requirements.
- [Google app open guide](https://developers.google.com/admob/android/app-open-ads) — app-open lifecycle and ad behavior.
- [Google UMP consent guide](https://developers.google.com/admob/android/privacy) — consent information and privacy messages.
- [Google AdMob policies](https://support.google.com/admob/answer/6128543) — invalid traffic, placement, and policy requirements.
- [React Native Google Mobile Ads Expo setup](https://docs.page/invertase/react-native-google-mobile-ads) — candidate React Native package and config plugin; compatibility must be verified before adoption.

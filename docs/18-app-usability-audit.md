# Construction Saathi Android usability checklist and audit

13 December 2026

## 1. What the app should do

Use this checklist across Owner, Site Manager, Accountant, Supervisor, Driver and Worker. Apply each pattern where it helps the user complete a real task.

### Loading, refresh and recovery

| ID | Practice | Expected experience |
| --- | --- | --- |
| L01 | Cold start and session restore | Show the native splash during boot, then restore the session and workspace. Give a clear recovery action if startup stalls or fails. |
| L02 | First screen load | Show a short, labeled loader or a skeleton shaped like the incoming lists and cards. Keep the header and navigation available where practical. |
| L03 | Top loader for screen refresh and fetch | Place one slim linear indicator below the active screen header during user-triggered refresh or a visibly slow fetch for that screen. Keep existing data visible and usable. Delay the indicator enough to avoid flashes on fast requests and clear it on success, failure or cancellation. |
| L04 | Pull to refresh and visible refresh | Support the gesture on frequently revisited scroll screens and offer an accessible refresh action. When the native pull indicator is visible, it can serve as the progress indicator for that gesture. |
| L05 | Section-level loading | Use local placeholders when one widget, tab or record section fetches independently. Reserve full-screen blocking for transitions that genuinely need it. |
| L06 | Action-level loading | Put a spinner and verb such as “Saving…” on the action in progress. Disable repeat taps on that action and leave unrelated actions available where safe. |
| L07 | Loading, empty and filtered-empty states | Distinguish first load, genuine empty data, no filter matches, offline and failed reads. Give context-specific CTAs such as “Add progress”, “Clear filters” or “Retry” when appropriate. |
| L08 | Useful failure recovery | Keep existing results and form inputs. Provide a local Retry for temporary failures, a clear access message for revoked permission, and guidance after a timeout or session expiry. |
| L09 | Connection and freshness | Show when the app is offline, when displayed data may be stale and when critical lists were last updated. Refresh appropriately on reconnect or foreground and give users control when automatic refresh would be disruptive. |
| L10 | Request lifecycle | Scope cache and in-flight work to the active account, company, role, site and filters. Deduplicate reads, cancel obsolete work where supported, and keep late responses from replacing current data. |
| L11 | Safe writes and fast feedback | Confirm writes after acknowledgment. Use optimistic updates only where rollback is safe. Handle duplicate taps, retries after a timeout and edits made by another user. |
| L12 | Consistent feedback | Put blocking errors beside the problem. Use unobtrusive success feedback and persistent messages for matters needing action. Announce important state changes to TalkBack. |

For a file, show an indeterminate bar while preparing it and a percentage only when the transferred size is known. Apply the same distinction to uploads. [Android progress indicators](https://developer.android.com/develop/ui/compose/components/progress)

### Files, evidence and reports

| ID | Practice | Expected experience |
| --- | --- | --- |
| F01 | Clear export setup | State the format, date range, site and report sections. Show which selections are required and preserve them on retry. |
| F02 | Export stages and completion | Distinguish preparing, downloading, saving and completed. Show a top indicator for a visible transfer when appropriate and keep the action status near the export controls. |
| F03 | Download destination and next actions | Let users save to Downloads or choose a destination. Confirm filename and destination and provide Open and Share after saving where supported. |
| F04 | Transfer recovery | Handle cancellation, expired access, low storage and connectivity loss. Retry safely and offer resumable or background transfers if large files justify them. |
| F05 | Attachments and evidence | Show accepted types, file and size limits, previews, removal or replacement, and upload feedback. Use appropriate device pickers and support direct capture when justified. |
| F06 | Evidence viewing | Preview supported photos or documents and offer an appropriate Android viewer or Share action. Handle unavailable files and expired access in context. |
| F07 | File privacy and cleanup | Keep source files scoped to authorized records, clean up temporary copies and make clear when exporting creates a separate copy on the device. |
| F08 | Report trust | Use readable filenames, exact amounts, clear units and date ranges. Verify exported totals against screen and backend records. |

Android’s system picker lets users choose where a copy goes. [Android document and file guidance](https://developer.android.com/training/data-storage/shared/documents-files)

### Navigation, content and day-to-day use

| ID | Practice | Expected experience |
| --- | --- | --- |
| U01 | Role-aware home and navigation | Put the active role’s frequent tasks, pending queues and useful summaries within easy reach. Show which workspace and site users are acting in. |
| U02 | Back and interruption handling | Android Back, tabs, links and modal dismissal behave predictably. Preserve useful scroll and filter context and protect unsaved changes. |
| U03 | Search, filters and sort | Use task-specific search, clear filters and offer date, site, state and sorting controls where histories grow. Preserve user selections where useful. |
| U04 | Scalable lists | Use paging or a bounded, virtualized list for large datasets. Show next-page loading, retry and an end state while preserving scroll position. |
| U05 | Record clarity and next actions | Show readable statuses, who acted, when, relevant totals and available next steps. Use confirmation for irreversible actions and undo for reversible actions where safe. |
| U06 | Notification inbox | Provide unread and actionable views, meaningful labels, and links to authorized records. Explain when a record is gone or requires another workspace. |
| U07 | Account and onboarding | Support clear sign-in, signup, verification and recovery, resend feedback and useful role-aware onboarding. Handle wrong or expired links gracefully. |
| U08 | Help and account control | Make support, privacy, terms, version and account deletion reachable. Give confirmations and explain what happens next. |
| U09 | Preferences and adaptation | Respect system appearance and motion preferences where supported. Add user preferences only when they solve real repeat-use needs. |

### Forms and field conditions

| ID | Practice | Expected experience |
| --- | --- | --- |
| D01 | Helpful form defaults | Use clear labels, required markers, units, sensible dates, scoped options, numeric keyboards and relevant defaults. |
| D02 | Validation and correction | Validate in context, keep entered data on failure, explain the fix beside the field, and direct focus to the first invalid field on submission. Repeat critical validation on the server. |
| D03 | Draft saving and recovery | Make draft state explicit. Preserve eligible work across navigation, interruptions and restart. Distinguish unsaved edits, saved drafts and submitted records. |
| D04 | Weak-network operation | Keep already loaded data useful in the open app, explain which operations need a connection and give a clear retry path. Treat persistent offline data and queued submissions as separate product decisions. |
| D05 | Conflict and duplicate safety | Surface editable-record conflicts in understandable terms and show when state has changed, such as an already-decided request. Keep money and fuel stock operations atomic. |
| D06 | Business date, currency and units | Keep India business dates, rupees and paise, quantities, litres and metre readings consistent through forms, screens and exports. |
| D07 | Device conditions | Handle the keyboard, slow mobile data, app backgrounding, process death, permission denial, low memory and limited storage in common site workflows. |

If durable offline access is approved later, define cached data, expiry, conflict handling and account isolation before adding it. [Android offline-first architecture](https://developer.android.com/topic/architecture/data-layer/offline-first)

### Accessibility, privacy and reliability

| ID | Practice | Expected experience |
| --- | --- | --- |
| A01 | TalkBack semantics | Give icon actions names, inputs labels, actionable elements roles and states, and errors and progress meaningful announcements. Check focus order in lists, forms and overlays. |
| A02 | Touch and contrast | Aim for at least 48 dp targets, adequate spacing and contrast, and text or symbols alongside status colors. Test outdoors and with accessibility settings enabled. |
| A03 | Large text and adaptive layout | Support enlarged fonts, small phones, system bars, keyboard display and larger or split-screen windows without clipped controls. |
| A04 | Motion and accessible transitions | Respect reduced motion, keep progress readable without animation and return focus correctly after navigation or dismissals. |
| R01 | Scoped and secure data | Keep sessions in secure storage and enforce role, company and site access on server reads, writes and file retrieval. Clear sensitive screen state on sign-out or workspace changes. |
| R02 | Predictable performance | Measure cold/warm start, time to usable content, long-list responsiveness, memory and transfer sizes on a representative low-end phone. Limit unnecessary fetches and heavy media. |
| R03 | Release and operational readiness | Run automated checks, device walkthroughs and permission/weak-network cases. Monitor crashes, ANRs and service failures. Verify backup and restore, signed builds and release support. |
| R04 | Scope-controlled enhancements | Evaluate persistent offline sync, push, additional languages, full analytics, calculators and richer capture against real workflows and current release scope. |

Use the Android quality guidelines as a device test baseline and Android vitals for release monitoring. [Core app quality](https://developer.android.com/develop/adaptive-apps/quality-guidelines/core-app-quality) · [Android vitals](https://developer.android.com/google/play/vitals)

## 2. Baseline before the usability changes

This is the original source audit of the working tree based on commit `cfb70fb`, including existing local edits. **Implemented** means the main path is wired in source. **Partial** means coverage is limited or a related behavior exists. **Missing** means no matching Android path was found. **Held** means a documented scope decision is needed. **Device evidence** from earlier builds is cited separately. No new device walkthrough or hosted mutation was run for this audit.

### Loading, refresh and recovery

| ID | Status | Evidence and gap |
| --- | --- | --- |
| L01 | Partial | The root waits for fonts and the foundation shows a spinner while restoring Auth or the workspace. No custom splash plugin or explicit long-wait recovery was found. [Root layout](../app/_layout.tsx#L21) · [Session restore](../src/features/foundation/FoundationScreen.tsx#L443) |
| L02 | Partial | Shared circular loading is used for workspace startup, notification reads, profile and some other screens. Screen-shaped skeletons were not found. Reports site choices have error copy but no pending hint. [Loading primitive](../src/ui/primitives.tsx#L446) · [Report site choices](../src/features/reports/Reports.tsx#L100) |
| L03 | Missing | No shared linear indicator or active-screen fetch integration was found. Company Admin disables its Refresh button while fetching, but the shared header has no fetch status. [Admin refresh](../src/features/company-admin/CompanyAdmin.tsx#L940) · [Shared screen](../src/ui/primitives.tsx#L59) |
| L04 | Partial | Dedicated Refresh buttons exist in Notifications, fleet, Khata and selected histories. The shared scroll container has no `RefreshControl`, and Home has no refresh action. [Notifications](../src/features/notifications/Activity.tsx#L68) · [Shared scroll container](../src/ui/primitives.tsx#L219) · [Home](../src/features/home/WorkspaceHome.tsx#L91) |
| L05 | Partial | Notification detail, vehicle trips and other parts already have local pending states. Style and coverage vary. [Notification detail](../src/features/notifications/Activity.tsx#L39) · [Vehicle trips](../src/features/fleet/Fleet.tsx#L146) |
| L06 | Partial | Shared `useAction` locks duplicate taps, screens commonly disable controls, and some labels change during saves. The shared button has no built-in busy indicator or accessibility busy state. [Action hook](../src/ui/useAction.ts#L3) · [Button](../src/ui/primitives.tsx#L349) |
| L07 | Partial | Shared empty states and several workflow-specific empty messages exist. Pending, offline, error and empty states are composed independently. Site contacts can show an error and “No emergency contacts added” together when a first request fails. [Empty-state primitives](../src/ui/techBuilderViews.tsx) · [Site contacts](../src/features/company-admin/SiteContactsSettings.tsx#L106) |
| L08 | Partial | Profile offers Retry and Home offers Check access again. Home takes the error branch before checking whether cached data is present, so a failed background refetch can replace the usable workspace screen. Separate transient failures from access loss before changing that branch. [Profile](../src/features/foundation/Profile.tsx#L29) · [Workspace errors](../src/features/foundation/FoundationScreen.tsx#L947) |
| L09 | Partial | The root wires app foreground and network state into TanStack Query. The shared banner checks `isConnected`, whereas query connectivity additionally checks `isInternetReachable`. No freshness timestamps were found. [Query integration](../app/_layout.tsx#L7) · [Offline banner](../src/ui/primitives.tsx#L246) · [TanStack Query React Native guidance](https://tanstack.com/query/latest/docs/framework/react/react-native) |
| L10 | Partial | Home and Notifications use account and grant keys, many queries forward cancellation signals, and sign-out clears the query cache. Reports uses a separate direct POST with no cancellation signal. Cache isolation and cancellation under rapid switching still need end-to-end checks. [Home query](../src/features/foundation/FoundationScreen.tsx#L277) · [RPC adapter](../src/infra/supabase.ts#L123) · [Reports](../src/features/reports/Reports.tsx#L40) |
| L11 | Implemented | Shared action locking, server-acknowledged saves, replay-safe material record IDs and transaction locks for key money and fleet operations are wired. Verify lost-response retries on the highest-value paths. [Action hook](../src/ui/useAction.ts#L3) · [Material save](../supabase/migrations/202612110002_company_and_field.sql#L431) · [Money decision](../supabase/migrations/202612110006_money.sql#L190) |
| L12 | Partial | Inline success and error messages are in use. Shared error text is announced politely. Success and busy state announcements are not shared. [Action hook](../src/ui/useAction.ts#L3) · [Feedback primitive](../src/ui/primitives.tsx#L434) |

### Files, evidence and reports

| ID | Status | Evidence and gap |
| --- | --- | --- |
| F01 | Implemented | Excel export has site, range and section controls, a 93-day range limit and role-specific sections. Loading or failed site choices still warrant clearer guidance before export. [Report controls](../src/features/reports/Reports.tsx#L22) |
| F02 | Partial | Direct Downloads changes its label to “Preparing workbook…”. Folder and Share actions disable during the work with their original labels. The whole response is buffered, with no staged indicator or transfer percentage. [Export request and controls](../src/features/reports/Reports.tsx#L40) |
| F03 | Partial | The app offers Android Downloads, a folder picker and a separate share flow. The save confirmation omits the filename and has no Open or Share action for the just-saved copy. The prior signed preview passed Downloads saving on an API 36 emulator. [Reports](../src/features/reports/Reports.tsx#L70) · [Android save module](../modules/construction-downloads/android/src/main/java/expo/modules/constructiondownloads/ConstructionDownloadsModule.kt#L16) · [Prior device evidence](15-form-validation-audit.md#verification-and-remaining-differences) |
| F04 | Partial | Folder picker dismissal exits the action, failed copies are cleaned up and generic export errors are shown. The network transfer has no cancel action, explicit timeout or resume. Size is checked after reading the whole response into memory. [Export lifecycle](../src/features/reports/Reports.tsx#L43) |
| F05 | Partial | Vehicle documents support PDF, JPEG and PNG attachment selection and replacement with validation. This was tested on the earlier signed preview. A native source search found no field photo capture or upload entry point for progress, damage, complaints, money or fuel. Upload progress is also missing in Vehicle Vault. [Vehicle attachment](../src/features/fleet/VehicleVault.tsx#L72) · [Draft cutover](17-supabase-only-cutover.md#changes-in-this-cutover) · [Prior device evidence](15-form-validation-audit.md#verification-and-remaining-differences) |
| F06 | Partial | Existing evidence can be viewed using short-lived signed URLs, and Vehicle Vault opens attachments externally. Image views have no visible image-load progress or inline image-load retry. [Proof viewer](../src/ui/ViewProof.tsx) · [Vehicle attachment viewer](../src/features/fleet/VehicleVault.tsx#L104) |
| F07 | Partial | Workspace-scoped storage and temporary workbook cleanup are wired. The app gives the Downloads location after saving. Add a short explanation where useful that a saved/shared copy exists outside app access controls, and check temporary files after failure or process interruption. [Storage adapter](../src/infra/supabase.ts) · [Export cleanup](../src/features/reports/Reports.tsx#L64) |
| F08 | Partial | Workbooks have dated filenames and scoped server sections. Current report controls and RPC sections have no Attendance export option, which the master plan calls for. End-to-end reconciliation is still listed in staging verification. [Report sections](../src/features/reports/Reports.tsx#L16) · [Report RPC](../supabase/migrations/202612110012_launch_reports.sql#L1) · [Master plan](00-MASTER-PLAN.md#1-product-and-release-scope) · [Staging handoff](13-stage-4-handoff.md) |

### Navigation, content and everyday workflows

| ID | Status | Evidence and gap |
| --- | --- | --- |
| U01 | Implemented | Six role-specific Home views have scoped actions and metrics. Home displays company, role and site where assigned. [Role Home](../src/features/home/WorkspaceHome.tsx#L37) |
| U02 | Partial | Shared Back handling, drawer dismissal and explicit form back paths exist. General dirty-form protection and consistent scroll and filter restoration were not found. [Screen navigation](../src/ui/primitives.tsx#L82) · [Field forms](../src/features/field/FieldWork.tsx) |
| U03 | Partial | Searchable pickers and date filters exist, including Khata history. Search, sort and remembered filters are screen-specific. Add them where actual list volume justifies them. [Workflow fields](../src/ui/workflowFields.tsx#L10) · [Khata](../src/features/money/Money.tsx#L112) |
| U04 | Partial | Field and money histories use query pagination and Load more. The shared screen renders a scroll view and the audited lists use mapped rows rather than a virtualized list. [Field history](../src/features/field/FieldWork.tsx#L593) · [Money history](../src/features/money/Money.tsx#L329) · [Scroll container](../src/ui/primitives.tsx#L219) |
| U05 | Partial | Record rows show states and actions, and Vehicle Vault confirms removal. Coverage varies by workflow. Verify that each sensitive action displays its subject and result clearly. [Record components](../src/ui/techBuilderViews.tsx) · [Vehicle Vault removal](../src/features/fleet/VehicleVault.tsx#L121) |
| U06 | Partial | Notifications show unread status, open authorized details and support workspace-aware links. The Android inbox has no Unread or Needs action filters or mark-all action. [Inbox](../src/features/notifications/Activity.tsx#L68) · [Foundation navigation](../src/features/foundation/FoundationScreen.tsx) |
| U07 | Implemented | Signup, login, email code entry and resend, password reset, invitation handling and onboarding are wired. The onboarding draft claim needs correction under D04. [Authentication and invitation flow](../src/features/foundation/FoundationScreen.tsx) · [Onboarding](../src/features/home/Onboarding.tsx#L7) |
| U08 | Partial | Site contacts, configured policy links and an authenticated deletion request are present. Help does not surface the app version. Verify the hosted URLs and completion of the deletion workflow on the signed candidate. [Support](../src/features/support/Support.tsx#L22) · [Staging handoff](13-stage-4-handoff.md) |
| U09 | Missing | No appearance preference or theme adaptation was found. The app config fixes light appearance and portrait orientation. Evaluate broader adaptation against actual field use and accessibility checks. [App config](../app.config.ts#L67) |

### Forms and field conditions

| ID | Status | Evidence and gap |
| --- | --- | --- |
| D01 | Implemented | Shared fields and date controls, scoped site/vehicle choices, currency and quantity labels, and workflow defaults are present. Use the existing form audit for individual field coverage. [Workflow fields](../src/ui/workflowFields.tsx) · [Form audit](15-form-validation-audit.md) |
| D02 | Partial | Inline validation and server checks exist. A shared scroll/focus-first-invalid pattern was not found. [Field primitive](../src/ui/primitives.tsx#L387) · [Form audit](15-form-validation-audit.md) |
| D03 | Partial | Progress, damage and complaint support explicit Supabase draft save and restore. Automatic save and generalized protection for unsaved edits across all workflows were not found. Verify the legacy draft conversion on a compatible upgrade. [Draft save](../src/features/field/FieldWork.tsx#L371) · [Draft cutover](17-supabase-only-cutover.md) |
| D04 | Partial | An offline banner and in-memory query cache exist. Onboarding says “Keep a draft when you’re offline,” but saving and retrieving a current draft require a Supabase request. Correct the copy and verify cached screen behavior on slow and disconnected networks. Durable offline data and queued writes are held. [Onboarding](../src/features/home/Onboarding.tsx#L12) · [Draft adapter](../src/infra/drafts.ts#L95) · [Draft cutover](17-supabase-only-cutover.md) |
| D05 | Partial | Fleet and money SQL lock affected records and enforce transitions. A consistent client state explaining a record changed elsewhere and offering reload/review was not found. [Fleet SQL](../supabase/migrations/202612110005_fleet.sql#L255) · [Money SQL](../supabase/migrations/202612110006_money.sql#L190) |
| D06 | Implemented | Shared business-date helpers use Asia/Kolkata and money handling uses exact paise. Full display-to-export reconciliation remains part of device acceptance. [Date helpers](../src/ui/workflowFields.tsx#L35) · [Paise helpers](../src/features/money/paise.ts) |
| D07 | Partial | The shared shell accommodates the keyboard and safe areas. Native attachment and save paths have prior emulator coverage. Weak network, low storage, permission denial and interruption need signed-candidate acceptance. [Screen shell](../src/ui/primitives.tsx) · [Release test matrix](05-delivery-and-play.md#test-matrix-and-definition-of-done) |

### Accessibility, privacy and reliability

| ID | Status | Evidence and gap |
| --- | --- | --- |
| A01 | Partial | Shared buttons/fields, tabs, headings, drawer and error copy have useful semantics. Add shared progress and success announcements and verify focus order with TalkBack. [Screen and primitives](../src/ui/primitives.tsx) |
| A02 | Partial | Many common controls already exceed 48 dp and record rows use text status. No full touch-target, contrast or bright-light verification was found. [Shared styles](../src/ui/primitives.tsx#L455) · [Android accessibility baseline](https://developer.android.com/develop/adaptive-apps/quality-guidelines/core-app-quality) |
| A03 | Partial | Home adjusts its columns using width and font scale, and onboarding adapts image size to the window. Full large-text and small-screen acceptance is outstanding. [Home layout](../src/features/home/WorkspaceHome.tsx#L37) · [Onboarding layout](../src/features/home/Onboarding.tsx#L18) |
| A04 | Partial | Drawer accessibility hides background descendants. Shared reduced-motion handling and focus restoration were not found. [Drawer semantics](../src/ui/primitives.tsx#L219) · [Onboarding animation](../src/features/home/Onboarding.tsx#L25) |
| R01 | Implemented | SecureStore session adapter, scoped query keys, server workspace checks, private file access and sign-out cache clearing are wired. The release matrix still calls for revocation and cross-tenant acceptance. [Session adapter](../src/infra/supabase.ts) · [Sign-out](../src/features/foundation/FoundationScreen.tsx#L372) · [Release test matrix](05-delivery-and-play.md#test-matrix-and-definition-of-done) |
| R02 | Partial | Query caching and pagination reduce repeated reads. Baselines for startup, long-list speed and export memory on a low-end physical device were not found. [Query defaults](../app/_layout.tsx#L7) · [Release test matrix](05-delivery-and-play.md#test-matrix-and-definition-of-done) |
| R03 | Partial | CI, backend checks, Android smoke tooling and previous candidate evidence exist. Current signed-device coverage, restore and operational monitoring remain release work. No crash-reporting integration was found in the app. [CI](../.github/workflows/ci.yml) · [Stage 5 handoff](14-stage-5-handoff.md) |
| R04 | Partial | Persistent offline writes, push, Hindi, report email and audio/video capture remain deferred. Calculators and Insights were added by the owner's later scope expansion; the standalone photo gallery remains held. See [expanded feature parity](20-expanded-feature-parity.md) and the [master plan](00-MASTER-PLAN.md#scope-updated-by-the-owner). |

## 3. Suggested implementation order

1. **Fix misleading or ambiguous states.** Correct offline draft onboarding. Use consistent reachability for the banner and query state. Keep authorized cached content visible after a temporary refresh failure. Combine pending, empty, error and retry into reusable screen states. Cover Home and Notifications first.
2. **Add shared progress and refresh.** Add an opt-in thin bar below the active header and pass only that screen’s relevant work into it. Start with Home, Notifications, Khata and active field/fleet histories. Use native pull-to-refresh on eligible lists. Add a reusable busy button for writes. Verify fast, slow, failed and cancelled requests and rapid workspace switching. Include TalkBack with those checks.
3. **Make Excel downloads understandable.** Show “Preparing workbook…” for every destination, then show the actual transfer or save stage when observable. Preserve selections on failure, name the saved file and offer Open/Share from the saved copy where supported. Check folder cancel, offline, low storage, slow responses and duplicate taps. Reconcile outputs and verify the Attendance scope gap.
4. **Close daily-work gaps.** Add dirty-form protection, clearer saved-draft status, field evidence capture/upload where required by launch scope, accessible validation focus, and inbox filters. Prioritize high-frequency screens based on the role journeys.
5. **Finish device acceptance.** Run the six role journeys on a current signed build with synthetic staging data. Include TalkBack, large fonts, Android Back, a low-memory phone, network loss and recovery, app backgrounding, account/workspace switching and file permission/storage failures. Record the build and result for each affected workflow.

## 4. Implementation handoff

| Checklist | Delivered in this pass | Remaining work |
| --- | --- | --- |
| L01–L12 | Startup recovery, delayed screen-level progress, labeled first-load states, native pull-to-refresh, a visible Refresh or Retry action, freshness timestamps, shared reachability, and accessible action feedback. Home keeps authorized cached data on a transport failure. A server access error still opens the access recovery screen. | Verify all six role journeys, background interruption and rapid workspace switching on a signed staging candidate. |
| F01–F08 | Excel has separate preparation, transfer and save states, bounded streaming, cancellation and a timeout. Save confirmation names the file and destination and offers Open on Android where supported and Share from the cached copy. Progress, damage and complaint forms support camera and gallery photos. Expense, cash, and fuel records expose photo uploads when the current role and record allow it. Fleet documents show upload feedback, and photo views show loading and retry guidance. | Confirm hosted report reconciliation, folder permissions, low storage and attachment upload end to end. Attendance needs a defined Android data source and export contract. The [record proof migration](../supabase/migrations/20261213180100_evidence_permissions.sql) is required on the target before staging the new upload controls. Confirm camera permission, denied permission, gallery selection and all scoped writes on the signed build. |
| U01–U09 | FlashList virtualizes field record and Khata entry histories. Field history offers Clear filters, Load more and end feedback. Notifications gain Unread, Needs action and Mark all as read. Help shows the app version. | Apply the new [inbox migration](../supabase/migrations/20261213180000_notification_inbox.sql) to the approved target before accepting its new filters and mark-all action. Additional list sorting, query history restoration and appearance options remain open. |
| D01–D07 | Dirty-form confirmation protects common field, Khata, fleet, profile and site-settings edits. Common Khata and fleet forms focus the first mounted invalid text input. Offline onboarding now explains that draft saving requires a connection. | Extend dirty-state and validation coverage to every remaining form. Verify interrupted saves, timeouts and loss of permission against real staged fixtures. |
| A01–A04 | Progress and busy controls expose accessibility state and the shared loader and onboarding honor reduced motion. | Perform TalkBack, enlarged-font, contrast and adaptive layout acceptance. |
| R01–R04 | The first-release English and Supabase policies still apply. Local checks and synthetic device verification can run independently of the hosted project. | Complete staged backup and restore, signed-device acceptance, and operational monitoring. Durable offline sync, push, Hindi and the other held features remain scope decisions. |

The Android walkthrough uses an isolated application ID and synthetic data. It does not upgrade the installed development or preview builds or write to the hosted Supabase project.

### Verification on 13 December 2026

- Passed TypeScript, ESLint, the Android bundle export, and `git diff --check`.
- Built and installed an isolated ARM64 Android test APK. Verified the delayed top bar, button and gesture refresh with existing rows kept visible, scrolling through a 240-row virtualized list, and the Android Back confirmation for an edited form.
- Verified report cancellation and native Downloads saving using a slow synthetic response. The saved workbook was retrieved from Android, its ZIP integrity passed, and it contained the expected synthetic worksheet. The existing folder picker also returned a cancellation result.
- Verified the Android camera permission dialog, denied-permission feedback, capture through the system camera, and JPEG preparation. The test APK requested camera permission and excluded audio recording permission.
- Exercised both new SQL migrations against synthetic PostgreSQL fixtures inside a rolled-back transaction. Checked actionable notification states, idempotent Mark all as read, grant isolation, and proof eligibility. The full Supabase integration suite and signed staging journeys remain pending.

# TechBuilder UI parity on Android

Reference checkout revision `2fdf54c`. Android uses TechBuilder's mobile palette, Inter weights, Phosphor glyphs, category tints, compact header, floating bottom navigation, rounded cards, history rows, status badges, and date chips. The shared design now extends to the public Welcome screen, the first-run walkthrough, and all six role Home screens.

| TechBuilder source                                                                                               | Android page                                                                                                                                                                                                                            |
| ---------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `web/src/app/onboarding` and `web/src/lib/onboarding-slides.ts`                                                  | Four first-run slides with the reference photography, swipe and step controls, and an installation-level completion flag. Copy describes Android draft behavior.                                                                        |
| `web/src/features/home/screens` and `web/src/features/home/components/action-sections.tsx`                       | Owner and Site Manager dashboards, Accountant review queues, Supervisor progress, Driver vehicle and readings, and Worker profile and expense requests. The shared product bar, role identity band and bottom tabs are visible on Home. |
| `web/src/app/login/login-form.tsx`                                                                               | Branded sign-in, account creation, password reset, email-code entry, and workspace selection. The native forms use the project's Supabase email identity.                                                                               |
| `web/src/components/layout/{chrome-bar,page-bands,primary-nav}.tsx`                                              | Authenticated product bar, unread indicator, role navigation, title and breadcrumb bands, and full-screen form back navigation.                                                                                                         |
| `web/src/features/khata/screens`                                                                                 | Khata hub, ledger, direct expense and request forms, approval and review, vendors, salary, and bill history.                                                                                                                            |
| `web/src/features/progress/screens`, `web/src/features/materials/screens`, `web/src/features/complaints/screens` | Progress hub, material types, movement entry and history, damage and complaint forms, history, and record details.                                                                                                                      |
| `web/src/features/fleet/screens`, `web/src/features/fuel/screens`                                                | Fleet and vehicle details, fuel hub, issue and fill records, trip history, private documents, and reminders.                                                                                                                            |
| `web/src/features/people/screens`, `web/src/features/sites/screens`, `web/src/features/settings/screens`         | Company Admin and separate Sites, People, Crews, and Staff Access views, plus expense rules and workspace Settings.                                                                                                                     |
| `web/src/features/profile/screens/profile`                                                                       | Own profile, linked contact information, one-time guardian entry, and up to 30 recent receipts scoped to the selected workspace.                                                                                                        |
| `web/src/features/reports/screens/reports`, `web/src/features/notifications/screens/notifications`               | Report period and section cards, Android download and share, inbox and notification detail.                                                                                                                                             |
| `web/src/features/site/screens/legal` and Help                                                                   | Native help links and the existing account-deletion form. Hosted policy pages use their configured URLs.                                                                                                                                |

The Android system picker, sharing, secure storage, and email OTP define the platform-specific interactions. The owner's later scope expansion adds Calculators and Insights; see the [expanded feature pass](20-expanded-feature-parity.md). The remaining exclusions are photo-only capture/gallery, report email delivery, public marketing, Platform Admin and other web-only pages called out in the master plan. The visual changes are native implementations of the reference layouts. Pixel-level comparisons across every role, viewport, and data state are still pending.

## Verification

Lint, TypeScript, and the Android JavaScript and asset export passed. Hosted migration `202612110023` provides the profile queries. Rollback fixtures tested personal receipt scope, void exclusion, repeated guardian submission, and rejection of cross-user and second guardian edits. The staged Owner and Worker test accounts verified the hosted profile API, including denial of anonymous access.

The local ARM64 development APK installed on an Android API 36 emulator. The walkthrough covered sign-in, Home routing, Khata, expense entry, vendors, Fleet, vehicle details and vault, diesel history, Materials, progress history, damage, complaints, People, Reports, Notifications, Help, and Profile. The walkthrough caught a Hermes error when a rupee amount reached `Intl.NumberFormat` as a `BigInt`. Formatting now groups the whole-rupee digits directly and preserves paise. Android verified the corrected Ledger screen.

Local artifact `.android-build/construction-saathi-techbuilder-ui-development.apk` uses `com.pooniya.cs.development`. SHA-256 `dbc089981dc5606bd027458854bc3db460cf9f53f6a7d08f93fb0bf51c6c406d`.

## Home and end-to-end UI update

Hosted migration `202612110024` extends the existing scoped Home response. Local fixtures checked all six roles, site boundaries, the company cutoff, personal profile and vehicle visibility, and role-specific queue metrics. The staged API also verified all six demo roles. Home actions use the normal expense, verification, fuel, fleet and progress screens. Primary save and submit controls on the main edit forms stay visible below their scrolling content.

The first-run walkthrough uses the TechBuilder artwork prepared for Android screens. Field drafts are stored in Supabase; see the [Supabase-only cutover](17-supabase-only-cutover.md) for legacy draft migration status. Authentication continues to use Supabase email and OTP. The official support, terms, account-deletion and App Links settings remain under the separate Play release handoff.

The Android forms no longer offer photo selection or camera capture. Company and expense settings no longer expose photo enable/visibility toggles, and the camera/image-picker dependencies and camera permission plugin were removed. Previously attached evidence remains viewable in record details and notifications.

## Form inventory reconciliation

The page and form reference is [the TechBuilder form inventory](techbuilder-form-inventory.md), which currently enumerates 231 role-specific page rows and 80 unique form IDs. The native app intentionally groups some web routes into role-aware Android screens; this is a navigation difference, so parity is measured by available actions, fields, validation, permissions, and saved data rather than matching web URLs.

During the current source reconciliation, the following form behavior was aligned:

- Expense entry uses the inventory's payment, vendor, date, remark, and submit labels; the direct-expense `Other` branch requires a remark when remarks are enabled. The database still performs amount, category, date, vendor, role, and scope validation.
- Material entry requires a description for the `Other` material and checks the available site balance before consume/dispatch. Quantity input and the `save_material_movement` RPC now accept positive values with at most two decimal places, matching the inventory's 0.01 step.
- The End of day form now restores the current vehicle day's existing optional values, shows the saved start readings as read-only context, validates that end readings do not go backwards, and stores optional hours worked through a scoped fleet RPC update.
- Company Admin labels its owner expense page `Expense defaults` and its Site Manager settings entry `Settings`.
- Site Managers can manage up to 20 site emergency contacts. Contact kind, label, and phone are validated in the form and revalidated in the scoped Supabase RPC; the contacts are stored per site.
- Site Managers can configure Shown/Hidden and Required/Optional for the remaining non-photo fields in Expense, Expense request, Fuel, Vehicle damage, Material entry, and Vehicle switch. The form configuration is persisted per site, matching TechBuilder's current behavior: its entry forms do not yet consume `formsConfig`. Android omits the photo and voice fields from this settings UI as requested.
- Fleet reminders now have the TechBuilder horizon filter: Everything, Late only, Next 7 days, Next 30 days, and Next 90 days.
- Photo selection and capture remain omitted by explicit product direction; historical attachments can still be viewed.

This is a functional parity pass, not a claim that every web route/form is now implemented. The current native Settings screen consolidates web settings routes. Public enquiry and Platform Admin workflows remain web-only. The standalone Gallery remains held by explicit photo-only scope. Browser-by-browser Android visual comparison across every role, viewport, and data state remains pending. Calculators and Insights are covered in the later expanded pass.

Migrations `202612130006` through `202612130009` have been applied to the linked Construction Saathi Supabase project as the company username, money rollup/approval, vendor ledger, and category rollup changes were implemented. The later inbox and evidence-permission migrations (`20261213180000` and `20261213180100`) remain pending and were not deployed as part of the Khata work. Local Postgres/Docker migration replay remains unverified.

The completed UI candidate was built locally for `com.pooniya.cs.development` and installed on Android API 36. Emulator walkthroughs covered the public Welcome screen, first-run onboarding (including Next and Back navigation), all six authenticated role Home screens, Owner's Add expense and Record progress shortcuts, and the fixed expense form submit area. The Owner, Site Manager, Supervisor, Accountant, Driver, and Worker sessions all opened their role-specific dashboard using the hosted QA workspace. Lint, TypeScript, `git diff --check`, and the Android release build passed. The release-like build completed with Android's `lintVitalRelease` task.

- Local development APK: `.android-build/construction-saathi-complete-ui-development.apk`
- SHA-256: `07910c92624bcad21becb15bff6d1187dcb3d66a39c0329f8b08bd2c18f93b22`
- Emulator captures: `.android-build/complete-ui-welcome.png`, `.android-build/complete-ui-onboarding.png`, and `.android-build/complete-ui-{owner,site_manager,supervisor,accountant,driver,worker}-home.png`

This is the Android development candidate, not a Play-signed production build. Physical-device acceptance and pixel comparisons across all pages, viewport sizes, and data states are still pending.

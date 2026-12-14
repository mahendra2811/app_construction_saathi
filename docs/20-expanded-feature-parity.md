# Expanded Android feature parity

This pass follows the owner's later request to implement every audited, non-photo feature from TechBuilder. It supersedes the earlier master-plan hold on Calculators and Insights. TechBuilder remains read-only; all Android code and Supabase changes are in this repository.

## Calculators

- Added the TechBuilder calculator registry and pure calculation engine to `src/features/calculators/`. The native screen exposes all **96 registered calculators**, role-filtered categories, search, recent tools, favorites, per-user unit preferences, regional bigha/tipper assumptions, calculation history, formulas, results and Android sharing.
- Calculator preferences and history are device-local scratchpad data in `calculator-preferences.db`, partitioned by Supabase user ID. They are not business records and are not uploaded to Supabase. The business database remains Supabase-only.
- Inputs use numeric keyboards, unit selectors and min/max checks where the registry defines bounds. Conditional fields and outputs follow the same registry functions as the web version. Repeatable input rows allow up to 100 entries.
- Navigation is available from the workspace menu and Home. The screen adapts to Android navigation rather than recreating web URLs.

## Insights

- Added an Owner/Site Manager Insights route with site selection, Today/Yesterday/7-day/30-day/custom date ranges (maximum 367 days), overview, daily breakdown, money, people, vehicles, vendors, materials, progress and custom graph sections.
- Added `public.insights_summary(p_grant,p_site,p_from,p_to)`. It checks the live workspace role and site scope and returns aggregate values rather than downloading raw report records. Migrations `202612130010_insights_summary.sql` and `202612130011_insights_vendor_lifetime.sql` are applied to the linked Supabase project; the vendor summary now follows TechBuilder's lifetime ledger behavior.
- People balances use the scoped `money_rollup` RPC; salary totals use `salary_bill`. Vendor detail uses `money_vendor_ledger` and shows lifetime totals with monthly activity. Owner Insights selects the first active site by default.
- Date presets use a locale-independent `YYYY-MM-DD` formatter. Custom ranges are limited to 367 days. The calculator result engine and registry are source-matched with TechBuilder; representative checks are recorded below.
- This feature remains a subset of TechBuilder analytics: per-vehicle drilldowns, outstanding-money summary, saved/named multi-series custom graphs, people directory/person detail, and some report-specific analytics routes are not implemented.

## Explicit exclusions and remaining acceptance

- Standalone Gallery, proof-photo picker and camera actions remain excluded following the owner's photo-only exclusion and earlier request to remove those controls. Do not reintroduce them in a parity sweep.
- Attendance/leave entry remains excluded because the audited web client did not provide a dedicated workflow or a verified Android write contract.
- No claim of pixel-identical web UI is intended: native controls, back behavior, sharing and lists use Android patterns while preserving the reference workflow and data concepts.
- **Calculator parity, source:** verified all 96 Android calculator IDs against TechBuilder. Four representative calculation outputs matched the TechBuilder engine: concrete volume (0.84950539776 m³ wet volume), steel weight (106.4826226275573 kg), floor tiles (57 tiles), and land conversion (1 bigha input). This checks calculation parity, not every calculator or every conditional branch.
- **Insights data, hosted QA:** `insights_summary` was compared with independent scoped RPC results for the QA owner/site on 2026-12-13. Progress and damage counts both matched at 0; vendor list and ledger matched (no vendor rows); expenses matched the money snapshot at ₹21.50, with no fuel, material or vehicle-day activity. The test workspace is sparse, so this is not coverage of non-zero totals across all categories.
- **Android acceptance, partial:** a Pixel_10 API 37 emulator installed and launched the development app, authenticated to the hosted QA workspace, selected the QA company, and opened Owner Home. After the JS reload, the Home screen currently displayed on the emulator omitted the Insights and Calculators actions present in source; therefore screen-level calculator and Insights acceptance could not be completed. Do not mark their device walkthrough passed until the current source bundle visibly exposes and opens both routes, then verify Insights date/site loading and a representative calculator result.
- **Checks:** the Android native build and install succeeded before the latest JavaScript-only changes. Lint, TypeScript and `git diff --check` were rerun for this handoff; see the latest stage record for their exact result. Accessibility, large fonts, low-end device performance and pixel-level comparison across roles/pages remain unverified.

## Sources

- TechBuilder calculator registry and pure engine: `../../../../techBuilder/web/src/features/calculators/`
- TechBuilder Insights: `../../../../techBuilder/web/src/features/insights/`
- Android calculators: [Calculators.tsx](../src/features/calculators/Calculators.tsx), [registry](../src/features/calculators/registry/index.ts)
- Android Insights: [Insights.tsx](../src/features/insights/Insights.tsx)
- Supabase aggregation: [202612130010_insights_summary.sql](../supabase/migrations/202612130010_insights_summary.sql)

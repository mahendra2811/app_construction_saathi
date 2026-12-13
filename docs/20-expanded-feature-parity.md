# Expanded Android feature parity

This pass follows the owner's later request to implement every audited, non-photo feature from TechBuilder. It supersedes the earlier master-plan hold on Calculators and Insights. TechBuilder remains read-only; all Android code and Supabase changes are in this repository.

## Calculators

- Added the TechBuilder calculator registry and pure calculation engine to `src/features/calculators/`. The native screen exposes all **96 registered calculators**, role-filtered categories, search, recent tools, favorites, per-user unit preferences, regional bigha/tipper assumptions, calculation history, formulas, results and Android sharing.
- Calculator preferences and history are device-local scratchpad data in `calculator-preferences.db`, partitioned by Supabase user ID. They are not business records and are not uploaded to Supabase. The business database remains Supabase-only.
- Inputs use numeric keyboards, unit selectors and min/max checks where the registry defines bounds. Conditional fields and outputs follow the same registry functions as the web version. Repeatable input rows have a 20-row safety limit in the native screen; verify whether this is sufficient for typical BOQ and appliance lists before release.
- Navigation is available from the workspace menu and Home. The screen adapts to Android navigation rather than recreating web URLs.

## Insights

- Added an Owner/Site Manager Insights route with site selection, Today/Yesterday/7-day/30-day/custom date ranges (maximum 367 days), overview, daily breakdown, money, people, vehicles, vendors, materials, progress and custom graph sections.
- Added `public.insights_summary(p_grant,p_site,p_from,p_to)`. It checks the live workspace role and site scope and returns aggregate values rather than downloading raw report records. The migration `202612130010_insights_summary.sql` is applied to the linked Supabase project, and the authenticated execute grant and deployed function were verified from the Supabase catalog.
- People balances use the existing scoped `money_rollup` RPC. Khata's Insights link and the workspace navigation open the native Insights screen.
- This feature is an operational summary. It does not implement every separate analytics route available in TechBuilder, and vendor balance cards are cumulative through the selected end date rather than limited to the selected start date.

## Explicit exclusions and remaining acceptance

- Standalone Gallery, proof-photo picker and camera actions remain excluded following the owner's photo-only exclusion and earlier request to remove those controls. Do not reintroduce them in a parity sweep.
- Attendance/leave entry remains excluded because the audited web client did not provide a dedicated workflow or a verified Android write contract.
- No claim of pixel-identical web UI is intended: native controls, back behavior, sharing and lists use Android patterns while preserving the reference workflow and data concepts.
- TypeScript and ESLint passed for the new calculator and Insights code plus their navigation integration. The deployed RPC was verified. Device walkthroughs, calculator formula-by-formula parity tests, representative live Insights values, accessibility, large fonts, and performance on a low-end Android device remain unverified. These belong to the later basic/staging acceptance pass; no heavy tests were run here.

## Sources

- TechBuilder calculator registry and pure engine: `../../../../techBuilder/web/src/features/calculators/`
- TechBuilder Insights: `../../../../techBuilder/web/src/features/insights/`
- Android calculators: [Calculators.tsx](../src/features/calculators/Calculators.tsx), [registry](../src/features/calculators/registry/index.ts)
- Android Insights: [Insights.tsx](../src/features/insights/Insights.tsx)
- Supabase aggregation: [202612130010_insights_summary.sql](../supabase/migrations/202612130010_insights_summary.sql)

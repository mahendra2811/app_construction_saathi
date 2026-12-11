# Stage 2 handoff

Company administration covers reachable site setup and edits, people, crews, linking a login, staff roles and pending invitations. The field screens cover progress, material movements and balances, damage, complaints, scoped in-app notices and private photos. The app can save a field draft in encrypted SQLite and restore it after a restart.

The local integration suite passed company and site scope, last-Owner protection, progress replay, private photo authorization, complaint visibility and resolution, damage resolution, material stock and dispatch. A development APK installed on the API 36 emulator. The Android walkthrough verified progress draft recovery after process restart and a successful save.

The material implementation checks available stock before consumption or dispatch. TechBuilder's low-level material write accepts a movement without the same write-time stock check. Keep this difference visible when comparing migrated history and configurable material workflows. The field forms ship the standard inputs and the site and bill photo slots. Full parity for customized legacy templates and imported historical records needs separate validation.

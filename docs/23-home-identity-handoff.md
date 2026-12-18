# Home identity and navigation UI handoff

**Date:** 18 December 2026
**Scope:** Implemented current requirements in `prompt4.md` sections 1–2.

## Changes

- `src/ui/primitives.tsx`: added `hideHeading` so the Home root can suppress the redundant “Home” title/back row without changing child-page headings. Updated the floating tab bar so its selected segment fills the bar without an inset padding strip. First/last tabs get matching outer corner rounding; middle tabs remain flush; a single-tab layout rounds all corners.
- `src/features/home/WorkspaceHome.tsx`: Home uses `hideHeading`. The hero now shows “Hello, {name}” and the active role in one row, with the company display name below in smaller text. The role label is accessible and the greeting can truncate safely on narrow widths.

## Verification

- `npm run typecheck` — passed.
- `npm run build:check` — passed; Android JavaScript bundle exported.
- `npm run android` — Android debug build succeeded and installed on the Pixel 10 emulator. The first screenshot showed a blank white app surface while Metro was not serving the URL opened by the dev client. A second Metro server selected port 8082 because port 8081 was already occupied; the app was not successfully reloaded against that server. Therefore visual layout, role navigation, and touch behavior remain unverified on-device.
- `npm run lint` — could not run because ESLint config references `@typescript-eslint/no-wrapper-object-types`, which is missing from the installed `@typescript-eslint` plugin. This is a tooling/config mismatch, not a reported source lint finding.
- `git diff --check` — passed.

## Remaining verification

Reconnect the dev client to the project Metro server and walk Home at 360dp and a larger width. Confirm the role pill and long names do not collide, the Home header row is absent only on Home, and the first/middle/last selected bottom tabs meet the intended outer corners while all navigation remains accessible.

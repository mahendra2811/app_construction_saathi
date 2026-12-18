# Fleet and navigation drawer implementation handoff

## Scope

Implemented the Fleet design work in `prompt4.md` section 3 and corrected the hamburger drawer so its existing destinations remain available alongside Sign out.

## Drawer diagnosis and fix

The drawer panel and its scrolling child had conflicting flex sizing: the panel was assigned `flex: 1` inside a horizontal row while also using a percentage width, and the ScrollView also expanded. This made the drawer layout unreliable and could leave the menu appearing to contain only its fixed Sign out footer. Reopening the drawer could also preserve a previous scroll offset, making the top links appear missing.

The panel now keeps its 76% width (capped at 300dp) without competing flex growth; the ScrollView fills the panel and scrolls its existing links; Sign out remains in the footer. Opening the drawer resets the scroll position to the first item. No destinations or sign-out behavior were removed.

## Fleet changes

- Added a compact horizontal site filter using the existing authorized-site data.
- Grouped actions into Vehicle management, Daily operations and History while retaining role checks and existing routes.
- Added Assign/Change driver to vehicle details, with the selected vehicle context carried into the existing assignment form.
- Displayed the vehicle and current driver in the assignment form and explained when no eligible driver exists for that vehicle's site.
- Rendered assignment history and trip history as readable records with separated details and formatted dates.
- Grouped pending vehicle switches and made recent meter readings show the date and meter unit.
- Kept existing RPCs and trip-history query behavior intact.

## Verification

- `npm run typecheck` — passed.
- `git diff --check` — passed.
- `npm run android` — Android debug build installed/launched on the Pixel_10 emulator.
- `npm run lint` — could not run because the installed ESLint TypeScript plugin does not define `@typescript-eslint/no-wrapper-object-types`, which is referenced by the project ESLint configuration.
- The captured emulator screen was the development client's download screen, so the final drawer reopen state and all Fleet role variants still need a visual walkthrough.

# Construction Saathi Android

The standalone Construction Saathi Android project is linked to TechBuilder as its product and implementation reference.

- **Write here:** `/Users/pooniya0092/Documents/p_project/a_App/10. Construction_saathi/`. Put app code, Supabase migrations and functions, tests, assets, documentation, generated files and Git changes in this project.
- **Read from here:** `/Users/pooniya0092/Documents/p_project/techBuilder/`. You may read and inspect the live web app and its source, contracts, backend, schema, tests, assets and Git history. You may reuse relevant logic or copy selected source, approved assets and synthetic fixtures into this Android project.
- Treat the TechBuilder checkout as read-only when working on Construction Saathi. Run any commands that generate files or change state from this project's directory, using this project's local or staging services. Keep credentials, private customer data, database dumps and signing keys in their approved stores.
- If a chat for this Android app starts in the TechBuilder checkout, use the Android project path above as the working directory for edits and commands that write files.
- Start with [the Android master plan](docs/00-MASTER-PLAN.md), [the implementation handoff](docs/README.md) and [the live and source audit](docs/06-live-and-code-audit.md). TechBuilder's current source and observed product behavior are the reference for feature parity.

Build Construction Saathi in English only for the first release. Revisit Hindi at the end of the build or later if requested. Implement the core first-release workflows in the master plan, including [public signup and company administration](docs/07-signup-and-company-admin.md). Calculators and the listed add-on pages are held pending a later scope decision.

These instructions guide chats that can access the workspace. The host's folder permissions still apply.

Use [GaadiPulse](docs/08-android-build-decisions.md#use-gaadipulse-as-the-android-implementation-reference) as the read-only Android implementation reference. Use the [parity ledger](docs/09-parity-ledger.md) to trace launch behavior and record deliberate differences.

Work through the authorized stages in order. Run the relevant local checks and Android walkthrough before moving forward. Record the exact result and what remains unverified in the stage handoff. Use the optional project agents for bounded parity research, Supabase review and Android QA when the user requests delegation. CI runs the repeatable checks.

## Android package identity

The owner approved `com.pooniya.constructionsaathi` as the final production Android application ID for Construction Saathi. Publish native updates to the existing TechBuilder TWA Play listing under this identity. Use it for any future production Firebase registration. Derive the development and preview IDs as `com.pooniya.constructionsaathi.development` and `com.pooniya.constructionsaathi.preview`.

## Authentication email

Send real Construction Saathi OTP emails through Supabase Auth using the project’s configured custom SMTP sender, `app.callnest@gmail.com`. Use the connected Gmail account or Gmail API for a project email only when the user explicitly asks to send through it.

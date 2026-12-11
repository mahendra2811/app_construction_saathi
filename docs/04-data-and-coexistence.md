# Data ownership, migration and coexistence

## Inputs to bring into the standalone repo

| TechBuilder source | Use in the rebuild |
| --- | --- |
| `shared/src/{enums,dto,domain,config,permissions,username,errors}.ts` | Review and port the pure business contracts with provenance and relevant tests. `shared/src/api.ts` inventories the current REST behavior for tracing. |
| `shared/src/db/schema.ts`, `shared/src/db/rls.sql`, `backend/drizzle/`, `backend/sql/` | Compare schema, foreign keys, historical values and guards. Extract behavior into fresh Supabase migrations and policies. Confirm the deployed migration inventory with an authorized export. |
| `backend/src/`, `backend/test/` | Read DTO/guards/service paths, scope and audit rules, and expected scenario results. Rewrite backend responsibilities in Supabase. Run parity comparisons in isolated environments. |
| `web/src/app/`, `web/src/features/`, `web/src/lib/` | Trace routes to forms, nested tabs, role actions, English UI copy, flags, data calls and test vectors. Port platform-neutral calculator and formatting logic. Rebuild browser components with native controls. |
| `web/src/app/globals.css`, `web/src/lib/i18n/`, `web/src/components/layout/` | Use deployed design conventions, strings and actions from the checked-in UI. The [live and source audit](06-live-and-code-audit.md) records scope evidence. |
| `twa/twa-manifest.json`, `twa/app/build.gradle`, `docs/pwa/` | Reference Android package history, permission assumptions and store inputs. Obtain actual signing and listing state through Play Console. |
| Approved artwork and assets | Transfer branded icons, screenshots and copy with ownership verified. Capture new Android screenshots for store review. |

Bring only reviewed files or extracted fixtures. Keep the original repository's environment files, passwords, auth tokens, real org seeds, SQL dumps and private signing files out of Git. Synthetic test orgs should have distinct site/crew memberships and contain a complete path for each workflow.

## Decide which data serves which clients

| Mode | Runtime ownership | Evidence before expanding |
| --- | --- | --- |
| Fresh Android pilot (default) | Web stays on legacy backend. Mobile has its own synthetic/staging orgs or fresh pilot orgs in Supabase. | No shared customer org writes. Show the available dataset in the pilot runbook. Demonstrate backup/restore and all role smoke cases. |
| Real org import with Android-only writes | Legacy web becomes read-only for the migrated org, or is explicitly retired for that org. Supabase becomes the writer for listed domains after cutover. | Reconciliation and a signed-off migration window, communications and rollback rehearsal. |
| Same real org on both clients | Both clients must write through a common Supabase system of record and the same domain controls. Port web adapters or provide a compatibility backend before shared go-live. | Android/web cross-write tests, transactional parity, pre/post counts and correct visibility on both. |

The plan defaults to separate pilot data and no production cutover. Choose a system of record by organization and domain before enabling shared writes. Joining access or credentials across web and Android requires its own identity rollout.

## Migration groups and verification

| Group | Mapping and proof |
| --- | --- |
| Org, sites, users, people, crews, assignments | Preserve org and business row IDs where valid. Build an explicit legacy user → Supabase Auth ID mapping. Preserve people without accounts. Verify disabled users, multi-site roles and cross-tenant references. |
| Master data and configuration | Port roles, org settings, business date cutoffs, lookup data, vehicle types/units, vendors/materials and assignment history. Run configuration parse and enum validation per org. |
| Money and workflows | Port request history with statuses and actor IDs, expenses, transfers, vendor payments, salary/wages/advances and verification flags. Reconcile integer-paise balances by org/site/person/vendor and compare reporting dates and counts. |
| Fleet, fuel, material and site records | Preserve IDs/units, work dates, meter continuity, fuel FIFO consumption links, issues and material movement associations. Compare balances and timelines per unit and scope. |
| Media | Inventory stored objects by provider and old key. Copy to private Storage with a mapping table, checksum/sample inspection and metadata links. Verify MIME, missing objects, access and cleanup. |
| Notifications, audits and historical data | Retain audit actors with mappings or historical attribution. Preserve needed notification IDs/read state; recreate any link translation. Confirm retention and treatment of historical attendance/leave with the data owner. |

## Rehearsal and cutover

1. Inventory the real source and version with a data owner. Get an approved read-only snapshot and approved window. Verify storage providers and retention. Back up database and objects, and prove restore in a disposable environment.
2. Use synthetic fixtures for development. For a migration rehearsal, use authorized sanitized data in an isolated environment. Produce a manifest with source timestamps, row and object counts, checksums and table mappings. Record orphaned rows, invalid enums, duplicates and rejects.
3. Dry-run idempotent import in dependency order. Verify tenant joins, foreign keys, dates, balances and attribution. Quarantine failures with explicit owners. Keep auth import separate. Invite existing users through operator-verified email addresses and reconcile each Auth ID to the correct legacy membership after proof of identity. Public signup cannot claim imported memberships by company name or legacy mobile number. Never transfer legacy refresh tokens or web cookies.
4. Rehearse a shadow read comparison in both environments. Review six-role scenarios from login to report and test scope denial. Confirm backups, restore time and the support procedure as part of the release evidence.
5. When an authorized cutover is chosen, stop legacy writes for the affected scope, apply the final delta, re-reconcile, and enable the agreed writing client(s). Record the source checkpoint and Supabase activation time.
6. If rollback is needed after new writes, close or freeze affected writes and capture the new-write delta. Reconcile, then restore/route only after agreeing how those writes are retained or replayed. Practice rollback before real data is enabled.

# Photo upload release flag

Photo upload is disabled by default. The effective app permission is the `photo_uploads` release flag **and** the company's `photos_enabled` setting. `photo_upload_policy(grant)` is read for the active grant; controls stay hidden until it returns enabled. The database and private Storage policies check the flag and scoped grant again on write.

## Where files live

A compressed JPEG is written to the private Supabase `field-evidence` bucket under the company-scoped path reserved by the database. The database keeps the record-to-path reference. The app does not upload the original gallery photo; it processes one image at a time, strips metadata by re-encoding, and limits output to 2 MB and 1920 px on the longest edge. The source remains in the user's gallery. Prepared files are temporary cache files and are removed after upload or when removed/cancelled/unmounted. Signed viewing URLs are short-lived (30 seconds); existing photos remain viewable when new uploads are switched off.

## Operator switch

Only enable this in a non-production project until the production checks below are complete. To turn it on:

```sql
update app_private.release_flags
set enabled = true, updated_at = now()
where key = 'photo_uploads';
```

Turn it off by setting `enabled = false` with the same predicate. Company Owners also need `photos_enabled = true` for their company. The release switch takes precedence over that preference.

Storage currently checks the declared MIME type and size through the existing policy, not the actual image content. Add server-side content inspection before enabling uploads in production. Confirm actual policy size enforcement and review the generated Android merged manifest and Play Data safety declaration before release.

## Implemented coverage and remaining verification

Field progress (site and bill) and damage/complaint (evidence) forms have conditional photo controls and upload after the record save. Record detail proof upload is available for expense/request/transfer/purchase/issue/fill when the server permits it. The Fleet and Money creation forms do not yet attach proof automatically at creation time; use the post-save record detail action. No production flag has been enabled.

Current UI coverage: progress, damage and complaint creation forms show gated attachment controls. Money and Fleet record details expose gated Add/replace proof actions after the record is saved; creation forms do not yet attach a photo inline. This is a known product-flow difference from the requested creation-form placement.

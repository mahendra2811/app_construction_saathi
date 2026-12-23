# Staff logins with a temporary password

## Flow

1. Company admin → Staff access → **Add staff**: name, email, phone, role, site. Accountants can have all sites.
2. `create-staff-login` saves the staff record and invitation, creates the login and returns a password such as `Cs-K7MP-Q9XT-48` once. The app offers **Share message** and **Copy message**.
3. The person logs in. **Create new password** opens and cannot be skipped.
4. `complete-temporary-password-change` saves the new password, ends all other sessions and applies the invitation. The company opens with no further step.

## Rules

- An Owner can never set a password for an account that already existed. They get an "already has an account" result and the person accepts the invitation in the app.
- Company data stays closed in SQL (`verified_email`) until the password is changed. Hiding screens is not the control.
- A temporary password lasts 7 days and cannot be kept as the new password. A company can issue 100 a day.
- The Owner can issue a new one only while the person's email is unconfirmed and they belong to no other company.
- An unconfirmed login works only in the company that made it. To join or create another, the person enters an email code and sets a new password (Forgot password, or Confirm email in the app). This stops an Owner keeping a login that later joins another company.
- Issuing and changing are recorded in `app_private.audit` as `person.temporary_password_issued` and `person.temporary_password_changed`.

Known limit: until the person changes the password, whoever has the message can log in and choose the password. The Owner's **New temporary password** fixes a wrong hand-over.

## Checks

Run on a temporary PostgreSQL 17 database with every migration and stand-in Supabase schemas (recipe in docs/25, Appendix A): 26 SQL checks, plus both Edge Function files run in Node against that database with a stand-in Auth service. Not run: hosted Supabase, the managed local stack, Deno, or an Android device.

## Deploy, in this order

1. Back up, then apply the pending migrations, ending with `20261223120000_staff_temporary_logins.sql`.
2. Deploy `create-staff-login` and `complete-temporary-password-change`. `supabase/config.toml` sets `verify_jwt = false` for both because each checks the caller itself.
3. Delete the hosted `provision-staff` function if it exists.
4. Keep **Confirm email** on in hosted Auth. Its SMTP sender is used for Forgot password and Confirm email codes.
5. Release the app.

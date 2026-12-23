# Codex implementation prompt: invites, workspace access, photos, skills and unsaved changes

Give this whole file to Codex with the message: **"Read docs/25-codex-implementation-prompt.md and implement it from Phase 0 to Phase 7."**

---

## 1. Your job

You are working in the Construction Saathi Android app (Expo, React Native, TypeScript, Supabase):

`/Users/pooniya0092/Documents/p_project/a_App/10. Construction_saathi/`

Implement every phase below, in order. Do not stop at a plan. Finish a phase and run its checks before you start the next.

Read first: `AGENTS.md`, `docs/00-MASTER-PLAN.md`, `docs/README.md`, `docs/06-live-and-code-audit.md`, `docs/07-signup-and-company-admin.md`, `docs/08-android-build-decisions.md`, `docs/09-parity-ledger.md`, `docs/22-prompt-implementation-handoff.md`.

### Rules

1. **Write only in this project.** TechBuilder (`/Users/pooniya0092/Documents/p_project/techBuilder/`) and GaadiPulse (`/Users/pooniya0092/Documents/p_project/a_App/9. GaadiPulse/`) are read-only.
2. **Keep the existing uncommitted work.** The working tree already has staged changes to `FoundationScreen.tsx`, `InviteHelp.tsx`, `Money.tsx`, `Fleet.tsx`, `workflowFields.tsx`, three migrations and more. Do not reset, stash or overwrite them.
3. **Add new migrations.** Do not edit an existing migration, because it may already be applied to the hosted database.
4. **Ask the owner before** any commit, push, hosted migration, function deployment, secret change, real email or Play upload. Prepare the commands and list them in the handoff.
5. **The server decides access.** Hiding a button is not security. Every read and write checks the grant in SQL.
6. **One active company, role and site per action.** Never combine permissions from two grants.
7. **English only.** The `construction-saathi-ui` skill is Hindi-first and says "one column always". For this work, `AGENTS.md` and this file win: use English, and use two columns for the skill chips. Keep the skill's 56dp touch targets, 16sp body text, strong contrast and low-end device rules.
8. **Report honestly.** Say "not verified" for anything you did not run. Never claim that an email arrived or a device flow worked unless you saw it.
9. Check current library documentation before you use an Expo, React Native or Supabase API.

---

## 2. What is broken now

An audit on 23 December 2026 replayed all 47 migrations on a temporary PostgreSQL 17 database and called the real functions. "Tested" means observed there. "Code" means found by reading the source. The hosted database, real email and an Android device were **not** checked.

| #   | Problem                                                                                                                                                                                                                                                                                                                                                                          | Evidence | Where                                                     |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | --------------------------------------------------------- |
| A   | **Every staff invite fails, for all five roles.** `save_staff_and_invite.person_id` refers to a declared variable. PL/pgSQL lets the function name qualify parameters only, so Postgres raises `42P01 missing FROM-clause entry for table "save_staff_and_invite"`. The transaction rolls back: no staff record, no invite, no email, and nothing in the invited person's inbox. | Tested   | `20261218180000_…sql`, and again in `20261218190200_…sql` |
| B   | **Account takeover.** `provision-staff` resets the password of any existing account whose email an Owner types. Anyone can sign up and become an Owner. Bug A currently hides this, so **fixing A alone would open it**.                                                                                                                                                         | Code     | `supabase/functions/provision-staff/index.ts`             |
| C   | **Temporary passwords also break email proof for new accounts.** The function sets `email_confirm: true` and gives the Owner the password. The Owner can sign in, change it, and then accept other companies' invites sent to that email.                                                                                                                                        | Code     | Same file, and `verified_email()`                         |
| D   | A person whose role was removed cannot rejoin. The new invite hits `on conflict do nothing`, the grant stays inactive, and acceptance fails.                                                                                                                                                                                                                                     | Tested   | `accept_invite`, `accept_company_invite`                  |
| E   | Inviting the same person for a second role creates a duplicate staff record. Acceptance then fails with "already linked to another staff record".                                                                                                                                                                                                                                | Tested   | `save_staff_and_invite`                                   |
| F   | Accepting twice from the inbox gives an error. The emailed-link path handles a repeat correctly.                                                                                                                                                                                                                                                                                 | Tested   | `accept_company_invite`                                   |
| G   | Re-inviting an existing person clears their guardian details, remark and reference.                                                                                                                                                                                                                                                                                              | Code     | `save_member_form` called with a partial payload          |
| H   | A failed email still appears under "Invitations sent", and the failure message looks the same as success.                                                                                                                                                                                                                                                                        | Code     | `FoundationScreen.tsx` invite mode                        |
| I   | Hosted email needs `INVITE_RESEND_API_KEY`, `INVITE_FROM_EMAIL` and `INVITE_APP_REDIRECT`. Supabase Auth SMTP sends login codes only. It does not send staff invites.                                                                                                                                                                                                            | Docs     | `docs/14-stage-5-handoff.md`                              |
| J   | Tests call `create_invite` directly, so they never reach bug A. The delivery test expects the old payload and old subject.                                                                                                                                                                                                                                                       | Code     | `scripts/test-foundation.mjs`                             |
| K   | Opening an activity or join link while editing a form drops the edits with no warning.                                                                                                                                                                                                                                                                                           | Code     | `handleLink` in `FoundationScreen.tsx`                    |
| L   | Company Admin forms, Invite staff and Add first site never warn about unsaved changes.                                                                                                                                                                                                                                                                                           | Code     | See Phase 4                                               |
| M   | Photo upload is blocked permanently. There is no flag to enable it, and the picker and compression code was deleted.                                                                                                                                                                                                                                                             | Code     | `20261218130000_disable_photo_uploads.sql`                |
| N   | `guard_record_evidence_policy` never fires. It reads `request.jwt.claim.role`, but the claims arrive in `request.jwt.claims`.                                                                                                                                                                                                                                                    | Tested   | `20261218120000_…sql`                                     |
| O   | `npm run lint` crashes on the rule `no-wrapper-object-types`. `src/ui/primitives.tsx` fails Prettier.                                                                                                                                                                                                                                                                            | Tested   | Tooling                                                   |

### The invite flow we want

```mermaid
flowchart TD
  A[Owner fills invite form] --> B[invite-staff function]
  B --> C[save_staff_and_invite: staff record + invite in one transaction]
  C -->|error| X[Show the reason. Keep the form filled]
  C --> D{Email accepted by provider?}
  D -->|yes| E[Status: Email sent]
  D -->|no| F[Status: Email not sent. Offer Try again and Share]
  E --> G[Person signs in with the invited email]
  F --> G
  G --> H{Email verified and matches?}
  H -->|no| Y[No access. Explain which email to use]
  H -->|yes| I[Invite shown. Person taps Accept]
  I --> J[consume_invite: membership + exact grant + audit]
  J --> K[Reload workspaces]
  K --> L[Open the one workspace, or show chooser]
```

---

## Phase 0. Prepare

1. Run `git status` and list the existing changes in your handoff.
2. Run `npm run typecheck`, `npm run lint` and `npm run format:check`. Record the results.
3. Fix lint. The rule exists in the installed plugin, so find out why ESLint cannot see it. Try a clean `npm ci` first. Do not disable the rule to hide the problem.
4. Format `src/ui/primitives.tsx`.
5. Docker is not installed on this machine, so `supabase start` does not work. PostgreSQL 17 is available through Homebrew. Use the no-Docker setup in **Appendix A** for SQL tests.

**Done when:** typecheck, lint and format all pass.

---

## Phase 1. Fix staff invites

Write the diagnosis first in `docs/26-invite-access-handoff.md`, using table rows A to J. Then implement.

### 1.1 Database

Create `supabase/migrations/20261223100000_fix_staff_invites.sql` with this SQL. If a later migration already exists, use a later timestamp.

This SQL was run after all 47 migrations on PostgreSQL 17 and passed the tests in section 1.6 that are marked ✔.

```sql
-- 1. Delivery state. Existing rows are 'unknown' because nobody recorded the outcome.
alter table app_private.invites
  add column delivery_status text not null default 'unknown'
    check (delivery_status in ('unknown','not_sent','sent','failed')),
  add column delivery_attempted_at timestamptz;
alter table app_private.invites alter column delivery_status set default 'not_sent';

create function public.service_record_invite_delivery(p_invite uuid, p_status text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'Service access required.' using errcode = '42501';
  end if;
  if p_status is null or p_status not in ('sent','failed') then
    raise exception 'Unknown delivery status.' using errcode = '22023';
  end if;
  update app_private.invites
  set delivery_status = p_status, delivery_attempted_at = now()
  where id = p_invite;
end $$;
revoke all on function public.service_record_invite_delivery(uuid,text) from public, anon, authenticated;
grant execute on function public.service_record_invite_delivery(uuid,text) to service_role;

-- 2. Create the staff record and invitation together.
create or replace function public.save_staff_and_invite(
  p_grant uuid, p_operation uuid, p_person jsonb,
  p_role public.workspace_role, p_access_site uuid
) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  v_scope app_private.role_grants;
  v_person app_private.people;
  v_person_id uuid;
  v_input_id uuid;
  v_site uuid;
  v_email text;
  v_name text;
  v_phone text;
  v_invite jsonb;
begin
  v_scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  if p_person is null or jsonb_typeof(p_person) is distinct from 'object' then
    raise exception 'Enter valid staff details.' using errcode = '22023';
  end if;
  v_email := lower(btrim(p_person ->> 'email'));
  v_name := btrim(p_person ->> 'name');
  v_phone := btrim(p_person ->> 'phone');
  v_input_id := nullif(p_person ->> 'id', '')::uuid;
  v_site := nullif(p_person ->> 'siteId', '')::uuid;
  if v_email is null or length(v_email) > 254
    or v_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'Enter a valid staff email address.' using errcode = '22023';
  end if;
  -- Same phone rule as the people_phone_check constraint.
  if coalesce(v_name, '') = '' or coalesce(v_phone, '') !~ '^[+]?[0-9]{8,15}$' then
    raise exception 'Enter the staff name and phone number.' using errcode = '22023';
  end if;
  if v_site is null then
    raise exception 'Choose the staff member’s work site.' using errcode = '22023';
  end if;
  perform app_private.site_scope(v_scope, v_site);

  -- Two taps, or two Owners, must not create two records for one email.
  perform pg_advisory_xact_lock(hashtextextended(v_scope.company_id || ':' || v_email, 5));
  select p.* into v_person
  from app_private.people p
  where p.company_id = v_scope.company_id and p.active
    and (p.id = v_input_id or (v_input_id is null and p.email = v_email))
  order by (p.user_id is not null) desc, (p.site_id = v_site) desc, p.id
  limit 1
  for update;

  if v_input_id is not null and v_person.id is null then
    raise exception 'This staff record is unavailable.' using errcode = '42501';
  end if;
  if v_person.id is null then
    v_person_id := public.save_member_form(
      p_grant, p_operation, p_person || jsonb_build_object('email', v_email));
  else
    if v_person.site_id <> v_site then
      raise exception 'This person already has a staff record at another work site. Choose that work site, then set the access site separately.'
        using errcode = '22023';
    end if;
    if v_person.user_id is not null and v_person.email is distinct from v_email then
      raise exception 'This staff record is linked to another login email.' using errcode = '22023';
    end if;
    -- Touch only the fields on the invite form. save_member_form would clear
    -- guardian details, remark and reference on an existing person.
    update app_private.people
    set name = v_name, phone = v_phone, email = v_email,
        skill = nullif(p_person ->> 'skill', '')
    where id = v_person.id;
    v_person_id := v_person.id;
  end if;

  v_invite := public.create_invite(p_grant, v_email, p_role, p_access_site);
  update app_private.invites i set person_id = v_person_id
  where i.id = (v_invite ->> 'id')::uuid and i.company_id = v_scope.company_id;
  return v_invite || jsonb_build_object('person_id', v_person_id, 'company_id', v_scope.company_id);
end $$;

-- 3. One acceptance routine for the emailed link and the in-app inbox.
create function app_private.consume_invite(p_invite uuid) returns uuid
language plpgsql set search_path = '' as $$
declare
  v_actor uuid := auth.uid();
  v_email text := app_private.verified_email();
  v_invite app_private.invites;
  v_grant uuid;
  v_linked uuid;
begin
  if v_actor is null or v_email is null then
    raise exception 'Sign in with a verified email to accept this invitation.' using errcode = '42501';
  end if;
  select i.* into v_invite from app_private.invites i
  where i.id = p_invite and i.email = v_email and i.revoked_at is null
    and (i.accepted_by = v_actor or (i.accepted_at is null and i.expires_at > now()))
    and (i.site_id is null or exists (
      select 1 from app_private.sites s
      where s.id = i.site_id and s.company_id = i.company_id and s.active))
  for update;
  if v_invite.id is null then
    raise exception 'This invitation is unavailable for your account.' using errcode = '42501';
  end if;

  if v_invite.accepted_at is null then
    insert into app_private.memberships(company_id, user_id)
    values (v_invite.company_id, v_actor) on conflict do nothing;
    if not exists (
      select 1 from app_private.memberships m
      where m.company_id = v_invite.company_id and m.user_id = v_actor and m.active) then
      raise exception 'An administrator must restore your access.' using errcode = '42501';
    end if;
    -- A new Owner invitation restores this exact grant and no other grant.
    insert into app_private.role_grants(company_id, user_id, role, site_id)
    values (v_invite.company_id, v_actor, v_invite.role, v_invite.site_id)
    on conflict (company_id, user_id, role, site_id) do update set active = true;

    if v_invite.person_id is not null then
      perform pg_advisory_xact_lock(hashtextextended(v_invite.company_id || ':' || v_actor, 4));
      -- One login has one staff record. A second role keeps the existing link.
      if not exists (
        select 1 from app_private.people p
        where p.company_id = v_invite.company_id and p.user_id = v_actor and p.active) then
        update app_private.people p set user_id = v_actor
        where p.id = v_invite.person_id and p.company_id = v_invite.company_id
          and p.email = v_invite.email and p.active and p.user_id is null
        returning p.id into v_linked;
        if v_linked is null then
          raise exception 'This staff record cannot be linked to the invited login.' using errcode = '42501';
        end if;
      end if;
    end if;
    update app_private.invites set accepted_at = now(), accepted_by = v_actor where id = v_invite.id;
    insert into app_private.audit(company_id, actor_id, action, target_id)
    values (v_invite.company_id, v_actor, 'invite.accepted', v_invite.id);
  end if;

  select g.id into v_grant from app_private.role_grants g
  where g.company_id = v_invite.company_id and g.user_id = v_actor
    and g.role = v_invite.role and g.site_id is not distinct from v_invite.site_id;
  -- Fails when access was removed after acceptance, so a replay restores nothing.
  perform app_private.require_workspace(v_grant);
  return v_grant;
end $$;
revoke all on function app_private.consume_invite(uuid) from public, anon, authenticated;

create or replace function public.accept_company_invite(p_invite uuid) returns uuid
language sql security definer set search_path = '' as $$
  select app_private.consume_invite(p_invite)
$$;
create or replace function public.accept_invite(p_token text) returns uuid
language plpgsql security definer set search_path = '' as $$
declare v_invite app_private.invites;
begin
  v_invite := app_private.eligible_invite(p_token);
  return app_private.consume_invite(v_invite.id);
end $$;

-- 4. Removing access also cancels a waiting invitation for the same access.
create function app_private.revoke_invites_for_removed_grant() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  update app_private.invites i set revoked_at = now()
  from auth.users u
  where u.id = new.user_id and i.email = lower(u.email)
    and i.company_id = new.company_id and i.role = new.role
    and i.site_id is not distinct from new.site_id
    and i.accepted_at is null and i.revoked_at is null;
  return null;
end $$;
create trigger revoke_invites_for_removed_grant
after update of active on app_private.role_grants
for each row when (old.active and not new.active)
execute function app_private.revoke_invites_for_removed_grant();

-- 5. Show the true delivery state to the Owner. The return type changes, so drop first.
drop function public.company_outgoing_invites(uuid);
create function public.company_outgoing_invites(p_grant uuid)
returns table (
  id uuid, email text, role public.workspace_role, site_id uuid, site_name text,
  expires_at timestamptz, delivery_status text, delivery_attempted_at timestamptz, person_id uuid
)
language plpgsql stable security definer set search_path = '' as $$
declare v_scope app_private.role_grants;
begin
  v_scope := app_private.require_workspace(p_grant, array['owner'::public.workspace_role]);
  return query
    select i.id, i.email, i.role, i.site_id, s.name, i.expires_at,
           i.delivery_status, i.delivery_attempted_at, i.person_id
    from app_private.invites i
    left join app_private.sites s on s.id = i.site_id and s.company_id = i.company_id
    where i.company_id = v_scope.company_id and i.accepted_at is null and i.revoked_at is null
    order by i.expires_at desc, i.email, i.id;
end $$;
revoke all on function public.company_outgoing_invites(uuid) from public, anon;
grant execute on function public.company_outgoing_invites(uuid) to authenticated;
notify pgrst, 'reload schema';
```

Rules this SQL follows:

- A new invite reactivates **only** the exact company, role and site in that invite.
- Removing access also revokes a waiting invite for the same access.
- Repeating an old accepted invite after removal gives no access.
- A disabled **membership** still blocks. Only an administrator can restore it.
- An existing staff record keeps its guardian details, remark and reference.

### 1.2 Remove temporary passwords

An Owner must never know, set or reset another person's password.

1. Remove the temporary-password UI, state and `provisionTemporary` from `FoundationScreen.tsx`.
2. Delete `supabase/functions/provision-staff/`.
3. In the new migration, drop `public.service_find_auth_user(text)`, `public.service_set_temporary_password_guard(uuid,uuid,uuid,uuid,boolean)` and `public.service_log_temporary_password(uuid,uuid,uuid)`.
4. **Keep** the `temporary_password_guards` table, the "Set your password" screen, `complete-temporary-password-change` and `service_complete_temporary_password_guard`. Someone may already hold a temporary password.
5. Add these to the owner action list: undeploy the hosted `provision-staff` function, and review hosted audit rows with action `person.temporary_password_issued`.

The replacement for a person who has trouble with passwords is the existing **Log in with a code** screen, plus **Share invitation**.

### 1.3 `invite-staff` Edge Function

Keep the caller's token for `save_staff_and_invite`, so SQL still checks the Owner. Use a separate service client only to record delivery. The sketch below was not run, so test it.

```ts
const serviceKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SECRET_KEY");
const service = serviceKey
  ? createClient(endpoint, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } })
  : undefined;

async function finish(status: "sent" | "failed", reason?: DeliveryReason) {
  const { error } = service
    ? await service.rpc("service_record_invite_delivery", {
        p_invite: invitationData.id,
        p_status: status,
      })
    : { error: new Error("service key missing") };
  if (error) console.error("invite delivery state not saved", invitationData.id);
  return Response.json({
    invitationCreated: true,
    delivery: status,
    reason, // "not_configured" | "rejected" | "timeout"
    invite_id: invitationData.id,
    person_id: invitationData.person_id,
  });
}
```

- Return `sent` only when the provider returned success. "Sent" means the provider accepted it, not that it reached the inbox.
- Missing configuration, a provider rejection and a timeout all return `failed` with the right `reason`.
- Log the invite ID and the provider's HTTP status. Never log the token, link, email address or API key.
- Return `401` signed out, `403` not an Owner, `400` invalid form, and `503` for a missing database function. Do not show words like "schema cache" or "migration" to users.
- Send an HTML and a plain-text body. Escape the company and site names in the HTML. Strip line breaks from the subject.
- `INVITE_APP_REDIRECT` must be the HTTPS page `/join`. The hosted function must reject any other scheme.
- Invite tokens are stored only as hashes, so "Send again" creates a new invite and cancels the old link. Say this in the UI.

### 1.4 Invite screen

Move invite mode out of `FoundationScreen.tsx` into `src/features/company-admin/InviteStaff.tsx`. That screen file is over 2,000 lines. Pass in the account, workspace, an optional person or invite, and `onBack`.

- Fields: name, email, phone, work skill, work site, company role, access site. Only an Accountant can be company-wide.
- Use the same phone rule as the database: 8 to 15 digits with an optional `+`.
- When the email matches an existing staff member, show "Already on your staff list" and use that record.
- Rename the list to **Pending invitations**. Show one status on each row:

| Data                 | Label                         |
| -------------------- | ----------------------------- |
| `expires_at` is past | Expired                       |
| `sent`               | Email sent                    |
| `failed`             | Email not sent                |
| `not_sent`           | Not emailed. Share the link   |
| `unknown`            | Waiting. Email status unknown |

- Row actions: **Send again**, **Share** (Android share sheet through React Native `Share`, plus Copy) and **Revoke**.
- Show failure as an error with **Try again** and **Share invitation** buttons. Success text: "Email sent to {email}. They need to sign in with this email."
- Keep the form filled after a failure. Clear it after success.
- Company Admin and this screen must show the same list and statuses.

### 1.5 Acceptance in the app

- Both paths call their existing RPC, then reload pending invites and workspaces.
- Email link, wrong account: "This invitation is for a different email, or it has expired. Sign in with the invited email." Do not reveal the invited address.
- Email not verified: open the verification screen, then return to the invite.
- After acceptance, open the accepted workspace if it is the only one. Otherwise show the chooser with the new one selected.
- When a person who already has a workspace gets an invite, show it in Notifications and in the workspace chooser.
- Check the hosted Auth setting **Confirm email** is on. If it is off, anyone can sign up with an invited address and take the invite. Local config has it off on purpose. Put this check in the owner action list.

### 1.6 Tests

Add `scripts/test-invites.mjs` and `npm run db:test:invites`. Also update `scripts/test-foundation.mjs` to use `save_staff_and_invite`, the current payload and the current email subject. Cover:

- ✔ All five roles: invite, see it in the inbox, accept.
- ✔ Wrong email is denied by inbox ID and by token.
- ✔ Accepting twice returns the same grant and writes one audit row.
- ✔ Two accepts at the same moment create one grant.
- ✔ Second role for one person: one staff record, two workspaces, guardian details kept.
- ✔ Access removed: waiting invite revoked, old invite denied, new invite works.
- ✔ A staff member cannot invite. A signed-in user cannot set delivery status.
- An unverified email sees no invites.
- Expired, revoked and replaced invites are denied.
- Existing person at a different work site gives the clear message.
- Owner of company A cannot use company B's grant, site or person ID.
- A disabled membership stays blocked.
- Edge Function: provider success, rejection, timeout and missing settings, using a fake provider.

---

## Phase 2. Startup and active workspace

Most of this exists. Finish the gaps in `FoundationScreen.tsx`. Move the chooser to `src/features/foundation/WorkspaceChooser.tsx`.

| State                                    | What the user sees                                     |
| ---------------------------------------- | ------------------------------------------------------ |
| Restoring login                          | Spinner with visible text "Signing you in"             |
| Loading grants                           | "Checking company access"                              |
| Opening selected grant                   | "Opening {company}"                                    |
| Offline                                  | "Reconnect to check your company access" and Try again |
| One valid workspace                      | Opens after `workspace_home` succeeds                  |
| Several, app reopened                    | Opens the last one if the server still allows it       |
| Several, after login or last one removed | Chooser                                                |
| None, invite waiting                     | The invite with an Accept button                       |
| None, had access before                  | "Your access was removed. Ask your company Owner."     |
| None, never had access                   | Create your company, or ask an Owner to invite you     |

1. `Loading` in `primitives.tsx` only announces its label. Make it show the label as text too.
2. **Access removed** needs a server answer. Add an RPC that tells the signed-in user whether they have any past membership or grant. Return only a yes or no, without company names.
3. **Chooser:** one card per workspace with company name, `@username`, role and site, or "Company-wide". Mark the current one. One tap opens it.
4. **Switching**, in this order: unsaved-changes check, `workspace_home` on the server, cancel and remove cached queries for the old grant, save the selection, reset to Home. If the server refuses, stay where you are and show why.
5. Every company query key must contain the grant ID. Review all `useQuery` keys and list any you fix. A late response from the old workspace must not appear in the new one.
6. Keep saved drafts under their original grant.
7. **Links:** when a form has unsaved changes, `handleLink` must go through the dialog in Phase 4. "Keep editing" stays on the form, and the link can be opened again.
8. If access is removed while the app is open, the next refused request returns the user to the access check.

---

## Phase 3. Skills selector

File: `src/features/company-admin/StaffIdentityFields.tsx`. It already shows two chips per row with a clear selected border. Keep that, and:

1. Keep it **single-select and optional**. The database stores one value: `UNSKILLED`, `SEMI_SKILLED`, `SKILLED`, `OPERATOR`, `DRIVER`. Add no values.
2. Use one column when `fontScale > 1.3` or the width is too small for two readable chips.
3. Use a `radiogroup` container labelled "Work skill, optional". Use `accessibilityState={{ checked, disabled }}` on each radio.
4. Draw the selected mark as an icon, not as `✓` or `○` text. Keep border width constant so chips do not shift.
5. Keep "Clear work skill". Tapping a selected chip should not clear it, because radios do not work that way.

---

## Phase 4. Unsaved-changes dialog

Create `src/ui/UnsavedChanges.tsx`. This code passed the project's type check. It has not been run on a device.

```tsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from "react-native";
import { Icon } from "./primitives";
import { colors, font } from "./techBuilderTheme";

type Guard = {
  setDirty: (id: string, dirty: boolean) => void;
  /** Runs the action now, or after "Discard changes" when any form is dirty. */
  confirmLeave: (action: () => void) => void;
};

const GuardContext = createContext<Guard | null>(null);

export function UnsavedChangesProvider({ children }: { children: ReactNode }) {
  const dirtyForms = useRef(new Set<string>());
  const [pending, setPending] = useState<{ action: () => void }>();

  const setDirty = useCallback((id: string, dirty: boolean) => {
    if (dirty) dirtyForms.current.add(id);
    else dirtyForms.current.delete(id);
  }, []);
  const confirmLeave = useCallback((action: () => void) => {
    if (dirtyForms.current.size) setPending({ action });
    else action();
  }, []);
  const guard = useMemo(() => ({ setDirty, confirmLeave }), [setDirty, confirmLeave]);

  return (
    <GuardContext.Provider value={guard}>
      {children}
      <DiscardChangesDialog
        visible={Boolean(pending)}
        onKeep={() => setPending(undefined)}
        onDiscard={() => {
          const action = pending?.action;
          setPending(undefined);
          dirtyForms.current.clear();
          action?.();
        }}
      />
    </GuardContext.Provider>
  );
}

export function useLeaveGuard() {
  const guard = useContext(GuardContext);
  if (!guard) throw new Error("UnsavedChangesProvider is missing.");
  return guard;
}

/** Call once per form. Clears itself when the form closes. */
export function useUnsavedChanges(dirty: boolean) {
  const id = useId();
  const { setDirty } = useLeaveGuard();
  useEffect(() => {
    setDirty(id, dirty);
    return () => setDirty(id, false);
  }, [dirty, id, setDirty]);
}

export function DiscardChangesDialog({
  visible,
  onKeep,
  onDiscard,
}: {
  visible: boolean;
  onKeep: () => void;
  onDiscard: () => void;
}) {
  const { width, fontScale } = useWindowDimensions();
  const stacked = width < 400 || fontScale > 1.15;
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onKeep}
    >
      <View style={styles.layer}>
        <Pressable
          style={styles.scrim}
          accessibilityRole="button"
          accessibilityLabel="Close and keep editing"
          onPress={onKeep}
        />
        <View style={styles.card} accessibilityViewIsModal>
          <Text accessibilityRole="header" style={styles.title}>
            Discard unsaved changes?
          </Text>
          <Text style={styles.body}>
            You have changes that are not saved. If you leave now, they will be lost.
          </Text>
          <View style={[styles.actions, stacked && styles.stacked]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Keep editing"
              onPress={onKeep}
              style={[styles.action, !stacked && styles.sideBySide, styles.keep]}
            >
              <Icon name="arrow-left" size={19} color={colors.primaryDark} />
              <Text style={[styles.label, { color: colors.primaryDark }]}>Keep editing</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Discard changes"
              accessibilityHint="Closes this form and deletes your unsaved edits."
              onPress={onDiscard}
              style={[styles.action, !stacked && styles.sideBySide, styles.discard]}
            >
              <Icon name="x" size={19} color={colors.surface} />
              <Text style={[styles.label, { color: colors.surface }]}>Discard changes</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  layer: { flex: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: "#101828A6" },
  card: {
    width: "100%",
    maxWidth: 420,
    padding: 20,
    gap: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    elevation: 12,
  },
  title: { fontFamily: font.bold, fontSize: 20, lineHeight: 28, color: colors.ink },
  body: { fontFamily: font.regular, fontSize: 16, lineHeight: 24, color: colors.secondary },
  actions: { flexDirection: "row", gap: 8, marginTop: 4 },
  stacked: { flexDirection: "column" },
  action: {
    minHeight: 56,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  sideBySide: { flex: 1 },
  keep: { backgroundColor: colors.surface, borderColor: colors.strongBorder },
  discard: { backgroundColor: colors.danger, borderColor: colors.danger },
  label: { fontFamily: font.semibold, fontSize: 15, lineHeight: 21, flexShrink: 1 },
});
```

Connect it:

1. Move `Icon` into its own file and re-export it from `primitives.tsx`, so the two files do not import each other.
2. Wrap the `Stack` in `app/_layout.tsx` with `UnsavedChangesProvider`.
3. In `Screen`, call `useUnsavedChanges(unsaved)`. Send Back, tabs, drawer items, Home, notifications and Sign out through `confirmLeave`. Delete the old inline dialog, its state and its styles.
4. Send deep links and workspace switching through `confirmLeave`.
5. After a successful save, leave directly without the dialog.
6. Blur is optional. Add it only if it works on the oldest supported Android version without a new heavy dependency. The dimmed background is enough.

Every form that must warn:

| Form                                                                                                           | Now                              |
| -------------------------------------------------------------------------------------------------------------- | -------------------------------- |
| Field work, Fleet, Vehicle Vault, Money entry, Profile contact, Site contacts, Form configuration, Form policy | Already passes `unsaved`. Retest |
| Company Admin: company, site, person, crew, material, role                                                     | **Missing**                      |
| Invite staff                                                                                                   | **Missing**                      |
| Add first site                                                                                                 | **Missing**                      |
| Create company                                                                                                 | **Missing**                      |

"Dirty" means the values differ from the values the form opened with. Typing and then undoing it is not dirty. Do not warn on filters, search or sign-in screens.

---

## Phase 5. Photo upload, switched off

This replaces the "do not restore photo actions" line in `docs/00-MASTER-PLAN.md`. The flag stays **off**.

### 5.1 Server flag

The one release switch is the `photo_uploads` row in `app_private.release_flags`. The company setting `photos_enabled` stays as an Owner preference that works only when the release switch is on.

Create `supabase/migrations/20261223110000_photo_upload_flag.sql`. This SQL was tested: off blocks new photos, on allows only the reserved path, and existing photos stay viewable after switching off again.

```sql
create table app_private.release_flags (
  key text primary key,
  enabled boolean not null default false,
  updated_at timestamptz not null default now()
);
alter table app_private.release_flags enable row level security;
revoke all on app_private.release_flags from public, anon, authenticated;
insert into app_private.release_flags(key, enabled) values ('photo_uploads', false);

create function app_private.photo_uploads_enabled() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select f.enabled from app_private.release_flags f where f.key = 'photo_uploads'), false)
$$;
revoke all on function app_private.photo_uploads_enabled() from public, anon;
-- Storage policies run as the signed-in role. That role still has no access to
-- the app_private schema by name, matching the existing evidence_allowed grant.
grant execute on function app_private.photo_uploads_enabled() to authenticated;

-- The app reads this before it renders any photo control.
create function public.photo_upload_policy(p_grant uuid) returns jsonb
language plpgsql stable security definer set search_path = '' as $$
declare v_scope app_private.role_grants;
begin
  v_scope := app_private.require_workspace(p_grant);
  return jsonb_build_object(
    'enabled', app_private.photo_uploads_enabled()
      and coalesce((select c.photos_enabled from app_private.companies c where c.id = v_scope.company_id), false),
    'maxInputBytes', 20971520, 'maxUploadBytes', 2097152, 'maxDimension', 1920);
end $$;
revoke all on function public.photo_upload_policy(uuid) from public, anon;
grant execute on function public.photo_upload_policy(uuid) to authenticated;

-- Field record photos: the trigger now asks the flag.
create or replace function app_private.reject_new_field_photos() returns trigger
language plpgsql set search_path = '' as $$
begin
  if not app_private.photo_uploads_enabled() then
    raise exception 'Photo uploads are currently disabled.' using errcode = '42501';
  end if;
  return new;
end $$;

-- Storage writes: flag first, then the existing company, record and role checks.
drop policy field_evidence_upload on storage.objects;
create policy field_evidence_upload on storage.objects for insert to authenticated
  with check (bucket_id = 'field-evidence' and app_private.photo_uploads_enabled()
    and app_private.evidence_allowed(name, true));
drop policy field_evidence_replace on storage.objects;
create policy field_evidence_replace on storage.objects for update to authenticated
  using (bucket_id = 'field-evidence' and app_private.photo_uploads_enabled()
    and app_private.evidence_allowed(name, true))
  with check (bucket_id = 'field-evidence' and app_private.photo_uploads_enabled()
    and app_private.evidence_allowed(name, true));

create or replace function public.record_proof_upload_allowed(p_grant uuid, p_kind text, p_record uuid)
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare v_scope app_private.role_grants;
begin
  v_scope := app_private.require_workspace(p_grant);
  return app_private.photo_uploads_enabled()
    and coalesce(app_private.proof_scope(v_scope, p_kind, p_record, true), false);
end $$;

create or replace function public.reserve_proof(p_grant uuid, p_kind text, p_record uuid) returns text
language plpgsql security definer set search_path = '' as $$
declare v_scope app_private.role_grants; v_path text;
begin
  v_scope := app_private.require_workspace(p_grant);
  if not app_private.photo_uploads_enabled() then
    raise exception 'Photo uploads are currently disabled.' using errcode = '42501';
  end if;
  if not coalesce(app_private.proof_scope(v_scope, p_kind, p_record, true), false) then
    -- A retry after a finished upload returns the same path.
    if coalesce(app_private.proof_scope(v_scope, p_kind, p_record, false), false) then
      select w.path into v_path from app_private.work_proofs w
      join storage.objects o on o.bucket_id = 'field-evidence' and o.name = w.path
      where w.kind = p_kind and w.record_id = p_record and w.grant_id = p_grant;
      if v_path is not null then return v_path; end if;
    end if;
    raise exception 'Proof cannot be changed on this record.' using errcode = '42501';
  end if;
  v_path := v_scope.company_id || '/proof/' || p_kind || '/' || p_record || '.jpg';
  insert into app_private.work_proofs(company_id, grant_id, kind, record_id, path)
  values (v_scope.company_id, p_grant, p_kind, p_record, v_path)
  on conflict (kind, record_id) do nothing;
  return v_path;
end $$;

-- The old guard read a setting current PostgREST does not send, so it never fired.
-- The release flag is now the real gate; photos_enabled is the Owner's own preference.
drop trigger guard_record_evidence_policy on app_private.companies;
drop function app_private.guard_record_evidence_policy();
notify pgrst, 'reload schema';
```

### 5.2 App

1. Read `photo_upload_policy` for the active grant. While loading, on error, or when off, show **no** photo control. Never cache "on" across workspaces.
2. Add `src/infra/photoPolicy.ts`, `src/infra/evidence.ts` and `src/ui/PhotoAttachment.tsx`. Start from the deleted versions: `git show 66a359b^:src/infra/evidence.ts` and `git show 66a359b^:src/ui/PhotoAttachment.tsx`.
3. Use `expo-image-picker` and `expo-image-manipulator` through `npx expo install`. Check the generated Android manifest and report any new permission, because it affects the Play Data safety form.

| Form                                    | Slots          |
| --------------------------------------- | -------------- |
| Progress                                | `site`, `bill` |
| Damage, vehicle damage, complaint       | `evidence`     |
| Expense, expense request, cash transfer | one proof      |
| Diesel purchase, issue, fuel fill       | one proof      |

Vehicle documents stay PDF-only.

### 5.3 Image rules

| Rule           | Value                                                                    |
| -------------- | ------------------------------------------------------------------------ |
| Accepted input | JPEG, PNG, WebP, and HEIC if the device can decode it                    |
| Largest input  | 20 MB and 40 megapixels                                                  |
| Output         | JPEG, longest side at most 1920 px, at most 2 MB                         |
| Attempts       | 1920 px at 0.72, then 1600 at 0.65, then 1280 at 0.6, then a clear error |

- Process one image at a time. Never load an image as base64. Release native images in `finally`.
- Check size and dimensions **before** decoding.
- Remove GPS and other metadata from the output.
- Handle each case with its own message: cancel (no message), permission refused, unsupported format, too large, low storage, compression failed, upload failed.
- Save the record first, then upload. If upload fails, keep the record, show "Record saved. Photo not uploaded." and offer Retry with the same path.
- Originals stay on the phone in the user's gallery and are never uploaded. Delete only the app's temporary copies after upload, removal, cancel and sign-out.

### 5.4 Document

In `docs/27-photo-upload-flag.md`, explain where files live, how long they stay, how signed viewing works, and how an operator turns the flag on and off:

```sql
update app_private.release_flags
set enabled = true, updated_at = now()
where key = 'photo_uploads';
```

State that Storage checks the declared type and size only, not the image content. List this as a check to finish before enabling it in production.

---

## Phase 6. Check everything

Run and record the exact result of each:

```bash
npm run format:check
npm run lint
npm run typecheck
npm run build:check
npm run db:test:invites
git diff --check
```

Run the full Supabase suites if Docker becomes available. Otherwise say they were not run.

Android walkthrough, on an emulator or phone with test accounts and a **non-production** Supabase project:

1. Owner invites each of the five roles. Each person accepts and lands on the correct Home.
2. Email provider switched off: the Owner sees "Email not sent", and sharing the link works.
3. Accept with the wrong email, an expired invite and a revoked invite.
4. One account with two companies and two roles: chooser, switch, reopen the app, remove access while open.
5. Every form in Phase 4: header Back, Android Back, tab, drawer, Sign out and an incoming link. Tap outside the dialog. Press Back while the dialog is open.
6. Photo flag off: no photo control on any form, and old photos still open.
7. Photo flag on in the test project only: a 5 MB photo, cancel, airplane mode during upload, retry.
8. 360dp width, large text and TalkBack on the invite form, skills, chooser and dialog.

If no device or test project is available, list these steps as **not verified**.

---

## Phase 7. Documents and final report

1. Update `docs/07-signup-and-company-admin.md`, `docs/09-parity-ledger.md`, `docs/00-MASTER-PLAN.md` (photo scope), `docs/14-stage-5-handoff.md` and `docs/README.md`.
2. In the parity ledger, add rows for invites, workspace selection, photo flag and unsaved changes. Include the deliberate difference, the evidence and the verification status.
3. End with a short report: root cause, what changed, files changed, check results, what is not verified, and the **owner action list**.

Owner action list to include:

- [ ] Confirm that hosted Auth has **Confirm email** on.
- [ ] Undeploy hosted `provision-staff`, and review any temporary passwords already issued.
- [ ] Create a Resend account, verify a sending domain, and set `INVITE_RESEND_API_KEY`, `INVITE_FROM_EMAIL` and `INVITE_APP_REDIRECT`.
- [ ] Approve, in this order: hosted migrations, Edge Function deployment, then the app release. Dropping a function can affect older app versions, so list which ones.
- [ ] Get `https://techbuilder.pooniya.com/join` and `/.well-known/assetlinks.json` working. An earlier check returned HTTP 502.

---

## 3. Suggested improvements. Do not build these without the owner's approval

| Priority | Idea                                                               | Why it helps                                                              |
| -------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------- |
| 1        | Limit invites per company per hour and per day                     | Anyone can create a company, so the app could be used to send spam        |
| 1        | `/join` web page with "Open app" and "Get it on Google Play"       | The link still works when the app is not installed                        |
| 1        | Send invites by WhatsApp from the share sheet                      | Many site workers do not check email                                      |
| 2        | Resend webhooks for bounced email                                  | The Owner learns that the address is wrong                                |
| 2        | Notify the Owner when someone accepts                              | The Owner does not need to keep checking                                  |
| 2        | Reminder one day before an invite expires                          | Fewer lost invites                                                        |
| 2        | Setup checklist on Owner Home: add site, invite staff, add vehicle | New Owners know the next step                                             |
| 3        | Invite several workers from a list                                 | Faster for large crews                                                    |
| 3        | Phone number login                                                 | Useful for workers without email. Needs an SMS provider and cost approval |
| 3        | Run the SQL tests in CI for every migration                        | Bug A would have been caught before release                               |

---

## Appendix A. Test the SQL without Docker

Create a temporary PostgreSQL 17 cluster outside the project. Listen on `127.0.0.1` only, with an unused port. Turn the Unix socket off if the folder path is long. Run the setup below, then every file in `supabase/migrations/` in order. Skip the `create extension … pg_cron` line, because the setup provides a stand-in. Stop and delete the cluster after testing.

This setup copies only the parts of Supabase that these migrations use. It does not test Auth, the API, Storage uploads or Edge Functions.

```sql
create role anon; create role authenticated; create role service_role bypassrls;
create schema auth; create schema extensions; create schema storage; create schema cron;
create extension pgcrypto with schema extensions;
create table auth.users(id uuid primary key default gen_random_uuid(), email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb default '{}', raw_app_meta_data jsonb default '{}', created_at timestamptz default now(), last_sign_in_at timestamptz);
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims',true),''),'{}')::jsonb $$;
create function auth.uid() returns uuid language sql stable as $$ select (auth.jwt()->>'sub')::uuid $$;
create function auth.role() returns text language sql stable as $$ select auth.jwt()->>'role' $$;
create table storage.buckets(id text primary key, name text, public boolean default false, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects(id uuid primary key default gen_random_uuid(), bucket_id text, name text, owner uuid, owner_id text, metadata jsonb, created_at timestamptz default now(), updated_at timestamptz);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1] $$;
create function storage.filename(name text) returns text language sql immutable as $$ select (string_to_array(name,'/'))[array_length(string_to_array(name,'/'),1)] $$;
create function cron.schedule(text,text,text) returns bigint language sql as $$ select 1::bigint $$;
grant usage on schema public, auth, storage, extensions to anon, authenticated, service_role;
```

To act as a signed-in user:

```sql
set role authenticated;
select set_config('request.jwt.claims',
  json_build_object('sub', '<user id>', 'role', 'authenticated',
    'iat', extract(epoch from now()))::text, false);
```

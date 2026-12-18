# Construction Saathi authentication emails

Open **Authentication → Emails → Templates** in the Supabase Dashboard. Copy each `subject.txt` into **Subject** and the complete `body.html` into **Body**. Save each template.

| Order | Supabase template    | Files                                                                                      |
| ----- | -------------------- | ------------------------------------------------------------------------------------------ |
| 1     | Confirm sign up      | [Subject](01-confirm-sign-up/subject.txt) · [HTML](01-confirm-sign-up/body.html)           |
| 2     | Invite user          | [Subject](02-invite-user/subject.txt) · [HTML](02-invite-user/body.html)                   |
| 3     | Magic link or OTP    | [Subject](03-magic-link-or-otp/subject.txt) · [HTML](03-magic-link-or-otp/body.html)       |
| 4     | Change email address | [Subject](04-change-email-address/subject.txt) · [HTML](04-change-email-address/body.html) |
| 5     | Reset password       | [Subject](05-reset-password/subject.txt) · [HTML](05-reset-password/body.html)             |
| 6     | Reauthentication     | [Subject](06-reauthentication/subject.txt) · [HTML](06-reauthentication/body.html)         |

Each template renders the Supabase `{{ .Token }}` in the message body. Readers can select the digits and copy them using their email client. The copy icon indicates the action.

The hosted project was configured for eight-digit codes when these files were prepared. Keep **Confirm email** enabled for signup verification. Save templates 1, 3 and 5 before distributing the matching Android build so signup, sign-in and password reset emails contain a code.

Templates 2, 4 and 6 are for Supabase-managed account invitations, email changes and reauthentication. Those templates require an account flow that accepts their respective codes. Construction Saathi staff workspace invitations use the separate `invite-staff` function.

[Supabase email template variables](https://supabase.com/docs/guides/auth/auth-email-templates) · [Supabase OTP verification](https://supabase.com/docs/reference/javascript/auth-verifyotp)

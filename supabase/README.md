# Supabase

SQL for the Supabase project (auth users, `profiles`, roles). Files in `migrations/` run in filename order.

> Live project (27 December 2026): the first two migrations are applied and the access token hook is on. `20261229000000_user_roles_service_access.sql` still has to be run. The steps below are for setting up a new project.

## Applying a migration

Supabase dashboard → **SQL Editor** → paste the file → **Run**. Migrations are safe to re-run.

## `20261022000000_user_roles.sql` — RBAC (Phase 2 / WS1.1)

Creates `public.user_roles` and `public.custom_access_token_hook`, which adds an `app_role` claim to every JWT:

| Session | `app_role` |
|---|---|
| Anonymous (`is_anonymous = true`) | `guest` |
| Row in `user_roles` | `admin` / `clinical_reviewer` / `patient` |
| No row | `patient` |

After running the SQL, turn the hook on (this can't be done in SQL):
**Authentication → Hooks → Customize Access Token (JWT) Claims → Postgres → `public` / `custom_access_token_hook` → Enable.**

Existing sessions pick up the claim on their next token refresh (up to 1 hour); sign out and back in to see it immediately.

Rules:
- Roles are keyed on user ID only, never email or sign-in method (plan D0).
- Clients (`anon`, `authenticated`) cannot read or write `user_roles`. Roles are granted with the service role only.
- Read the role from the `app_role` JWT claim, never from `user_metadata`.

## Password reset emails

`/forgot-password` emails a 6-digit code. Supabase's built-in email service only sends to members of our Supabase organization, so real users need a custom sender. These settings are in the dashboard, not in SQL:

1. Choose the sender. We have no domain yet, so use Gmail for now and move to Resend later; only the SMTP settings change.
2. **Authentication → SMTP:** turn on custom SMTP, port `465`, and enter:

   | | Gmail (now) | Resend (once we own a domain) |
   |---|---|---|
   | Before you start | A Gmail account used only for DiaPilot, with 2-Step Verification and an App Password | Verify the domain and create an API key with sending access only |
   | Host | `smtp.gmail.com` | `smtp.resend.com` |
   | Username | The full Gmail address | `resend` |
   | Password | The App Password, without spaces | The API key |
   | Sender address | The same Gmail address | An address on the verified domain |

3. **Authentication → Email Templates → Reset password:** subject `DiaPilot password reset code`, body = `templates/recovery.html`.
4. **Email provider settings:** code length 6 (`RESET_CODE_LENGTH` in `src/lib/auth/password-reset.ts`). Keep "Confirm email" off; registration doesn't support it yet.

Never put the App Password or API key in the repo or in a `NEXT_PUBLIC_` variable. The app doesn't need it.

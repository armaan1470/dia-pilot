# Supabase

SQL for the Supabase project (auth users, `profiles`, roles). Files in `migrations/` run in filename order.

> Live project (27 December 2026): the first two migrations are applied and the access token hook is on. `20261229000000_user_roles_service_access.sql` and `20261231000000_staff_accounts.sql` still have to be run, in that order. The steps below are for setting up a new project.

## Applying a migration

Supabase dashboard → **SQL Editor** → paste the file → **Run**. Migrations are safe to re-run.

## `20261022000000_user_roles.sql` — RBAC (Phase 2 / WS1.1)

Creates `public.user_roles` and `public.custom_access_token_hook`, which adds an `app_role` claim to every JWT:

| Session | `app_role` |
|---|---|
| Anonymous (`is_anonymous = true`) | `guest` |
| Active row in `user_roles` | `admin` / `clinical_reviewer` |
| Removed staff (`is_active = false`) | `none`: opens nothing |
| No row | `patient` |

After running the SQL, turn the hook on (this can't be done in SQL):
**Authentication → Hooks → Customize Access Token (JWT) Claims → Postgres → `public` / `custom_access_token_hook` → Enable.**

Existing sessions pick up the claim on their next token refresh (up to 1 hour); sign out and back in to see it immediately.

Rules:
- Roles are keyed on user ID only, never email or sign-in method (plan D0).
- Clients (`anon`, `authenticated`) cannot read or write `user_roles`. Roles are granted with the service role only.
- Read the role from the `app_role` JWT claim, never from `user_metadata`.

## `20261231000000_staff_accounts.sql` — separate staff accounts

Staff and patients are different kinds of account, and one can't become the other:

- `user_roles` lists staff only, with their name, email and whether they still have access. Removing someone keeps the row, so they don't turn into a patient.
- The database refuses a staff row for a user with a patient profile, and a patient profile for a user with a staff row.
- `staff_events` is the history. A trigger writes it, so changes made in SQL are recorded too.

Staff who already had a patient profile keep both their access and the old profile, which the app no longer shows.

After this, admins add staff in the panel (**Staff → Add staff**). Only the **first** admin of a new project is made by hand:

1. **Authentication → Users → Add user** with an email that was never used in the patient app. Tick **Auto Confirm User**.
2. In the SQL Editor:

```sql
insert into public.user_roles (user_id, role, full_name, email)
select id, 'admin', 'Their name', email from auth.users where email = 'their@email';
```

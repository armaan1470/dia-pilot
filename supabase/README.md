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

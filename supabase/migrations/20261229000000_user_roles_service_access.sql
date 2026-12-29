-- Phase 2: the backend's /admin/users endpoints read and write roles with the service role.
-- Most projects already grant this by default; stated here so it doesn't depend on that.
-- Safe to re-run.

grant select, insert, update on table public.user_roles to service_role;

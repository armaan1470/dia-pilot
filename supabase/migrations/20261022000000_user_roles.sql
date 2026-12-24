-- Phase 2 / WS1.1 — RBAC foundation
-- Roles are keyed on auth.users.id only (plan D0): never on email or sign-in method.
-- Guest is not stored: it is any session where is_anonymous = true (plan D1).

create table if not exists public.user_roles (
  user_id    uuid primary key references auth.users (id) on delete cascade,
  role       text not null check (role in ('patient', 'admin', 'clinical_reviewer')),
  granted_by uuid references auth.users (id) on delete set null,
  granted_at timestamptz not null default now()
);

comment on table public.user_roles is
  'App role per user. Absent row = patient. Written by service role only; read by the custom access token hook.';

-- Lock the table down: no client (anon / authenticated) access at all.
-- The service role bypasses RLS for admin writes; the auth hook reads via the policy below.
alter table public.user_roles enable row level security;

revoke all on table public.user_roles from anon, authenticated, public;
grant select on table public.user_roles to supabase_auth_admin;

drop policy if exists "Auth admin reads user roles" on public.user_roles;
create policy "Auth admin reads user roles"
  on public.user_roles
  as permissive
  for select
  to supabase_auth_admin
  using (true);

-- Custom Access Token Hook: adds the `app_role` claim to every JWT.
--   anonymous session      -> 'guest'
--   row in user_roles      -> that role
--   otherwise              -> 'patient'
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  claims       jsonb := event -> 'claims';
  is_anonymous boolean := coalesce((claims ->> 'is_anonymous')::boolean, false);
  stored_role  text;
begin
  if is_anonymous then
    claims := jsonb_set(claims, '{app_role}', to_jsonb('guest'::text));
  else
    select ur.role into stored_role
    from public.user_roles ur
    where ur.user_id = (event ->> 'user_id')::uuid;

    claims := jsonb_set(claims, '{app_role}', to_jsonb(coalesce(stored_role, 'patient')));
  end if;

  return jsonb_set(event, '{claims}', claims);
end;
$$;

grant usage on schema public to supabase_auth_admin;
grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook(jsonb) from anon, authenticated, public;

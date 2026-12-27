-- Phase 2 / WS1.2 — `profiles` captured from the dashboard, plus access hardening.
-- Safe on the existing project (keeps all rows), on an empty project, and to re-run.

create table if not exists public.profiles (
  id            uuid primary key references auth.users (id) on delete cascade,
  full_name     text,
  email         text,
  phone         text,
  gender        text check (gender in ('male', 'female', 'other')),
  dob           date,
  diabetes_type text check (diabetes_type in ('type1', 'type2', 'gestational', 'pre', 'other')),
  is_guest      boolean not null default false,
  national_id   text unique,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

comment on table public.profiles is
  'Patient profile, one row per auth user. Health data: users can reach only their own row.';
comment on column public.profiles.national_id is
  'Reserved for NAFATH. Written by the service role only.';

-- The dashboard version stored dob as text and allowed is_guest to be null.
do $$
begin
  if (select data_type from information_schema.columns
      where table_schema = 'public' and table_name = 'profiles' and column_name = 'dob') = 'text' then
    alter table public.profiles alter column dob type date using nullif(trim(dob), '')::date;
  end if;
end;
$$;

update public.profiles set is_guest = false where is_guest is null;
alter table public.profiles alter column is_guest set not null;

-- Row access: signed-in users (guests included) reach only their own row. No client deletes.
alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile" on public.profiles;
create policy "Users can view own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Column access: RLS cannot protect single columns, so national_id and the timestamps are
-- left out of the write grants. `id` is in the update grant because the app's upsert sets it;
-- the policy above still stops a row being moved to another user.
revoke all on table public.profiles from anon, authenticated, public;
grant select on table public.profiles to authenticated;
grant insert (id, full_name, email, phone, gender, dob, diabetes_type, is_guest)
  on table public.profiles to authenticated;
grant update (id, full_name, email, phone, gender, dob, diabetes_type, is_guest)
  on table public.profiles to authenticated;
grant all on table public.profiles to service_role;

-- Keep updated_at correct without trusting the client.
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke execute on function public.set_updated_at() from anon, authenticated, public;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Staff and patients are separate kinds of account.
-- `user_roles` now lists staff only. A user without a row is a patient, and can never be added to it.
-- Removing someone keeps their row with is_active = false, so they never turn into a patient.
-- Safe to re-run.

-- A 'patient' row meant the same as no row.
delete from public.user_roles where role not in ('admin', 'clinical_reviewer');

alter table public.user_roles drop constraint if exists user_roles_role_check;
alter table public.user_roles add constraint user_roles_role_check
  check (role in ('admin', 'clinical_reviewer'));

alter table public.user_roles
  add column if not exists full_name text,
  add column if not exists email text,
  add column if not exists is_active boolean not null default true,
  add column if not exists must_change_password boolean not null default false;

update public.user_roles ur
set email = coalesce(ur.email, u.email),
    full_name = coalesce(
      ur.full_name,
      (select nullif(trim(p.full_name), '') from public.profiles p where p.id = ur.user_id),
      u.email
    )
from auth.users u
where u.id = ur.user_id and (ur.email is null or ur.full_name is null);

comment on table public.user_roles is
  'Staff accounts. A user without a row is a patient. Written by the service role only; read by the access token hook and the backend.';

-- Every change to a staff account. Written by the trigger below, so changes made in SQL are kept too.
-- The names are copied and there are no foreign keys, so the history outlives deleted accounts.
create table if not exists public.staff_events (
  id         bigint generated always as identity primary key,
  user_id    uuid not null,
  staff_name text,
  action     text not null check (action in
    ('added', 'role_changed', 'password_reset', 'removed', 'restored', 'deleted')),
  old_role   text,
  new_role   text,
  actor_id   uuid,
  actor_name text,
  created_at timestamptz not null default now()
);

comment on table public.staff_events is
  'History of staff accounts. actor_id is null when the change was made directly in the database.';

alter table public.staff_events enable row level security;
revoke all on table public.staff_events from anon, authenticated, service_role, public;
grant select on table public.staff_events to service_role;

create or replace function public.log_staff_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  event_action text;
  actor        uuid;
begin
  if tg_op = 'DELETE' then
    insert into public.staff_events (user_id, staff_name, action, old_role)
    values (old.user_id, coalesce(old.full_name, old.email), 'deleted', old.role);
    return null;
  end if;

  if tg_op = 'INSERT' then
    event_action := 'added';
    actor := new.granted_by;
  else
    event_action := case
      when old.is_active and not new.is_active then 'removed'
      when new.is_active and not old.is_active then 'restored'
      when new.role <> old.role then 'role_changed'
      when new.must_change_password and not old.must_change_password then 'password_reset'
    end;
    if event_action is null then
      return null;
    end if;
    -- The backend sets granted_at with every change. Otherwise granted_by is from an earlier one.
    if new.granted_at is distinct from old.granted_at then
      actor := new.granted_by;
    end if;
  end if;

  insert into public.staff_events (user_id, staff_name, action, old_role, new_role, actor_id, actor_name)
  values (
    new.user_id,
    coalesce(new.full_name, new.email),
    event_action,
    case when tg_op = 'UPDATE' then old.role end,
    new.role,
    actor,
    (select coalesce(ur.full_name, ur.email) from public.user_roles ur where ur.user_id = actor)
  );
  return null;
end;
$$;

revoke execute on function public.log_staff_event() from anon, authenticated, public;

drop trigger if exists user_roles_log_event on public.user_roles;
create trigger user_roles_log_event
  after insert or update or delete on public.user_roles
  for each row execute function public.log_staff_event();

-- A patient account holds health data and can never become a staff account.
create or replace function public.refuse_patient_as_staff()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.profiles p where p.id = new.user_id) then
    raise exception 'This is a patient account. Create a separate account for staff.';
  end if;
  return new;
end;
$$;

revoke execute on function public.refuse_patient_as_staff() from anon, authenticated, public;

drop trigger if exists user_roles_refuse_patient on public.user_roles;
create trigger user_roles_refuse_patient
  before insert on public.user_roles
  for each row execute function public.refuse_patient_as_staff();

-- And the other way round: staff don't get a patient profile.
create or replace function public.refuse_staff_as_patient()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if exists (select 1 from public.user_roles ur where ur.user_id = new.id) then
    raise exception 'This is a staff account. Create a separate account for patients.';
  end if;
  return new;
end;
$$;

revoke execute on function public.refuse_staff_as_patient() from anon, authenticated, public;

drop trigger if exists profiles_refuse_staff on public.profiles;
create trigger profiles_refuse_staff
  before insert on public.profiles
  for each row execute function public.refuse_staff_as_patient();

-- Access token hook: as before, except that removed staff get 'none', which opens nothing.
create or replace function public.custom_access_token_hook(event jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  claims       jsonb := event -> 'claims';
  is_anonymous boolean := coalesce((claims ->> 'is_anonymous')::boolean, false);
  staff_role   text;
begin
  if is_anonymous then
    claims := jsonb_set(claims, '{app_role}', to_jsonb('guest'::text));
  else
    select case when ur.is_active then ur.role else 'none' end into staff_role
    from public.user_roles ur
    where ur.user_id = (event ->> 'user_id')::uuid;

    claims := jsonb_set(claims, '{app_role}', to_jsonb(coalesce(staff_role, 'patient')));
  end if;

  return jsonb_set(event, '{claims}', claims);
end;
$$;

grant execute on function public.custom_access_token_hook(jsonb) to supabase_auth_admin;
revoke execute on function public.custom_access_token_hook(jsonb) from anon, authenticated, public;

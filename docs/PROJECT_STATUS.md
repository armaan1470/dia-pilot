# DiaPilot: Project Status and Work Split

> Updated: 26 December 2026 · Branch: `backend-int`
> For the developer taking over the **UI** and **Supabase / login** work.

## 1. Summary

- **Phase 1** (patient app) was demoed and the client approved it.
- **Phase 2** is now the admin panel plus the roles behind it. The admin screens are built, but they run on demo data only.
- **NAFATH login is postponed** by the client. We keep the current email + password login.
- **Phase 3** (AI safety rules, analytics, CI/CD, monitoring) has not started.
- **Login is currently broken:** the Supabase project in our `.env` can't be reached. This is the first thing to fix (section 4.1).

## 2. Who does what

| Area | Owner |
|---|---|
| All screens and components, Arabic/English text, RTL | **You** |
| Supabase: project, tables, security rules, login, registration, guest mode, roles | **You** |
| NestJS backend (`diapilot` repo), admin and article APIs, chat API | **Ahmad** |
| Next.js API routes (`src/app/api/*`) and API clients (`src/lib/api/*`) | **Ahmad** |
| Phase 3 safety engine and analytics APIs | **Ahmad** |

Ahmad is the API developer. If a screen needs data that has no API yet, agree on the fields with Ahmad first, then build it against mock data in `src/lib/mocks/`.

## 3. Current status

| Feature | Status | Notes |
|---|---|---|
| Splash, language, onboarding | Built | |
| Login, registration, guest mode | Built, **not working now** | Supabase unreachable |
| AI chat | Built, uses the real backend | No copy, rating or "new conversation" button. Messages are lost on refresh |
| Services list and detail | Built, uses the real backend | |
| Documents (`/knowledge`, `/documents`) | Static | Items do nothing when tapped |
| Article detail (`/knowledge/[articleId]`) | Mock data | No patient screen links to it |
| Appointments, health records | Static | Invented sample data |
| Notifications | Static | Switches are not saved |
| Profile | Partly real | Name and diabetes type are real; the three numbers at the top are invented |
| Admin panel (`/admin`) | Screens built | Mock data, stored in the browser only |
| Admin / Clinical Reviewer roles | Code written | SQL not known to be applied; never tested on a real Supabase project |

## 4. Your tasks: Supabase and login

### 4.1 Get Supabase running again (do this first)

The address in `.env`, `oqrcmuxlqasewgnyagkf.supabase.co`, does not exist in DNS. The project is probably paused or deleted, or the URL is wrong. Without it, nobody can sign in or continue as a guest, so chat, services and profile can't be opened.

1. Check the project in the Supabase dashboard and restore it if it is paused.
2. If it is gone, create a new one and share the new URL and key privately. Update every environment that uses them.
3. Under Authentication, enable **Email** and **Anonymous sign-ins** (guest mode needs the second).

### 4.2 Save the `profiles` table in the repo

`profiles` was created by hand in the dashboard and has no SQL in the repo. Add a migration in `supabase/migrations/`. The app expects these columns (`src/types/auth.ts`):

| Column | Values |
|---|---|
| `id` | Same ID as the Supabase auth user |
| `full_name`, `email`, `phone` | Text, can be empty |
| `gender` | `male`, `female`, `other`, or empty |
| `dob` | Date, can be empty |
| `diabetes_type` | `type1`, `type2`, `gestational`, `pre`, `other`, or empty |
| `is_guest` | True / false |
| `national_id` | Reserved for NAFATH. Users must not be able to write it |
| `created_at`, `updated_at` | Timestamps |

Turn on Row Level Security so each user can read and change **only their own row**. This table holds health data, so test it with two accounts.

### 4.3 Turn on roles

1. Run `supabase/migrations/20261022000000_user_roles.sql`.
2. Enable the access token hook. Steps are in `supabase/README.md`.
3. Add one Admin and one Clinical Reviewer to `user_roles`, using their user IDs.
4. Sign out and back in, then check that the token contains `app_role`.

The backend will read the same `app_role` value, so **please don't rename it or its values**: `guest`, `patient`, `clinical_reviewer`, `admin`. Tell Ahmad when this is ready.

### 4.4 Fix the login gaps

- [ ] **Forgot password** does nothing. Build the request screen and the "set new password" screen. The new-password page must open without a session, so add it to `PUBLIC_ROUTES` in both `src/lib/supabase/middleware.ts` and `src/components/providers/auth-provider.tsx`. Also add its URL to the allowed redirect URLs in Supabase.
- [ ] **The login field says "Phone or email"**, but only email works. Change the label and placeholder in both languages.
- [ ] **Profile save errors are ignored** in `src/lib/auth/auth-store.ts`, so an account can be created without its profile.
- [ ] **Email confirmation is not handled.** Decide whether it is on. If it is, a new user has no session yet, so registration needs a "check your email" screen, and the profile must be created another way, such as a database trigger.

## 5. Your tasks: UI

### Do first

- [ ] **Remove the invented health data.** Every user, guests included, sees "12 appointments", "3 active plans" and "Last HbA1c 8.2%" on the profile. Health records and appointments also show invented results and doctors. Use empty states until real data exists.
- [ ] **Make document items open something**, or remove the tap styling. Agree with Ahmad whether this screen should list articles, because nothing links to the article page now.

### Then

- [ ] **Chat:** add copy, 👍 / 👎 and "new conversation". Copy and new conversation need no API. Rating needs one.
- [ ] **Consent screen** before the first chat. This is in the original scope but was never built. Confirm with the project lead before starting.
- [ ] **Move text into `messages/ar.json` and `messages/en.json`.** Many screens still write Arabic and English directly in the code (`isRtl ? "..." : "..."`). Help, appointments, health records and profile have the most.
- [ ] **Loading, empty and error states** for screens that will move from static to real data.
- [ ] **Lint:** `pnpm lint` reported 11 errors at the last check.

### Admin panel

The screens cover the overview, services, articles, preview, approval and user roles. You can change the design freely. Ahmad will replace the mock data inside `src/lib/api/admin.ts`, so please leave that file and the types in `src/lib/admin/types.ts` as they are, or agree on changes first.

Content moves through: **Draft → In review → Published → Retired**. A reviewer can also return it to draft with a note. For now, admins can't approve and reviewers can't edit; the client has not confirmed this rule.

## 6. What Ahmad is doing (APIs)

1. Check the login token and role in the backend, and protect `/chat`, which is open to anyone today.
2. Build the services, articles, approval and user-role APIs.
3. Connect the admin panel and the article pages to them.
4. Add the chat rating API.
5. Start Phase 3: intent and risk classification, then the configurable safety-rules engine.

Steps 1 and 3 can only be tested end to end once Supabase works and the roles are on (4.1 and 4.3).

## 7. Running the project

```bash
pnpm install
pnpm dev
```

Use **pnpm**, not npm, and don't commit a `package-lock.json`.

Create `.env.local`. Ask for the values privately; env files are not in git.

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase public key |
| `DIAPILOT_API_URL` | Backend address: the hosted one, or `http://127.0.0.1:3002` for a local backend |
| `NEXT_PUBLIC_ADMIN_MOCK` | `true` opens the admin panel with demo data and no login |

- With mock mode on, `/en/admin` and `/ar/admin` work even while Supabase is down, so you can start on the admin UI straight away.
- **Never set `NEXT_PUBLIC_ADMIN_MOCK=true` in production.** It skips the admin login check.
- Never put the Supabase **service role** key in a `NEXT_PUBLIC_` variable or in the repo.

## 8. UI rules

- Mobile only. No tablet or desktop layouts.
- Build Arabic (default, RTL) and English together, and check both.
- Use the theme colours and existing components. Read `docs/DESIGN_SYSTEM.md` first.
- Base access on the user ID and role, never on the email address. This lets us add NAFATH later without changing roles or data.

## 9. Waiting on the client

- Written confirmation that NAFATH is postponed.
- Whether error logging and the security review, both in the signed Phase 2 scope, are still wanted.
- Who approves content, and who the first Admin and Clinical Reviewer are.
- Approved text for services, articles and consent.

## 10. More detail

| Document | Contents |
|---|---|
| `docs/ROLES_EXPLAINED.md` | What each role can do |
| `docs/PHASE2_IMPLEMENTATION_PLAN.md` | Full Phase 2 plan, written before NAFATH was postponed |
| `docs/PHASE2_TRACKER.md` | Task list from October. Where it differs, this document is newer |
| `supabase/README.md` | How to apply the SQL and enable roles |

# DiaPilot: Project Status and Work Split

> Updated: 27 December 2026 · Branch: `backend-int`
> For Armaan (UI, Supabase, login) and Ahmad (backend and APIs).

## 1. Summary

- **Phase 1** (patient app) was demoed and the client approved it.
- **Phase 2** is the admin panel plus the roles behind it. The admin screens are built, but they run on demo data only.
- **Login works again.** The Supabase project was paused and has been restored.
- **Roles are live.** Every login token now contains `app_role`, so Ahmad can start on backend role checks (section 3).
- **NAFATH login is postponed** by the client. We keep the current email + password login.
- **Phase 3** (AI safety rules, analytics, CI/CD, monitoring) has not started.

## 2. Who does what

| Area | Owner |
|---|---|
| All screens and components, Arabic/English text, RTL | **Armaan** |
| Supabase: project, tables, security rules, login, registration, guest mode, roles | **Armaan** |
| NestJS backend (`diapilot` repo), admin and article APIs, chat API | **Ahmad** |
| Next.js API routes (`src/app/api/*`) and API clients (`src/lib/api/*`) | **Ahmad** |
| Phase 3 safety engine and analytics APIs | **Ahmad** |

If a screen needs data that has no API yet, agree on the fields first, then build it against mock data in `src/lib/mocks/`.

## 3. For Ahmad: what you can use now, and what we need

**Ready to use**

- Read the role from the top-level `app_role` claim in the Supabase access token. Values: `guest`, `patient`, `clinical_reviewer`, `admin`. Please don't read it from `user_metadata`, which users can change.
- Real sign-ins returned the right value for an Admin, a Clinical Reviewer and a guest.
- A role change reaches the token at the next refresh, up to 1 hour later, or after signing out and in.
- One Admin and one Clinical Reviewer account exist for testing. Ask Armaan for access.

**Needed from you**

- [ ] **Service details.** The services API returns 10 services, but location, working hours, contact and booking are empty for all of them.
- [ ] **Documents screen.** Decide with Armaan whether it should list articles. Items do nothing when tapped, and nothing links to the article page.
- [ ] **Chat rating API**, so 👍 / 👎 can be added.
- [ ] **Chat history**, if conversations should survive a refresh. Agree on the fields with Armaan.
- [ ] **Appointments and health records.** Both screens now show empty states. Tell Armaan if an API is planned.

## 4. Current status

| Feature | Status | Notes |
|---|---|---|
| Splash, language, onboarding | Built | |
| Login | Working | Checked with a real account in both languages. "Forgot password" is postponed |
| Registration, guest mode | Built | Registration was checked with simulated Supabase replies; both still need a real run in the app |
| AI chat | Built, uses the real backend | Has copy and "New chat". No rating. Messages are lost on refresh |
| Services list and detail | Built, uses the real backend | Loading, error with retry, no results and not found are all handled |
| Documents (`/knowledge`, `/documents`) | Static | Sample files. Items do nothing when tapped |
| Article detail (`/knowledge/[articleId]`) | Mock data | An unknown article shows "not found" |
| Appointments, health records | Empty states | Invented data removed; waiting for real data |
| Notifications, privacy | Static | Switches are not saved. "Request deletion" does nothing |
| Help | Static | Contact details are not confirmed (section 8) |
| Profile | Real data | Invented numbers removed |
| Admin panel (`/admin`) | Screens built | Mock data, stored in the browser only |
| Admin / Clinical Reviewer roles | Working | `/admin` tested with mock mode off, using a real Admin and a real Clinical Reviewer. Signed-out users go to login; patients and guests go to chat |

## 5. Done since 26 December

**Supabase and login**

- Restored the project. Email and anonymous sign-in are on; email confirmation is off.
- Added the `profiles` migration to the repo. Users can read and change only their own row, and cannot write `national_id`.
- Applied the `profiles` and `user_roles` migrations to the live project and turned on the access token hook.
- Failed profile saves are now shown, and retrying works. Before, the account was created without a profile and the user was not told.
- Date of birth is saved as picked. It was being stored one day early in Saudi time.
- The login field now asks for an email only.

**Admin panel**

- Tested the real login with mock mode off.
- Admin actions now use the signed-in person's role. Before, a real reviewer could not approve or return content.
- With mock mode off, every admin screen shows a "Demo data" notice, because nothing is saved to a server yet. Don't give real staff access until the APIs are connected.

**UI**

- Removed all invented health data from profile, appointments and health records.
- Chat has a copy button and "New chat", and Arabic message bubbles line up with the screen edges.
- Moved all screen text into `messages/ar.json` and `messages/en.json`. Add new text there, never in the code.
- Added loading, empty and error states, a "page not found" screen and an error screen.
- `pnpm lint` reports 0 problems.

## 6. Armaan: what is left

- [ ] Test registration, guest mode and chat with real accounts.
- [ ] Check that a guest who registers gets the `patient` role straight away. The token may keep `guest` until it refreshes.
- [ ] Show Supabase error messages in Arabic. They still appear in English.
- [ ] Check the date of birth on the two older full accounts. It may be one day early.
- [ ] Save the notification and privacy switches, and make "Request deletion" work. Agree on where this is stored first.
- [ ] Fix the Help answer that says users can edit their diagnosis in Profile. They can't.
- [ ] **Consent screen** before the first chat. It is in the original scope but was never built. Confirm with the project lead before starting.
- [ ] **Forgot password** (postponed). It needs a request screen and a "set new password" screen. The second must open without a session, so add it to `PUBLIC_ROUTES` in `src/lib/supabase/middleware.ts` and `src/components/providers/auth-provider.tsx`, and to the redirect URLs in Supabase.

If email confirmation is ever turned on, registration will also need a "check your email" screen and another way to create the profile, because new users would have no session yet.

## 7. Ahmad: what is left

1. Check the login token and role in the backend, and protect `/chat`, which is open to anyone today. **Roles are ready, so this can start now.**
2. Build the services, articles, approval and user-role APIs.
3. Connect the admin panel and the article pages to them, by replacing the mock data inside `src/lib/api/admin.ts`. Please agree with Armaan before changing the types in `src/lib/admin/types.ts`. Once no demo data is left, remove `DemoDataNotice` from `src/components/admin/admin-screen.tsx` and `setSignedInActor` from `src/lib/admin/mock-session.ts` and `admin-guard.tsx`.
4. Add the chat rating API.
5. Start Phase 3: intent and risk classification, then the configurable safety-rules engine.

Content moves through: **Draft → In review → Published → Retired** (`draft`, `pending_approval`, `approved`, `retired` in the code). A reviewer can also return it to draft with a note. For now, admins can't approve and reviewers can't edit; the client has not confirmed this rule.

## 8. Waiting on the client

- Written confirmation that NAFATH is postponed.
- Whether error logging and the security review, both in the signed Phase 2 scope, are still wanted.
- Who approves content, and who the first real Admin and Clinical Reviewer are.
- Approved text for services, articles and consent.
- Help screen details: phone number, support email, clinic hours, and whether there really is a "licensed nursing support team".

## 9. Running the project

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

- **Never set `NEXT_PUBLIC_ADMIN_MOCK=true` in production.** It skips the admin login check.
- Never put the Supabase **service role** key in a `NEXT_PUBLIC_` variable or in the repo.

## 10. UI rules

- Mobile only. No tablet or desktop layouts.
- Build Arabic (default, RTL) and English together, and check both.
- Use the theme colours and existing components. Read `docs/DESIGN_SYSTEM.md` first.
- Base access on the user ID and role, never on the email address. This lets us add NAFATH later without changing roles or data.

## 11. More detail

| Document | Contents |
|---|---|
| `docs/ROLES_EXPLAINED.md` | What each role can do |
| `docs/PHASE2_IMPLEMENTATION_PLAN.md` | Full Phase 2 plan, written before NAFATH was postponed |
| `docs/PHASE2_TRACKER.md` | Task list from October. Where it differs, this document is newer |
| `supabase/README.md` | How to apply the SQL and enable roles |

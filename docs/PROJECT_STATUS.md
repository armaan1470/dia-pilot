# DiaPilot: Project Status and Work Split

> Updated: 29 December 2026 · Branch: `feat/phase2-phase3`
> For Armaan, who is finishing Phase 2, and Ahmad (backend and APIs).
>
> **Armaan: start with section 3.** It lists everything left in Phase 2. Section 5 lists what is already done, so you don't need to redo it.

## 1. Summary

- **Phase 1** (patient app) was demoed and the client approved it.
- **Phase 2** is the admin panel plus the roles behind it. The admin panel, chat and article page are now connected to the backend APIs. **This is built but not deployed.** What is left is in section 3.
- **Login works again.** The Supabase project was paused and has been restored.
- **Roles are live.** Every login token now contains `app_role`, and the new backend checks it.
- **NAFATH login is postponed** by the client. We keep the current email + password login.
- **Phase 3** has started. Safety rules, analytics and chat ratings are built and tested locally, but not deployed. The rules' wording is a draft that no doctor has approved. CI/CD and monitoring are left. See section 7.

## 2. Who does what

| Area | Owner |
|---|---|
| All screens and components, Arabic/English text, RTL | **Armaan** |
| Supabase: project, tables, security rules, login, registration, guest mode, roles | **Armaan** |
| Users API and article list | **Ahmad** (built) |
| Finishing Phase 2: real login test, release (section 3) | **Armaan** |
| NestJS backend (`diapilot-ai-service` repo): login checks, content and chat APIs | **Ahmad** (built) |
| Next.js API routes (`src/app/api/*`) and API clients (`src/lib/api/*`) | **Ahmad** (built) |
| Phase 3: safety engine, analytics, chat ratings (APIs and admin screens) | **Ahmad** |

If a screen needs data that has no API yet, agree on the fields first, then build it against mock data in `src/lib/mocks/`.

## 3. Armaan: what is left to finish Phase 2

Phase 2 only is on the two branches below. **`feat/phase2-phase3` in both repos has everything, Phase 2 and Phase 3 together.**

| Repo | Branch |
|---|---|
| `dia-pilot` (frontend) | `feat/admin-api-frontend`, which already includes your `backend-int` work |
| `diapilot-ai-service` (backend) | `feat/admin-api` |

Ask Ahmad for access to the backend repo and its env values. The backend `README.md` covers setup and lists every endpoint.

### 3.1 Test with real logins

So far the connected version was only tested with a stand-in login server.

1. In the backend `.env`, set `SUPABASE_URL` to our Supabase project. Without it, chat and admin answer 503.
2. Run `npm run migration:run`, then start the backend.
3. In the frontend, set `DIAPILOT_API_URL=http://127.0.0.1:3002` and `NEXT_PUBLIC_ADMIN_MOCK=false`.
4. Check each role:

- [ ] **Admin:** create an article, submit it, edit a published one, retire one.
- [ ] **Clinical Reviewer:** approve one item and return another with a note.
- [ ] **Patient and guest:** chat works, `/admin` is blocked, and only approved content is visible.
- [ ] **Signed out:** chat and admin are refused.

### 3.2 Staff accounts: built, needs the live key

Staff and patients are now separate accounts (31 December 2026). This replaces the Users screen.

- Patients register in the app and can never become staff. Staff are added by an admin under **Staff** and can only use the admin panel. Signing in on either login page takes them there.
- A new staff member gets a temporary password, which the admin passes on. It opens nothing until they choose their own.
- Removing someone, or changing their role, works at once: the backend checks the staff list on every admin request.
- Nobody can approve content they wrote or submitted, even after a change of role.
- Every change to staff is kept in a history.

To use it with the live project:

- [ ] Run `20261229000000_user_roles_service_access.sql` and then `20261231000000_staff_accounts.sql` in the Supabase SQL Editor.
- [ ] Set `SUPABASE_SERVICE_ROLE_KEY` in the **backend** environment only. **The whole admin panel now needs it**, not just this screen. It bypasses all row security, so never put it in the frontend or in git.
- [ ] Sign in as an admin, open Staff, add a test account, sign in with it, and remove it again.

### 3.3 Published articles for patients: done

The Documents screen lists published articles and opens them. The sample documents below them no longer look tappable, because there are no files behind them.

### 3.4 Release

Do this after 3.1 passes. **Keep this order**, and don't merge the backend to `main` early: if Render deploys it automatically, chat stops working on the live app.

1. Run the two Supabase files from 3.2, then set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` on Render.
2. Check Render's start command. The build creates `dist/src/main.js`; `npm run start:prod` now points to it.
3. Run the database migration on the live database.
4. Release the backend and frontend together, with `NEXT_PUBLIC_ADMIN_MOCK` off.
5. Check that the live services are approved. Patients only see approved items.

## 4. Current status

| Feature | Status | Notes |
|---|---|---|
| Splash, language, onboarding | Built | |
| Login | Working | Checked with a real account in both languages. "Forgot password" is postponed |
| Registration, guest mode | Built | Registration was checked with simulated Supabase replies; both still need a real run in the app |
| AI chat | Built, uses the real backend | Sends the login token. Has copy and "New chat". 👍 / 👎 are on the Phase 3 branch. Messages are lost on refresh |
| Services list and detail | Built, uses the real backend | Loading, error with retry, no results and not found are all handled |
| Documents (`/knowledge`, `/documents`) | Articles are real, files are samples | Lists published articles. The sample files can't be opened |
| Article detail (`/knowledge/[articleId]`) | Reads the articles API | Opened from the Documents screen |
| Appointments, health records | Empty states | Invented data removed; waiting for real data |
| Notifications, privacy | Static | Switches are not saved. "Request deletion" does nothing |
| Help | Static | Contact details are not confirmed (section 8) |
| Profile | Real data | Invented numbers removed |
| Safety rules (`/admin/safety`) | Built on the Phase 3 branch, not deployed | Create, edit, review, and try a message. Under **Content** in the admin panel |
| Analytics (`/admin/analytics`) | Built on the Phase 3 branch, not deployed | Usage, risk levels, topics, ratings, and recent high-risk messages without names or text |
| Admin panel (`/admin`) | Connected to the backend, not deployed | Services, articles, approval and staff use the API. All of it needs the service role key (3.2). The home page lists what each person has to do next. Lists have search, filters, sorting and pages of 10, all worked out in the browser, because the API returns every item at once |
| Admin / Clinical Reviewer roles | Working | `/admin` tested with mock mode off, using a real Admin and a real Clinical Reviewer. Signed-out users go to login; patients and guests go to chat; staff can't open the patient app |

## 5. Done since 26 December

**Backend and API connection (Ahmad)**

- The backend checks the login token and `app_role` on every protected endpoint. `/chat` now needs a login; guests can use it.
- Added APIs for services, articles, status counts and the review steps.
- Connected the admin panel, chat and the article page to them.
- Editing a published item makes a draft copy. Patients keep seeing the approved version until the edit is approved.
- Demo mode still works, so admin screens can be designed without a backend or login.
- Removed the temporary "Demo data" notice and the signed-in role workaround, because the panel now uses the real API.
- Fixed the backend `start:prod` command, which pointed to a file the build doesn't create.
- Tested in a browser with a stand-in login server, before your latest changes were merged in. Type check, lint, build and backend tests pass on the merged version.

**Supabase and login**

- Restored the project. Email and anonymous sign-in are on; email confirmation is off.
- Added the `profiles` migration to the repo. Users can read and change only their own row, and cannot write `national_id`.
- Applied the `profiles` and `user_roles` migrations to the live project and turned on the access token hook.
- Failed profile saves are now shown, and retrying works. Before, the account was created without a profile and the user was not told.
- Date of birth is saved as picked. It was being stored one day early in Saudi time.
- The login field now asks for an email only.

**Admin panel**

- Tested the real login with mock mode off.
- Don't give real staff access until section 3 is finished.

**UI**

- Removed all invented health data from profile, appointments and health records.
- Chat has a copy button and "New chat", and Arabic message bubbles line up with the screen edges.
- Moved all screen text into `messages/ar.json` and `messages/en.json`. Add new text there, never in the code.
- Added loading, empty and error states, a "page not found" screen and an error screen.
- `pnpm lint` reports 0 problems.

## 6. Armaan: other open items

These are app and login tasks outside the admin panel.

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

These are not needed to finish the admin panel.

- [ ] **Chat history**, if conversations should survive a refresh. Agree on the fields with Armaan.
- [ ] **Service details.** Location, working hours, contact and booking are empty for all 10 services. The text must come from the client; it can then be added in the admin panel.
- [ ] **Appointments and health records.** Tell Armaan if an API is planned.
- [ ] **Phase 3:** CI/CD (Dev, Staging, Production), then uptime and error monitoring.

### Phase 3 so far

| Repo | Branch | Built on |
|---|---|---|
| `dia-pilot` (frontend) | `feat/safety-frontend` | `feat/admin-api-frontend` |
| `diapilot-ai-service` (backend) | `feat/safety-engine` | `feat/admin-api` |

- [x] Every chat message gets a topic and a risk level: low, medium, high or emergency.
- [x] Safety rules either replace the AI's answer or add text after it. Known emergency phrases are answered without waiting for the AI.
- [x] Rules use the same review steps as articles: an admin writes, a Clinical Reviewer approves.
- [x] Built-in draft rules protect the chat until a rule with the same slug is published.
- [x] Chat ratings and the analytics screen.
- [ ] **A doctor must approve the rules' wording and the test messages** before real patients use this.

`feat/phase2-phase3` combines these with the finished Phase 2 work. **Release the two repos together, backend first.** The frontend needs the new endpoints, and the backend needs its new migration (`npm run migration:run`). `npm run safety:seed` adds the draft rules to the admin panel. This was tested with a stand-in login server, not real accounts.

**How content approval works:** Draft → In review → Published → Retired (`draft`, `pending_approval`, `approved`, `retired` in the code). A reviewer can also return it to draft with a note. For now, admins can't approve and reviewers can't edit; the client has not confirmed this rule.

## 8. Waiting on the client

- Written confirmation that NAFATH is postponed.
- Whether error logging and the security review, both in the signed Phase 2 scope, are still wanted.
- Who approves content, and who the first real Admin and Clinical Reviewer are.
- Whether admins may approve content and reviewers may edit it.
- Approved text for services, articles and consent.
- A doctor to approve the safety rules, and the emergency number to show (the app currently says 997).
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

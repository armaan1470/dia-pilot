# DiaPilot — Phase 2 Implementation Plan

> Status: Draft for team use · Created 2026-10-22
> Progress is tracked in `docs/PHASE2_TRACKER.md`. Update the tracker, not this file, as work moves.
> Related: `docs/DIAPILOT_CONTEXT_PHASE1.md`, `docs/DESIGN_SYSTEM.md`, `docs/PHASE2_NAFATH_IMPLEMENTATION.md`, backend repo `diapilot/ADMIN_TOOL_PHASE1_PLAN.md`, `DiaPilot_Final_SOW_Development_Requirements.docx`

---

## 1. Scope

Phase 2 per the SOW (4,000 SAR, 3–4 weeks*, *NAFATH timing depends on authority access):

| # | SOW item | Workstream |
|---|----------|------------|
| 1 | NAFATH SSO, replacing the Phase 1 email sign-in | WS3 |
| 2 | RBAC roles: Guest, Patient, Admin, Clinical Reviewer | WS1 |
| 3 | Basic backend error/exception logging (not a full audit trail) | WS4 |
| 4 | Security review and hardening of Phase 2 scope | WS5 |

**Carried over from Phase 1 (agreed internally):**

| # | Item | Workstream |
|---|------|------------|
| C1 | Basic admin panel: add / edit / remove services and articles | WS2 |
| C2 | Basic content status / review workflow | WS2 |
| C3 | Articles API (backend entity + endpoints), managed from the admin panel; replaces `lib/mocks/articles.ts` | WS2 |
| C4 | Consent capture + consent-version tracking | WS7 |
| C5 | Chat: copy response, rate response, start new conversation | WS7 |

The admin tool fits naturally here: its review workflow *is* the Admin → Clinical Reviewer split that RBAC defines, so building it after RBAC avoids building a throwaway "single admin" version first.

**Phase 1 items resolved internally (2026-10-22):**
- Tablet / desktop layouts — **not needed.** The app stays mobile-only.
- Email **OTP** — **skipped.** The current email + password sign-in stays as the temporary method until NAFATH replaces it.
- Articles API — **in scope** as C3 above.
- Staging deployment — **not doing** for now; it adds hosting cost. Client demos and acceptance run on production (or locally). Record the client's written agreement, since the SOW lists staging.
- Consent capture/versioning and chat copy/rate/new conversation — **we build them** in Phase 2 (C4, C5). No client confirmation needed.

**Out of scope (Phase 3):** intent/risk classification, configurable safety-rules engine, analytics dashboard, CI/CD, uptime monitoring, full audit trail.

---

## 2. Current baseline (as of 2026-10-22)

| Area | Frontend `dia-pilot` | Backend `diapilot` (NestJS) |
|------|----------------------|------------------------------|
| Auth | Supabase Auth: email + password (temporary, see D0), anonymous guest; `profiles.national_id` reserved; middleware guards routes | **None.** No guards on any endpoint |
| Roles | Only `is_guest` / `is_anonymous` | None |
| Services | Reads `/api/services` proxy | `GET /services`, `GET /services/:slug`; `approval_status` enum (`draft`, `pending_approval`, `approved`, `retired`); 10 services seeded as **draft** |
| Articles | Mock data only | No article entity |
| Chat | `/api/chat` proxy | `POST /chat` (open to anyone), conversations persisted |
| Knowledge | — | 213 chunks, all **draft** |
| Logging | — | Nest default logger only |
| Hardening | — | CORS only; no helmet, no rate limiting |

Two data stores: **Supabase** (auth users + `profiles`) and the backend's **PostgreSQL** (services, conversations, knowledge). RBAC must work across both.

---

## 3. Key architecture decisions

### D0. Email sign-in is temporary; nothing depends on it
- Email + password sign-in stays working until NAFATH is implemented and live. It is removed (or kept as a fallback, per Q-NAF-2) only after that.
- Roles, permissions, conversations, consent and admin access are keyed on the **internal user ID** (`auth.users.id`), never on email address, password, or the sign-in method.
- An account can have more than one way to sign in. When a user links NAFATH, the same user ID (and its role and history) carries over; turning off email sign-in later changes nothing else.
- No code checks `user.email`, the email domain, or the auth provider to decide access. Staff are made Admin / Clinical Reviewer by user ID, not by an email allow-list.

### D1. One source of roles, carried in the Supabase JWT
- Table `public.user_roles (user_id uuid pk → auth.users, role text check in ('patient','admin','clinical_reviewer'), granted_by, granted_at)` in Supabase. It is keyed only on `user_id` (D0).
- A Supabase **Custom Access Token Hook** adds `app_role` to the JWT.
- **Guest** is not stored — it is any session where `is_anonymous = true`.
- Never read roles from `user_metadata` (users can edit it themselves).

### D2. Backend verifies the Supabase JWT on every request
- NestJS `AuthGuard` verifies the token against the Supabase JWKS (`/auth/v1/.well-known/jwks.json`), then a `RolesGuard` + `@Roles()` decorator enforces the matrix.
- Next.js proxies (`/api/chat`, `/api/services`, new `/api/admin/*`) forward the user's access token as `Authorization: Bearer`.
- Public read endpoints stay public; `POST /chat` requires at least a guest session.

### D3. Admin lives inside the existing Next.js app at `/[locale]/admin`
- Guarded in middleware (role check from JWT) **and** in the backend (D2). The UI guard is only a convenience.
- No Figma exists for admin; we design it ourselves. It uses the existing app theme (design tokens, fonts, shadcn components, RTL/LTR) and the same mobile-only layout rules as the rest of the app.

### D4. NAFATH behind a provider interface
- `NafathProvider` interface with `requestLogin(nationalId)` and `checkStatus(transId)`. Ship a `MockNafathProvider` first so the full UI + session flow is built and tested while credentials are pending, then swap in `ElmNafathProvider`.
- Endpoint paths, headers and payloads in `PHASE2_NAFATH_IMPLEMENTATION.md` are **unverified** — implement against the official Elm/NIC documentation once received.
- **Session minting:** after NAFATH approves, server uses the service-role client to find/create the user, calls `auth.admin.generateLink({ type: 'magiclink' })`, then immediately `verifyOtp({ type: 'magiclink', token_hash })` on the SSR client so the session cookie is set server-side. (The existing doc's snippet generates a link but never sets a session.)
- Prefer the NAFATH callback (webhook) over polling if the integration supports it; keep polling as a fallback.
- Store the National ID as an HMAC hash (for lookup) + encrypted value only if the client needs to read it back (Q-NAF-6). Never log it.

### D5. Logging
- `nestjs-pino` (JSON logs) + a global exception filter that logs error, request ID, route, user ID (never National ID, message content, or tokens) and returns a safe error body.
- Request ID generated per request and returned in `x-request-id` so a support ticket can be matched to a log line.
- Where logs are stored/viewed depends on hosting (Q-OPS-1). Default: the hosting provider's log view (Render) with a documented retention.

---

## 4. RBAC matrix (draft — needs client sign-off, Q-RBAC-1)

| Capability | Guest | Patient | Clinical Reviewer | Admin |
|---|:-:|:-:|:-:|:-:|
| Browse services, articles, appointment info | ✓ | ✓ | ✓ | ✓ |
| AI chat | ✓ (limit? Q-RBAC-2) | ✓ | ✓ | ✓ |
| Saved chat history across devices | — | ✓ | ✓ | ✓ |
| Profile, language, consent management | — | ✓ | ✓ | ✓ |
| Access `/admin` | — | — | ✓ | ✓ |
| Create / edit drafts | — | — | ? (Q-RBAC-3) | ✓ |
| Submit draft for review | — | — | — | ✓ |
| Approve / return to draft | — | — | ✓ | ? (Q-RBAC-3) |
| Retire published content | — | — | — | ✓ |
| Grant / revoke roles | — | — | — | ✓ |
| View error logs | — | — | — | dev team only (Q-OPS-2) |

---

## 5. Workstreams

Repo key: **FE** = `dia-pilot`, **BE** = `diapilot`, **SB** = Supabase project.

### WS0 — Kickoff
1. Send client questions (§7) and collect answers in the tracker.
2. Agree in writing: admin carry-over is delivered in Phase 2 without changing Phase 2 price/timeline (or record the agreed change).
3. Get written agreement that staging is skipped.
4. Internal NAFATH research: how onboarding with Elm/NIC works, what the integration needs, and what we must request from the client. Output: the NAFATH client-requirements list (replaces the draft Q-NAF questions in §7).

### WS1 — RBAC foundation (do first; WS2 depends on it)
1. SB: `user_roles` table + RLS (only service role writes), custom access token hook, migration SQL committed to repo.
2. SB: RLS review on `profiles` (user reads/writes own row only; `national_id` not client-writable).
3. BE: `AuthModule` — JWKS verification guard, `@CurrentUser()`, `@Roles()` + `RolesGuard`, `@Public()` for open routes.
4. BE: protect `POST /chat` (guest or above); link conversations to `user_id`.
5. FE: forward access token from all `/api/*` proxies.
6. FE: expose `role` in `auth-store`; middleware blocks `/admin` for non-staff.
7. Admin role assignment: seed script for first admin (by user ID) + admin UI for granting roles (WS2).
8. Tests: guard unit tests; e2e — anonymous, patient, reviewer, admin against each protected route.
9. Provider-independence check (D0): no access decision reads email or auth provider; a test user who signs in by email keeps the same role after a (mock) NAFATH link.

### WS2 — Admin content tool (carry-over; detailed spec in backend `ADMIN_TOOL_PHASE1_PLAN.md`)
Backend
1. Services CRUD: create, update, retire, list (all statuses for staff), detail; DTO validation; unique slug.
2. Article entity + migration + DTOs; public `GET /articles`, `GET /articles/:slug` (approved only); staff CRUD. This is the only source of article content; the admin panel is how articles are created and changed.
3. State machine: `draft → pending_approval → approved → retired`, `pending_approval → draft` (returned with note). Reject illegal transitions. Bump `version` on publish; record `reviewed_by`, `reviewed_at`, `review_note`.
4. Role checks per §4 on every write/transition.

Frontend
5. `/[locale]/admin` shell (in-house design on the app theme): overview (counts by status), nav for Services, Articles, Users.
6. Services list (search, status filter) + bilingual edit form (AR and EN side by side or tabbed) + booking instructions/links.
7. Articles list + bilingual form (title, category, summary, body, reading time).
8. Preview in AR/RTL and EN/LTR using the real public components.
9. Workflow actions: submit, approve, return with note, retire — with confirm dialogs.
10. Users/roles screen (admin only).
11. Replace `lib/mocks/articles.ts` in knowledge pages with the articles API.
12. All labels in `messages/en.json` + `messages/ar.json`.

### WS3 — NAFATH SSO
Email sign-in keeps working throughout this workstream (D0).

1. Receive Elm/NIC docs + sandbox credentials (client dependency — blocks 6–7 only). Requirements list comes from WS0.4.
2. BE or FE route handlers (decide: keep in Next route handlers per existing doc, since session minting needs Supabase SSR cookies → **FE**): `POST /api/auth/nafath/request`, `GET /api/auth/nafath/status`, optional `POST /api/auth/nafath/callback`.
3. `NafathProvider` interface + `MockNafathProvider` (configurable approve/reject/timeout).
4. Server-side session minting (D4) + profile upsert from verified data (name AR/EN, DOB, gender).
5. UI: NAFATH button on login (design tokens + translation keys, official NAFATH logo asset), drawer with ID input → 2-digit code + countdown → success / rejected / expired / error states.
6. `ElmNafathProvider` against sandbox; then production credentials.
7. Account flows: guest → NAFATH upgrade (keep chat history), existing email user → link NAFATH (Q-NAF-3), profile "Link NAFATH" option.
8. Only after NAFATH is live in production: retire email sign-in or keep it as a fallback, per Q-NAF-2. Until then, do not remove or change it.
9. Rate limit request endpoint per IP and per National ID; ID format validation (10 digits, starts with 1 or 2).

### WS4 — Error / exception logging
1. BE: `nestjs-pino`, request ID middleware, global exception filter, redaction list (`authorization`, `cookie`, `nationalId`, `message`, `password`).
2. FE: shared server-side logger for route handlers (NAFATH, proxies) with the same redaction rules.
3. Log upstream failures (OpenRouter/OpenAI, NAFATH, Supabase) with provider + status, no payloads.
4. Document where logs are and how to search them (`docs/OPERATIONS.md`).

### WS5 — Security review & hardening
1. `helmet`, strict CORS origins per environment, `@nestjs/throttler` on chat and auth.
2. CSRF: same-site cookies + origin check on mutating Next route handlers.
3. Secrets: service-role key and NAFATH keys server-only; verify none in client bundle (`grep` build output).
4. Supabase RLS audit on every table; anonymous-user restrictions.
5. Dependency audit (`pnpm audit`, `npm audit`), fix highs/criticals.
6. PDPL checklist: data minimisation, National ID handling, privacy policy text updated for NAFATH data, data residency answer (Q-OPS-3).
7. Written findings report + fixes → deliverable for acceptance.

### WS7 — Consent & chat actions (Phase 1 carry-over)
Consent records are keyed on user ID (D0), so they survive the switch from email to NAFATH.

Consent
1. SB/BE: `consent_versions` (type, version, text AR/EN, published_at) and `user_consents` (user_id, type, version, accepted_at, locale). Records are append-only — never updated or deleted.
2. BE/FE: endpoint to read the current version and record acceptance.
3. FE: consent screen (terms + AI disclaimer) shown before first chat use, for guests and signed-in users.
4. FE: middleware/guard re-prompts when the user's accepted version is older than the current one.
5. FE: profile shows accepted version and date (profile "consent" item already in Phase 1 scope).
6. Initial consent text in AR/EN — we draft placeholder wording; replace with client/legal-approved text before go-live.

Chat actions
7. FE: copy button on each AI reply (clipboard + "copied" toast).
8. BE: `message_ratings` (message_id, user_id, rating up/down, optional comment, created_at); one rating per user per message, changeable. `POST /chat/messages/:id/rating`.
9. FE: 👍 / 👎 on each AI reply, wired to the endpoint. Ratings feed Phase 3 satisfaction metrics.
10. FE: "new conversation" action that starts a fresh `conversationId`.
11. Translation keys AR + EN for all of the above.

### WS6 — QA & acceptance
1. Test matrix: 4 roles × AR/EN × key journeys.
2. NAFATH tested end-to-end in the environment supplied by the client/authority.
3. Client demo on production (no staging — see §1), client review, fix in-scope defects.
4. Update READMEs (both repos) and handover docs.

---

## 6. Suggested order

```
Week 1  WS0 kickoff + questions out │ WS1 RBAC │ WS7 chat actions │ WS4 logging
Week 2  WS2 backend (CRUD, articles, workflow)  │ WS7 consent │ WS3.3–3.5 NAFATH mock flow
Week 3  WS2 frontend (admin UI, preview, roles) │ WS3.6–3.9 sandbox integration when credentials arrive
Week 4  WS5 security review + fixes │ WS6 QA, client demo, acceptance
```
NAFATH production go-live can slip past week 4 without blocking the other workstreams — it depends on the authority.

---

## 7. Client questions & dependencies

Keep answers in the tracker's *Client Questions* table.

**Commercial / scope**
- Q-GEN-1 Confirm admin panel + review workflow are delivered in Phase 2 with no change to Phase 2 price/timeline (or agree the change).
- Q-GEN-2 Confirm in writing that staging is skipped for cost. (Everything else from Phase 1 was settled internally — see §1.)
- Q-GEN-3 Client/legal-approved consent wording (terms + AI disclaimer) in AR and EN. Not a blocker — we build with placeholder text — but needed before go-live.

**NAFATH — on hold.** Not to be sent yet. These are drafts; the final list comes from the internal research in WS0.4.
- Q-NAF-1 Which legal entity holds (or will apply for) the NAFATH integration with Elm/NIC? Status of the application, expected sandbox date.
- Q-NAF-2 Does NAFATH fully replace email sign-in, or keep email for users without NAFATH (visitors, non-residents)? Does guest mode stay?
- Q-NAF-3 Existing email accounts: link to NAFATH on first sign-in, or start fresh?
- Q-NAF-4 Do staff (Admin / Clinical Reviewer) also sign in with NAFATH?
- Q-NAF-5 Provide: API documentation, sandbox APP-ID/APP-KEY, production credentials, callback URL whitelisting process, official logo/button guidelines.
- Q-NAF-6 Which verified fields may we store (name, DOB, gender, National ID)? Is a hashed National ID acceptable, or do they need the raw value?

**RBAC / admin**
- Q-RBAC-1 Sign off the RBAC matrix in §4.
- Q-RBAC-2 Should guests have chat limits (messages per day) or any restricted features?
- Q-RBAC-3 Can an Admin approve content, or only a Clinical Reviewer? Can reviewers edit text directly?
- Q-RBAC-4 Names/emails (or National IDs) of the first Admin and Clinical Reviewer accounts.
- Q-ADM-1 Final article fields and categories.
- Q-ADM-2 Should approved articles also feed the AI knowledge base (needs re-embedding on publish)?
- Q-ADM-3 Approved content: service operational fields (location, hours, contact, booking links/instructions), article content, and clinical approval of the 10 seeded services and 213 knowledge chunks (all currently draft).
- ~~Q-ADM-4 Admin design~~ — settled internally: no client design; we build it on the app theme.

**Operations / compliance**
- Q-OPS-1 Hosting for production: client-owned accounts for hosting, Supabase and the AI provider? (Currently backend on Render.) Who creates them?
- Q-OPS-2 Who needs access to error logs, and the required retention period?
- Q-OPS-3 Data residency: must data stay in KSA (affects Supabase/hosting choice)?
- Q-OPS-4 Any SDAIA / NCA ECC controls or third-party pen-test the security review must cover?

---

## 8. Phase 2 acceptance criteria (SOW + carry-over)

- NAFATH sign-in works end-to-end in the environment supplied by the client/authority.
- Roles and permissions are enforced per the signed-off matrix, in UI **and** API (direct API calls by unauthorised users are rejected), and do not depend on the sign-in method.
- Backend error logs are generated, redacted, and accessible to the agreed people.
- Security review findings within scope are fixed and documented.
- Admins can create, edit, preview, submit, approve, return and retire services and articles in both languages; public endpoints expose approved content only; article pages read from the articles API (no mock data).
- Users accept the current consent version before using chat; acceptance (user, version, time, locale) is stored and re-requested when the version changes.
- AI replies can be copied and rated; users can start a new conversation.
- No critical/blocking defect remains.

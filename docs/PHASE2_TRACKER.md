# DiaPilot — Phase 2 Tracker

> Plan and task details: `docs/PHASE2_IMPLEMENTATION_PLAN.md` (task IDs match its workstream numbering).
> Started: 2026-10-22 · Target: 3–4 weeks (NAFATH production depends on authority)

**How to update:** change the status, fill in the PR/commit, and add a line to the Change Log. Statuses: `todo` · `doing` · `blocked` · `review` · `done` · `dropped`.
Repo key: FE = `dia-pilot`, BE = `diapilot`, SB = Supabase.

## Summary

| Workstream | Done / Total | Status |
|---|:-:|---|
| WS0 Kickoff | 0 / 4 | todo |
| WS1 RBAC foundation | 0 / 9 | doing |
| WS2 Admin content tool | 0 / 12 | doing |
| WS3 NAFATH SSO | 0 / 9 | todo |
| WS4 Error logging | 0 / 4 | todo |
| WS5 Security review | 0 / 7 | todo |
| WS6 QA & acceptance | 0 / 4 | todo |
| WS7 Consent & chat actions | 0 / 11 | todo |

---

## WS0 — Kickoff

| ID | Task | Repo | Status | Owner | PR / Notes |
|---|---|---|---|---|---|
| 0.1 | Send client questions, record answers below | — | todo | | |
| 0.2 | Written agreement: admin carry-over in Phase 2 scope/price | — | todo | | Q-GEN-1 |
| 0.3 | Written OK to skip staging | — | todo | | Q-GEN-2 |
| 0.4 | Internal NAFATH research → client requirements list | — | doing | | replaces draft Q-NAF-* |

## WS1 — RBAC foundation

| ID | Task | Repo | Status | Owner | PR / Notes |
|---|---|---|---|---|---|
| 1.1 | `user_roles` table + RLS + custom access token hook (SQL in repo) | SB | review | | `supabase/migrations/20261022000000_user_roles.sql`; tested on local PG; apply in Supabase + enable hook |
| 1.2 | RLS audit on `profiles` | SB | todo | | |
| 1.3 | `AuthModule`: JWKS guard, `@CurrentUser`, `@Roles`, `@Public` | BE | todo | | |
| 1.4 | Protect `POST /chat`; link conversations to user | BE | todo | | |
| 1.5 | Forward access token from `/api/*` proxies | FE | todo | | |
| 1.6 | `role` in auth store; middleware guard for `/admin` | FE | review | | `useAppRole` hook (JWT `app_role`) + middleware/AdminGuard; untested against real Supabase until 1.1 is applied |
| 1.7 | First-admin seed script | BE/SB | todo | | needs Q-RBAC-4 |
| 1.8 | Guard unit tests + role e2e tests | BE | todo | | |
| 1.9 | Check that no access decision depends on email or sign-in method | FE/BE | todo | | plan D0 |

## WS2 — Admin content tool (Phase 1 carry-over)

| ID | Task | Repo | Status | Owner | PR / Notes |
|---|---|---|---|---|---|
| 2.1 | Services CRUD + validation + unique slug | BE | todo | | |
| 2.2 | Article entity, migration, public + staff endpoints | BE | todo | | needs Q-ADM-1 |
| 2.3 | Approval state machine, version, review note | BE | todo | | |
| 2.4 | Role checks on all writes/transitions | BE | todo | | needs Q-RBAC-3 |
| 2.5 | `/admin` shell + overview counts (in-house design, app theme) | FE | review | | on mock adapter (`NEXT_PUBLIC_ADMIN_MOCK=true`) |
| 2.6 | Services list + bilingual form | FE | review | | mock adapter `lib/api/admin.ts` |
| 2.7 | Articles list + bilingual form | FE | review | | mock adapter |
| 2.8 | AR/RTL + EN/LTR preview | FE | review | | uses real public views (`components/content/*`) |
| 2.9 | Workflow actions (submit/approve/return/retire) | FE | review | | mock adapter |
| 2.10 | Users & roles screen | FE | review | | mock adapter |
| 2.11 | Knowledge pages use articles API (remove mocks) | FE | todo | | |
| 2.12 | Admin translation keys AR + EN | FE | review | | `admin.*` namespace |

## WS3 — NAFATH SSO

| ID | Task | Repo | Status | Owner | PR / Notes |
|---|---|---|---|---|---|
| 3.1 | Receive Elm/NIC docs + sandbox credentials | client | blocked | | waits on 0.4 |
| 3.2 | Route handlers: request / status / callback | FE | todo | | |
| 3.3 | `NafathProvider` interface + mock provider | FE | todo | | |
| 3.4 | Server-side session minting + profile upsert | FE | todo | | |
| 3.5 | Login button + NAFATH drawer (all states) | FE | todo | | needs logo asset |
| 3.6 | Elm provider: sandbox → production | FE | blocked | | waits on 3.1 |
| 3.7 | Guest upgrade, email-account linking, profile "Link NAFATH" | FE | todo | | Q-NAF-3 |
| 3.8 | Retire / keep email sign-in — only after NAFATH is live | FE | todo | | Q-NAF-2; don't touch email login before |
| 3.9 | Rate limit + National ID validation | FE | todo | | |

## WS4 — Error / exception logging

| ID | Task | Repo | Status | Owner | PR / Notes |
|---|---|---|---|---|---|
| 4.1 | pino logger, request ID, global exception filter, redaction | BE | todo | | |
| 4.2 | Server logger for Next route handlers | FE | todo | | |
| 4.3 | Upstream provider failure logging | BE/FE | todo | | |
| 4.4 | `docs/OPERATIONS.md`: where logs are, retention | — | todo | | Q-OPS-1, Q-OPS-2 |

## WS5 — Security review & hardening

| ID | Task | Repo | Status | Owner | PR / Notes |
|---|---|---|---|---|---|
| 5.1 | helmet, CORS per env, throttler | BE | todo | | |
| 5.2 | CSRF / origin checks on mutating route handlers | FE | todo | | |
| 5.3 | Secrets audit (no server keys in client bundle) | FE/BE | todo | | |
| 5.4 | Supabase RLS audit, anonymous-user limits | SB | todo | | |
| 5.5 | Dependency audit, fix high/critical | FE/BE | todo | | |
| 5.6 | PDPL checklist + privacy policy update | FE | todo | | Q-OPS-3, Q-NAF-6 |
| 5.7 | Findings report + fixes | — | todo | | acceptance deliverable |

## WS6 — QA & acceptance

| ID | Task | Repo | Status | Owner | PR / Notes |
|---|---|---|---|---|---|
| 6.1 | Role × locale × journey test matrix | — | todo | | |
| 6.2 | NAFATH end-to-end in client/authority environment | — | blocked | | waits on 3.6 |
| 6.3 | Client demo (production, no staging) + review + defect fixes | — | todo | | Q-OPS-1 |
| 6.4 | Update READMEs + handover docs | FE/BE | todo | | |

## WS7 — Consent & chat actions (Phase 1 carry-over)

| ID | Task | Repo | Status | Owner | PR / Notes |
|---|---|---|---|---|---|
| 7.1 | `consent_versions` + `user_consents` tables (append-only) | SB/BE | todo | | |
| 7.2 | Read current version / record acceptance endpoint | BE/FE | todo | | |
| 7.3 | Consent screen before first chat (guest + signed-in) | FE | todo | | |
| 7.4 | Re-prompt when consent version changes | FE | todo | | |
| 7.5 | Accepted version + date shown in profile | FE | todo | | |
| 7.6 | Placeholder consent text AR/EN → swap for approved text | FE | todo | | Q-GEN-3 before go-live |
| 7.7 | Copy button on AI replies | FE | todo | | |
| 7.8 | `message_ratings` table + rating endpoint | BE | todo | | |
| 7.9 | 👍 / 👎 on AI replies | FE | todo | | |
| 7.10 | New conversation action | FE | todo | | |
| 7.11 | Translation keys AR + EN | FE | todo | | |

---

## Client questions

Full wording in plan §7.

| ID | Topic | Asked | Answer | Answered on |
|---|---|---|---|---|
| Q-GEN-1 | Admin carry-over scope/price | | | |
| Q-GEN-2 | Written OK to skip staging | | | |
| Q-GEN-3 | Approved consent wording AR/EN (before go-live) | | | |
| Q-NAF-* | NAFATH questions | on hold | Internal research first (0.4); final list replaces drafts in plan §7 | |
| Q-RBAC-1 | Sign off RBAC matrix | | | |
| Q-RBAC-2 | Guest chat limits | | | |
| Q-RBAC-3 | Who approves / who edits | | | |
| Q-RBAC-4 | First Admin + Reviewer accounts | | | |
| Q-ADM-1 | Article fields & categories | | | |
| Q-ADM-2 | Articles feed AI knowledge base? | | | |
| Q-ADM-3 | Approved content + clinical approval of seed data | | | |
| Q-OPS-1 | Hosting & account ownership | | | |
| Q-OPS-2 | Log access & retention | | | |
| Q-OPS-3 | KSA data residency | | | |
| Q-OPS-4 | SDAIA / NCA controls, pen-test | | | |

## Decisions

| Date | Decision | Why |
|---|---|---|
| 2026-10-22 | Admin panel + review workflow move from Phase 1 to Phase 2 | Depends on the Admin / Clinical Reviewer roles defined by Phase 2 RBAC |
| 2026-10-22 | No tablet / desktop layouts | App stays mobile-only |
| 2026-10-22 | Email OTP skipped; email + password stays as temporary sign-in | NAFATH replaces it in this phase |
| 2026-10-22 | Articles API built in Phase 2, managed from admin panel | Article pages must stop using mock data |
| 2026-10-22 | Admin panel designed in-house on the app theme | No client design exists |
| 2026-10-22 | No staging environment for now | Extra hosting cost; demos run on production |
| 2026-10-22 | Consent tracking + chat copy/rate/new conversation built in Phase 2 (WS7), no client confirmation | Phase 1 SOW items not yet built |
| 2026-10-22 | Email login stays until NAFATH is live; roles keyed on user ID, independent of sign-in method | Email login is temporary; switching to NAFATH must not affect roles or data |
| 2026-10-22 | Until Q-RBAC-3 is answered: admins don't approve, reviewers don't edit (`lib/admin/workflow.ts` flags) | Separation of duties by default; one-line switch |
| 2026-10-22 | Admin UI built first on a dev-only mock (`NEXT_PUBLIC_ADMIN_MOCK`), backend endpoints after | Client can review the admin UI before the API exists |

## Blockers

| Since | Blocker | Waiting on | Impact |
|---|---|---|---|
| 2026-10-22 | NAFATH requirements list, then credentials & documentation | Internal research (0.4), then client / Elm / NIC | 3.1, 3.6, 6.2 |

## Change log

| Date | Change |
|---|---|
| 2026-10-22 | Tracker created |
| 2026-10-22 | Recorded internal decisions (layouts, email OTP, articles API, admin design, email login until NAFATH); NAFATH questions on hold |
| 2026-10-22 | Staging dropped for cost; demo moved to production |
| 2026-10-22 | Added WS7 (consent, chat copy/rate/new conversation) |
| 2026-10-22 | 1.1 → review: `user_roles` + `custom_access_token_hook` migration added (`supabase/`); pending apply + hook enable in Supabase |
| 2026-10-22 | Admin UI (2.5–2.10, 2.12) + `/admin` guard (1.6) → review on mock data; open point: editing already-published content (plan state machine has no approved → draft) |

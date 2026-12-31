# DiaPilot — How Login & User Roles Work (Plain-English Guide)

> Snapshot: 2026-11-04. Explains what existed then and what Phase 2 adds. Sections 4 and 7 were
> updated on 2026-12-31, when staff and patients became separate accounts.
> Detailed tasks: `docs/PHASE2_IMPLEMENTATION_PLAN.md` and `docs/PHASE2_TRACKER.md`.

---

## 1. Where the code is right now

| Repo | What it is | Branch | State |
|---|---|---|---|
| `dia-pilot` | Frontend (Next.js app the user sees) | `backend-int` | All Phase 2 work (admin panel, roles) is here, **not committed yet** |
| `diapilot` | Backend (NestJS API + AI chat + database) | `main` | Clean. No Phase 2 work yet |

Other frontend branches (on GitHub only): `backend`, `ui`, `ui-implementation-a`.

---

## 2. The three pieces

```
 ┌──────────────────────┐      ┌──────────────────────┐      ┌──────────────────────┐
 │   FRONTEND           │      │   SUPABASE           │      │   BACKEND            │
 │   dia-pilot          │      │   (login service)    │      │   diapilot (NestJS)  │
 │                      │      │                      │      │                      │
 │ • Screens            │      │ • User accounts      │      │ • Services data      │
 │ • Admin panel        │◄────►│ • Passwords          │      │ • AI chat            │
 │ • Page guards        │      │ • Profiles           │      │ • Conversations      │
 │ • /api/* proxies ────┼──────┼──────────────────────┼─────►│ • Knowledge base     │
 └──────────────────────┘      │ • Roles (new)        │      └──────────────────────┘
                               └──────────────────────┘
```

- **Supabase** knows *who* the user is.
- **Backend** holds the *content* (services, chat, knowledge).
- **Frontend** shows screens and passes requests to the backend through small
  "proxy" routes (`/api/chat`, `/api/services`).

---

## 3. The "login pass" idea (JWT)

When someone logs in, Supabase gives the browser a **login pass** (technically a JWT
token). Think of it as a signed ID badge:

```
 ┌─────────────────────────────────┐
 │  LOGIN PASS (JWT)               │
 │  user id : 7f3a…                │
 │  guest?  : no                   │
 │  role    : admin      ◄── NEW   │
 │  expires : in 1 hour            │
 │  ✍ signed by Supabase           │
 └─────────────────────────────────┘
```

Nobody can change it without breaking the signature, so anyone who receives it
(frontend or backend) can trust what's written on it.

---

## 4. The four roles

| Role | Who | How we know |
|---|---|---|
| **Guest** | Using the app without an account | Pass says `guest? yes`. Nothing stored. *(Testing only — will be removed before production.)* |
| **Patient** | Any normal signed-up user | Default for everyone with an account |
| **Clinical Reviewer** | Medical staff who check content. Uses the admin panel only | Added by an admin; has a row in the `user_roles` table |
| **Admin** | Staff who manage content and other staff. Uses the admin panel only | Added by an admin; has a row in the `user_roles` table |

### How the role gets onto the pass

```
  User logs in
       │
       ▼
  Supabase creates the login pass
       │
       ▼
  Our "token hook" runs (a small database function)
       │
       ├── Is this a guest session? ──────────── yes ──► role = guest
       │
       ├── Is the user in the user_roles table? ─ yes ──► role = admin / clinical_reviewer
       │                                                 (or none, if their access was removed)
       │
       └── Otherwise ──────────────────────────────────► role = patient
       │
       ▼
  Pass is signed and sent to the browser (with the role on it)
```

Important rules:
- **Staff and patients are separate accounts.** A patient can never become staff, and staff can't use
  the patient app. Someone who is both needs two accounts with two emails.
- The backend checks the staff list on every admin request, so removing someone works at once.
- The role is tied to the **user ID**, never to email or login method. So when Nafath
  arrives later, the same person keeps the same role and history.
- Users **cannot** see or change the `user_roles` table. Only the server (with a secret
  key) can grant roles.

> ⚠ **Status:** this table + hook are written (`supabase/migrations/20261022000000_user_roles.sql`)
> but **not yet installed** in Supabase. Until then, every pass is missing the role.

---

## 5. What happens TODAY

```
            BROWSER                       FRONTEND                      BACKEND
   ┌───────────────────┐        ┌────────────────────────┐     ┌─────────────────────┐
   │ User logs in      │        │                        │     │                     │
   │ (email or guest)  │───────►│ Page guard (middleware)│     │                     │
   └───────────────────┘        │ • not logged in? →     │     │                     │
                                │   send to /login       │     │                     │
                                │ • /admin and not staff?│     │                     │
                                │   → send to /chat      │     │                     │
                                │                        │     │                     │
                                │ /api/chat proxy ───────┼────►│ POST /chat          │
                                │   (pass NOT forwarded) │     │ ✗ checks nothing    │
                                │                        │     │   anyone can call   │
                                └────────────────────────┘     └─────────────────────┘
```

So today:
- ✅ Frontend pages are protected (login required, `/admin` staff only).
- ❌ The backend trusts everyone. Someone could call the backend directly and skip
  the frontend's checks.
- ❌ The backend never sees who the user is, so chats aren't linked to a user.

---

## 6. The admin panel TODAY (mock mode)

The admin screens are built, but the backend endpoints for them don't exist yet. So the
panel runs on **fake data stored in the browser**, switched on with
`NEXT_PUBLIC_ADMIN_MOCK=true`.

```
   ┌────────────────────────────┐
   │ Admin panel screens        │
   │ (overview, services,       │
   │  articles, users)          │
   └─────────────┬──────────────┘
                 │ calls
                 ▼
   ┌────────────────────────────┐        ┌──────────────────────────┐
   │ src/lib/api/admin.ts       │  NOW   │ Fake data in browser     │
   │ (one file, one switch)     │───────►│ + fake "Admin"/"Reviewer"│
   │                            │        │   role picker            │
   │                            │ LATER  ┌──────────────────────────┐
   │                            │───────►│ Real backend /admin/*    │
   └────────────────────────────┘        └──────────────────────────┘
```

Swapping to the real backend only changes `src/lib/api/admin.ts`. The screens stay the same.

---

## 7. What each role can do

| Action | Guest | Patient | Reviewer | Admin |
|---|:-:|:-:|:-:|:-:|
| Browse services, articles in the app | ✓ | ✓ | — | — |
| AI chat | ✓ | ✓ | — | — |
| Profile, saved history | — | ✓ | — | — |
| Open admin panel | — | — | ✓ | ✓ |
| Create / edit drafts | — | — | ✗ * | ✓ |
| Send draft for review | — | — | — | ✓ |
| Approve / send back | — | — | ✓ | ✗ * |
| Retire published content | — | — | — | ✓ |
| Add / remove staff | — | — | — | ✓ |

\* Waiting for the client's answer. For now: *the person who writes is not the person who
approves.* Each is a one-line switch in `src/lib/admin/workflow.ts`
(`ADMIN_CAN_APPROVE`, `REVIEWER_CAN_EDIT`). Whatever the answer, the backend never lets someone
approve an item they worked on themselves.

### Content life cycle (services and articles)

```
                 Admin                 Reviewer               Admin
   ┌─────────┐  submit   ┌───────────┐ approve ┌──────────┐ retire ┌─────────┐
   │  DRAFT  │──────────►│  PENDING  │────────►│ APPROVED │───────►│ RETIRED │
   └─────────┘           │  REVIEW   │         │ (public) │        └─────────┘
        ▲                └─────┬─────┘         └──────────┘
        │   send back + note   │
        └──────────────────────┘
                Reviewer
```

Only **Approved** content is shown to patients.

---

## 8. What we're going to build (target)

```
            BROWSER                       FRONTEND                      BACKEND
   ┌───────────────────┐        ┌────────────────────────┐     ┌─────────────────────────┐
   │ User logs in      │        │ Page guard (same as    │     │ 1. CHECK THE PASS       │
   │ pass now carries  │───────►│ today, now with real   │     │    Is it really signed  │
   │ the ROLE          │        │ roles)                 │     │    by Supabase?         │
   └───────────────────┘        │                        │     │    no → 401 rejected    │
                                │ /api/* proxies ────────┼────►│                         │
                                │  ✅ forward the pass    │     │ 2. CHECK THE ROLE       │
                                │                        │     │    Allowed for this     │
                                │ Admin panel ───────────┼────►│    action?              │
                                │  (real data now)       │     │    no → 403 forbidden   │
                                └────────────────────────┘     │                         │
                                                               │ 3. DO THE WORK          │
                                                               │    services, articles,  │
                                                               │    chat (linked to user)│
                                                               └─────────────────────────┘
```

The **backend becomes the real gatekeeper.** The frontend checks are just there for a
nice experience (hiding buttons, redirecting).

### Build steps, in order

1. **Install the roles in Supabase:** run the SQL migration and turn on the token hook.
   Make the first admin.
2. **Frontend proxies forward the pass** to the backend.
3. **Backend checks the pass + role** on every request (Auth guard + Roles guard).
   Chat requires at least a logged-in session and is linked to the user.
4. **Backend admin endpoints:** create/edit/retire services, a new articles table, and the
   draft → review → approved workflow.
5. **Switch the admin panel from fake data to the real backend.** Article pages stop using
   mock data.
6. Then: chat copy/rate/new chat, consent, error logging, security hardening.

---

## 9. Where Nafath fits (later, if the client goes ahead)

Nafath is **just another way to log in.** Everything above stays the same.

```
   Email + password ──┐
                      ├──►  Supabase user (same user ID)  ──►  same pass, same role
   Nafath (later) ────┘
```

Because roles, chats, and consent are all tied to the **user ID** (not email), adding
Nafath doesn't change anything in sections 4–8.

---

## 10. Quick status

| Piece | Status |
|---|---|
| Roles table + token hook (SQL) | Written, not installed |
| Frontend `/admin` page guard | Written, untested with real roles |
| Admin panel screens | Built, running on fake data |
| Frontend forwards the pass to backend | Not started |
| Backend checks pass + role | Not started |
| Backend admin endpoints + articles | Not started |
| Nafath | Waiting on client |

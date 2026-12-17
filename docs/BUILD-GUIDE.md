# BUILD-GUIDE.md — How to build and establish the CBC School Management System

This guide tells you (1) what exists now, (2) what is missing, and (3) exactly how to establish each missing piece, in order.

---

## 1. What the scaffold gives you (verified)

The monorepo in this folder was built and checked on creation:

| Check | Result |
|---|---|
| `pnpm typecheck` (shared, api, web) | Pass |
| `pnpm test` | 367 tests pass (shared 20, api 178, web 115, site 54). API tests include DB-backed integration tests that run the real migrations in an in-process PostgreSQL (PGlite), no Docker needed |
| `pnpm lint` | Pass (0 warnings) |
| `pnpm build` | API bundle and web bundle build |
| Built API started and called | `GET /api/v1/health` → 200; `GET /api/v1/students` without token → 401 |
| Migrations | `0000` (identity, audit, academic skeleton) and `0001` (password resets) apply cleanly in the test database |
| Initial migration generated | `apps/api/drizzle/0000_*.sql` (11 tables) |

**Not verified here:** running against a real PostgreSQL server via Docker Compose (the tests use PGlite, which is real PostgreSQL compiled to WebAssembly, so behaviour should match), real email delivery (only a console mailer exists), and the web screens in a browser (they type-check, build and their navigation logic is unit-tested, but nobody has clicked through them). Do §3 first on your machine.

### What is implemented

- **Monorepo:** pnpm workspaces, strict TypeScript, ESLint, Prettier, CI workflow, PR template, Docker Compose (Postgres 16, Redis 7).
- **`packages/shared`:** role IDs, scope list, the full permission catalogue (`resource.action`), default role→permission grants, CBC defaults (8 performance levels, 7 competencies, 8 values), `scoreToLevel()` / `toPercent()` / `averagePoints()`, Zod schemas, shared API types.
- **`apps/api` (Express + TypeScript + Drizzle):**
  - Config validation, structured logging (pino, secrets redacted), request IDs, Helmet, CORS, error envelope per API spec.
  - Auth: login (bcrypt cost 12, lockout after 5 failures/15 min, timing-equalised unknown user), 15-min access JWT, rotating refresh tokens in an httpOnly cookie with reuse detection, logout, login rate limit, CSRF header check on cookie endpoints.
  - RBAC: `authenticate` loads *current* permissions from the DB on every request; `requirePermission()` is deny-by-default and exposes granted scopes.
  - Audit logging helper, `GET /me`, `GET /health`, `GET /health/ready`, and a reference `GET /students` route showing the module pattern.
  - **Password flows:** change password (signs out other devices), forgot/reset password (hashed single-use 30-minute tokens, same response for known and unknown accounts, rate limited), forced change for temporary passwords (enforced by the API, not just the UI).
  - **User admin:** list/search, create (one-time temporary password), edit, activate/deactivate (kills sessions immediately), admin password reset, role assignment. Guards: no self-deactivation, last Super Admin protected, only a Super Admin can grant SUPER_ADMIN.
  - **Role admin:** list with counts, view grants, edit a role's permissions and scopes (applies on the next request), create custom roles; Super Admin role is code-managed to prevent lock-out. Permission catalogue endpoint.
  - **Audit log viewer API:** filter by user, action, resource, date; old/new values; secrets never stored.
  - DB schema + migration for identity/RBAC/audit and a minimal academic skeleton; seed script (permissions, roles, default grants, first Super Admin).
- **`apps/web` (React + Vite + Tailwind):** login, forgot/reset/change password (including the forced-change screen), silent session restore, permission-driven sidebar, mobile drawer, `<Can>` component, **Users**, **Roles & permissions** (checkbox matrix with scope selector) and **Audit log** screens, small UI kit (Button, Field, Modal, Alert, Badge, Pager), placeholder pages for modules not built yet.
- **`docs/`:** all specifications plus this guide and ADRs.

---

## 1b. Public website (built)

`apps/site` is complete: 16 pages, window-dock navigation, motion system, gallery + lightbox, real enquiry forms wired to `POST /api/v1/public/enquiries` (validated, rate-limited, honeypot, stored, staff triage), SEO, sitemap, accessibility audit. It publishes **only confirmed facts**: everything else shows as "awaiting confirmation" in review mode and is hidden in production. Read `apps/site/README.md` and send `apps/site/CONTENT-NEEDED.md` to the school. No real browser was available, so visual and cross-browser checks are still to do.

## 2. Folder structure

```text
hsms/
├── package.json · pnpm-workspace.yaml · tsconfig.base.json · eslint.config.js
├── docker-compose.yml · .env.example · .github/ (CI, PR template)
├── docs/
│   ├── *.md                      specifications, BUILD-GUIDE.md
│   ├── design/                   UI/UX: playbook, experience map, families, design system, public site, QA checklist
│   └── adr/                      architecture decision records
├── packages/
│   └── shared/src/               roles, scopes, permissions, password policy, cbc, schemas (+ tests)
└── apps/
    ├── api/
    │   ├── drizzle/              generated SQL migrations (commit these)
    │   └── src/
    │       ├── server.ts · app.ts · router.ts · types.ts
    │       ├── config/ · db/ (schema, client, migrate, seed, seed-core)
    │       ├── middleware/       authenticate, permissions, validate, audit, error, requestId
    │       ├── utils/            errors, logger, password, mailer
    │       ├── test/             PGlite harness, mail capture
    │       └── modules/          one folder per feature
    │           ├── auth/ me/ health/ users/ roles/ audit-logs/ students/(stub)   ← implemented
    │           └── guardians/ staff/ academics/ curriculum/ assessments/ attendance/ report-forms/
    │               fees/ expenses/ admissions/ timetable/ assignments/ communication/ calendar/
    │               discipline/ boarding/ houses/ medical/ library/ transport/ inventory/ documents/
    │               website/ reports/                                              ← empty, to be built
    ├── web/src/                  AUTHENTICATED app: 19 role views from 7 families + 2 shells
    │   ├── app/                  App.tsx (router), auth/ (login, forgot, reset, change password), guards/, pages/
    │   ├── design-system/        tokens/ · primitives/ · components/ · patterns/ · icons/
    │   ├── shells/               AppShell (built) · MobileShell (to build)
    │   ├── experiences/          registry.ts (role → experience → family → shell), nav.ts
    │   ├── families/             console (built: users, roles, audit) · oversight · academic · desk · welfare · family · studio
    │   ├── features/             shared domain modules (learners, assessments, finance …)
    │   ├── i18n/ · lib/          strings · api client and auth context
    └── site/                     PUBLIC website (16 pages, Astro 7 + GSAP): see apps/site/README.md and CONTENT-NEEDED.md
```

When a module is built, it follows this shape:

```text
modules/<name>/
├── <name>.routes.ts     # HTTP only: guards, validation, envelope
├── <name>.service.ts    # business rules + SQL (applies scope here)
├── <name>.test.ts       # unit/integration tests
└── (schemas live in packages/shared so the web app reuses them)
```

---

## 3. Run it (first 30 minutes)

```bash
# prerequisites: Node 20+, pnpm 9 (corepack enable), Docker
cp .env.example .env            # then set JWT_SECRET and JWT_REFRESH_SECRET to long random strings
docker compose up -d            # Postgres + Redis
pnpm install
pnpm db:migrate                 # applies apps/api/drizzle/*.sql
pnpm db:seed                    # permissions, roles, default grants, first Super Admin
pnpm dev                        # web http://localhost:5173 · api http://localhost:4000
```

Generate secrets: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`

Verify it works end to end:
1. Open http://localhost:5173 and sign in with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`.
2. You should see the dashboard and only Dashboard + Settings in the sidebar (Super Admin has no learner/finance access by design).
3. `curl localhost:4000/api/v1/health/ready` → `{"status":"ready"}`.
4. Run `pnpm test`. All green.
5. The first sign-in forces you to choose a new password. Then try: Users → Add user (note the one-time temporary password), Roles & permissions, Audit log.

If `db:migrate` or `db:seed` fails, fix that before building anything else. Those two commands are the part this scaffold could not run for you.

---

## 4. What is missing

### 4.1 Code (everything beyond Phase 0 foundation)

| Area | Missing | Spec |
|---|---|---|
| Auth completion | 2FA (TOTP/OTP), parent account activation links, mail provider adapter | API §2, SECURITY §4 |
| Admin | school settings screen, backups (users, roles, permissions and audit viewer are done) | API §2, UI §5.13 |
| Academic setup | school profile, years/terms, school levels & grades, streams, pathways, departments, learning areas, strands, outcomes, class allocation | CBC §8, DB §3.2 |
| Learners & people | learners, guardians, staff, enrolments, imports, documents, promotion | DB §3.3 |
| Attendance | sessions + records, reports, absence notifications | DB §3.4 |
| CBC assessment | rating scales, score bands, assessments, targets, results, rubrics, competency/value ratings, review workflow, locking, flags, report forms (PDF) | CBC §3–§10, Addendum §5 |
| Parent/learner portal | child switcher, published results, attendance, fees, contact form | Addendum §6 |
| Finance | fee structures, invoices, payments, receipts, ledger, waivers, reports; then expenses/budgets | DB §3.6, Addendum §4 |
| Communication | announcements, messages, notifications (in-app → email → SMS), calendar | API §11 |
| Admissions | online applications, review workflow, convert to learner | Addendum §3 |
| Public website | CMS pages, news, gallery, events, contact form | Addendum §2 |
| Later modules | timetable, assignments, discipline, boarding, houses, medical, library, transport, inventory | Roadmap §7–8 |
| Platform | background jobs (BullMQ), file storage (S3/R2), PDF service, email/SMS adapters, backups | SECURITY §6, §13 |
| Frontend foundation | DataTable, toasts, error boundary, data fetching layer (TanStack Query), per-route permission guards, i18n setup | UI §4.1, §6 |
| Testing | CI run against Docker Postgres, extend the authorisation matrix per route, Playwright E2E | TESTING §7–8 |
| DevOps | CI DB job, staging/production deploy, monitoring, backups | DEPLOYMENT, SECURITY §13 |

### 4.2 Documentation gaps and inconsistencies

| # | Issue | Status |
|---|---|---|
| D1 | Permission names differed between `PERMISSIONS.md` and the API spec | **Done.** API spec uses catalogue keys; missing resources added to the catalogue; a test (`docs-sync.test.ts`) now fails if the spec names an unknown permission |
| D2 | Role lists differed; CBC roles missing | **Done.** `USER-ROLES.md` now has CBC Coordinator, Admissions Officer, Website Editor |
| D3 | `DATABASE-DESIGN.md` was marks-based | **Done.** §3.5 is the CBC design; admissions, expenses and website tables added; ERD updated |
| D4 | `USER-FLOWS.md` flows 5–6 were marks-based | **Done.** CBC flows, plus online application and expense approval |
| D5 | API spec assessment section was marks-based | **Done.** CBC curriculum, assessment, review, progress, report forms, admissions, expenses, website and public endpoints |
| D6 | UI spec lacked CBC screens and public site | **Done.** §5.14–5.23 |
| D7 | Security lacked public-form, applicant-data and photo-consent controls | **Done.** §10A |
| D8 | Testing lacked CBC, admissions and public-site cases | **Done** |
| D9 | Roadmap did not follow the principal's priority order | **Done** (revised-priority note, CBC sprints S5–S6, new Phase 3/4 items) |
| D10 | Deployment omitted Redis/worker, cookie rules, backups of files | **Done** |
| D11 | Terminology (learner vs student, assessment vs marks) | Decided: code and DB use `student`; the UI says "Learner" via i18n strings |
| D12 | `REQUIREMENTS.md` numbering overlaps across versions | **Open.** Treat `REQUIREMENTS.md` ids as the only source; renumber SRS items |
| D13 | Unknowns from the school (grade levels, report form, weighting, ranking, day/boarding) | **Open.** Resolve with the Principal using Addendum §10; build to the defaults meanwhile |

---

## 5. How to establish it: build order

Each step lists the work and its "done" test. Do them in order; don't start a step until the previous one is demoable.

### Phase 0 — Finish the foundation (≈ 1–2 weeks)

| ID | Task | Status |
|---|---|---|
| P0-1 | Apply migrations and seed on your machine (§3). | **You do this.** Not run against Docker Postgres here |
| P0-2 | Change password + forced-change screen | **Built and tested** |
| P0-3 | Forgot/reset password | **Built and tested.** Needs a real mail provider: implement `Mailer` in `apps/api/src/utils/mailer.ts` and call `setMailer()` in `server.ts` (Resend/Postmark/SES). Until then the reset link prints to the API console in development |
| P0-4 | Users + roles admin | **Built and tested** (API and screens) |
| P0-5 | Audit-log viewer | **Built and tested** |
| P0-6 | DB-backed integration tests | **Built.** PGlite + real migrations; auth, admin and matrix suites. Still to add: run the same suites against Docker Postgres in CI (service already defined) |
| P0-7 | Generated authorisation matrix | **Built** for the current routes (`authz-matrix.int.test.ts`). **Add each new route to its `ROUTES` list** |
| P0-8 | Web foundation: TanStack Query, DataTable, toasts, error boundary | **Partly done** (UI kit exists; data fetching is plain `fetch` hooks). Add TanStack Query and a DataTable component before the first big module |
| P0-9 | Husky + lint-staged, Dependabot, secret scanning | Open |
| P0-10 | Deploy staging (§7) and verify login in the cloud | Open |
| P0-11 | Two-factor authentication (TOTP) for Super Admin, Principal, Bursar, Academic Admin | Open. Schema columns exist (`twofa_enabled`, `twofa_secret_enc`); endpoints stubbed in a TODO |
| P0-12 | Browser walkthrough and Playwright smoke test of the new screens | Open. Nobody has clicked through the UI yet |

**Exit:** a user logs in, sees a menu limited by role, every request is logged and permission-checked, staging is live.

### Phase 1 — CBC academics (≈ 10–12 weeks)

Follow `ROADMAP.md` and `CBC-SPECIFICATION.md` §11, in this order. Each sprint is two weeks.

| Sprint | Build | Key tables (add to `schema.ts`) | Done when |
|---|---|---|---|
| S1 Setup | School profile; years & terms (one active); school levels & grades; streams/classes; pathways; departments; learning areas, strands, sub-strands (CSV import) | `school_levels`, `pathways`, `departments`, `learning_areas`, `strands`, `sub_strands`, `learning_outcomes`, `classes` | Admin configures a full school structure in the UI. |
| S1b CBC config | Rating scales, levels, score bands, competencies, values; seed defaults from `@hsms/shared` | `rating_scales`, `rating_levels`, `score_bands`, `competencies`, `values_catalogue` | Scales edit per grade band; defaults seeded; versioned for new terms. |
| S2 People | Staff records; class–learning-area–teacher allocation; accounts for staff | `staff`, `class_subjects` (allocations) | Teacher sees only allocated classes. |
| S3 Learners | Learner records, guardians, enrolment, subject selection, CSV import, documents, admission number generator | `students`, `guardians`, `student_guardians`, `enrolments`, `student_subjects`, `sequences` | Admit/import 500 learners; duplicates flagged. |
| S4 Attendance | Take attendance (mobile-first), reports, absence notification (in-app) | `attendance_sessions`, `attendance_records` | Teacher marks a class in ≤ 3 taps. |
| S5 Assessment | Assessments (mode level/marks/rubric), targets, result entry (grid + level picker), evidence upload, submit→review→approve→lock, unlock requests | `assessments`, `assessment_targets`, `assessment_results`, `rubrics`, `rubric_results`, `assessment_evidence`, `result_changes`, `assessment_reviews` | Full submit/review/lock flow with audit. |
| S6 Reporting | Term learning-area levels, competency/value ratings, support flags, progress profile, remarks + comment bank, report form PDF, approval, publish, parent notification | `term_learning_area_results`, `competency_ratings`, `value_ratings`, `learner_support_flags`, `report_forms`, `report_templates`, `comment_bank` | A class's report forms generate from the school's real template and match the school's manual results for a 100-learner sample. |
| Buffer | Principal/teacher dashboards, global search, exports, security pass | — | E1–E6 journeys pass. |

### Phase 2 — Parent portal and finance (≈ 6–8 weeks)

1. **Parent portal:** child switcher, published report forms, attendance, announcements, contact form. Guardian accounts activate via signed link + OTP.
2. **Finance:** fee categories/structures → invoices → payments (manual, idempotent) → receipts PDF → append-only ledger with reversals → waivers (Principal approves) → arrears/collection reports. Add expenses/budgets after.
3. Done when balances match the bursar's records to the shilling.

### Pilot → go-live → Phases 3–5

Pilot with real data for one term (UAT per `TESTING.md` §11), then go live at a term start. After that: public website + online admissions, timetable/assignments/communication, discipline/boarding/houses, library/transport/medical/inventory, then M-Pesa, SMS/WhatsApp, PWA.

---

## 6. Recipes you will repeat

### 6.1 Add a module (example: `academic-years`)

1. **Spec check:** find the FR ids and table definition in `REQUIREMENTS.md` / `DATABASE-DESIGN.md`. Check that the permission keys exist in `packages/shared/src/permissions.ts` (add and seed if not).
2. **Schema:** add tables to `apps/api/src/db/schema.ts`; run `pnpm db:generate`; read the generated SQL; run `pnpm db:migrate`. Commit the `drizzle/` files.
3. **Shared types:** add Zod schemas to `packages/shared/src/` (create/update inputs, list filters) and export them.
4. **Service:** `modules/academic-years/academic-years.service.ts` holds business rules and SQL. Wrap multi-step writes in `db.transaction`.
5. **Routes:** `academic-years.routes.ts`:
   ```ts
   router.post('/', requirePermission('academic.create'), validate(createYearSchema), async (req, res, next) => {
     try {
       const year = await service.create(req.principal!, req.body);
       await audit(req, { action: 'academic_year.create', resource: 'academic_year', resourceId: year.id, newValues: year });
       res.status(201).json({ data: year, meta: { request_id: req.requestId } });
     } catch (e) { next(e); }
   });
   ```
6. **Mount** in `router.ts`: `router.use('/academic-years', authed, academicYearsRouter);`
7. **Tests:** service rules (e.g. only one active year), route allowed/forbidden per role, validation errors.
8. **UI:** page under `apps/web/src/pages/`, add route and `nav.ts` entry with `anyOf` permissions; wrap actions in `<Can>`.
9. **Docs:** update API spec and DB design if anything changed. PR template checklist must be fully ticked.

### 6.2 Apply scope inside SQL (never filter after fetching)

```ts
// students.service.ts
export async function list(p: Principal, scopes: Scope[], q: ListQuery) {
  const filters: SQL[] = [isNull(students.deletedAt)];
  const scopeFilters: SQL[] = [];
  if (scopes.includes('SCHOOL') || scopes.includes('ACADEMIC')) scopeFilters.push(sql`true`);
  if (scopes.includes('ASSIGNED_CLASSES'))
    scopeFilters.push(inArray(enrolments.classId, teacherClassIds(p.userId)));   // subquery on class_subjects
  if (scopes.includes('OWN_CHILDREN'))
    scopeFilters.push(inArray(students.id, guardianChildIds(p.userId)));         // subquery on student_guardians
  if (scopes.includes('SELF')) scopeFilters.push(eq(students.userId, p.userId));
  filters.push(or(...scopeFilters)!);
  // ...apply q, pagination, return
}
```
Test every scope with a user who must NOT see a record (a different class, another family).

### 6.3 Publication gate (parents never see unpublished results)

Parent-facing queries must join on `status = 'published'` in SQL. Add a test per endpoint that an unpublished record returns nothing for `PARENT` and `STUDENT`.

### 6.4 Append-only tables

For `audit_logs`, `result_changes`, ledger tables: in production create a restricted DB role for the app that has `INSERT, SELECT` only on them. Add this in a migration (`REVOKE UPDATE, DELETE ...`) and test that an update fails.

### 6.5 Background jobs and PDFs

Add BullMQ (Redis is already in Compose) with a worker entry `apps/api/src/worker.ts`. Use jobs for report-form PDFs, bulk notifications and imports. API returns `202 { job_id }`; client polls `/jobs/:id`. Generate PDFs from HTML templates (Playwright/Puppeteer), store in object storage, return signed URLs.

### 6.6 File storage

Use an S3-compatible bucket (Cloudflare R2). Upload through presigned URLs; validate MIME/magic bytes and size; scan; store only keys in the `documents` table; download through a permission-checked endpoint that returns a ≤ 5-minute signed URL.

---

## 7. Deployment mapping (updates `DEPLOYMENT.md`)

| Piece | Where | Notes |
|---|---|---|
| Web (`apps/web`) | Vercel (build `pnpm --filter @hsms/web build`, output `apps/web/dist`) | Set `VITE_API_URL=/api/v1` |
| API (`apps/api`) | Railway/Render (build `pnpm --filter @hsms/api build`, start `node apps/api/dist/server.js`) | Needs `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `CORS_ORIGIN`, `NODE_ENV=production` |
| Database | Managed Postgres 16 with daily backups + PITR | Run `pnpm db:migrate` on each deploy (release command) |
| Redis | Managed Redis | Needed from the jobs/notifications step |
| Files | R2/S3 private bucket | Presigned URLs only |
| Public website | `apps/site` static build (`pnpm --filter @hsms/site build` → `dist/`) on any static host | Set `PUBLIC_SITE_URL`, `PUBLIC_API_URL`; add the site origin to API `CORS_ORIGIN` |

**Cookie gotcha (important):** the refresh cookie is `SameSite=Strict` and scoped to `/api/v1/auth`. That only works when the browser sees the API as the **same site** as the web app. Do one of:
- proxy `/api/*` from the web domain to the API (Vercel rewrite), so everything is same-origin (recommended); or
- host both under one parent domain (`app.school.ke` and `api.school.ke`) and set the cookie `domain` accordingly.

Without this, login succeeds but the session will not refresh.

Before production: complete `SECURITY.md` §16 and `DEPLOYMENT.md` §12 checklists, change every default secret, and run a restore test.

---

## 8. Decisions made in the scaffold (change if you disagree)

| Decision | Why | Alternative |
|---|---|---|
| Drizzle ORM | Pure TypeScript, no binary engine downloads, SQL-first migrations | Prisma |
| `bcryptjs` (cost 12) | Pure JS, no native build issues; meets SECURITY.md ("argon2id or bcrypt ≥ 12") | Switch to `argon2` when your host supports native modules |
| Express 4 | Most mature, widest middleware support | Fastify, Express 5 |
| tsup to bundle the API (inlines `@hsms/shared`) | Shared package is TS source | Compile shared to JS |
| Permissions loaded from DB on every request | Role changes and deactivation apply immediately | Cache with short TTL once measured |
| Permission names follow `PERMISSIONS.md` (`.view`) | It is the document in your repo | Rename in shared package + seed |
| Super Admin has no learner/finance/medical grants | Matches USER-ROLES.md restriction | Grant explicitly if the school wants it |
| Default role grants are a starting point | Must be reviewed with the Principal | — |

---

## 9. Your first week

| Day | Do |
|---|---|
| 1 | Create the Git repo, push this folder, run §3, confirm login works. Fix anything that fails. |
| 2 | Open the Principal meeting list (Addendum §10). Ask for the real report form and assessment calendar. |
| 3 | Resolve doc inconsistencies D1–D3 (permission names, roles, CBC database design). |
| 4 | Connect a mail provider (P0-3) and click through the new screens in a browser; fix what feels wrong (P0-12). |
| 5 | Deploy staging (P0-10) and start 2FA (P0-11). Create issues for every row in §5 so progress is visible. |

---

## 10. Definition of done (every feature)

- Requirement id(s) referenced; acceptance criteria met
- Permission and scope enforced **server-side** and tested (allowed and forbidden)
- Audit entry for sensitive actions
- Unit + integration tests; E2E for critical flows
- Works at 360 px and by keyboard
- API spec / DB design / permissions docs updated
- No secrets or real learner data in Git
- Demoed to a school champion

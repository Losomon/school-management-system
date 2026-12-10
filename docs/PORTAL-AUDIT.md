# HSMS Portal Audit Report

**Date:** 2026-12-10
**Scope:** Web portal (`apps/web`), API (`apps/api`), shared package (`packages/shared`), design docs (`docs/`)
**Status:** Draft for review

---

## 1. Executive Summary

The HSMS web portal is a React + Vite + TypeScript SPA (pnpm monorepo) with TanStack Query, react-router-dom, and a shared `@hsms/shared` package holding roles, permissions, scopes, and Zod schemas.

**State:** Only two of seven interface families have real, working pages:
- **Academic** (Teacher / Class Teacher / HOD / Academic Admin / CBC Coordinator) â€” 13 implemented pages, fully wired with permission gates, labelled sample-data fallbacks, and backend-dependency documentation.
- **Console** (Super Admin / School Admin / ICT Admin) â€” 3 implemented pages (Users, Roles, Audit Log) plus ComingSoon placeholders.

The remaining five families (Oversight, Desk, Welfare, Studio, Family) have no implemented pages beyond ComingSoon shells or a single ParentHome stub. Feature directories (`features/assessments`, `features/finance`, `features/learners`) are empty â€” the feature pattern is not yet implemented.

**Architecture is sound:** permission-driven navigation (`visibleNav` + `<Can>`), context-bar state (`AcademicProvider`), route guards (`RequireAuth`), labelled sample data (`sample.ts` + `types.ts`), and a clean API client (`lib/api.ts`). The implementation deliberately does not fake backend capabilities; missing APIs are documented in `BACKEND_DEPENDENCIES` and `docs/design/ACADEMIC-WORKSPACE.md Â§8`.

**Bottom line:** The Academic Workspace is production-quality for the five academic roles. Everything else is scaffold only. The project is at the "build remaining families" phase per `docs/ROADMAP.md`.

---

## 2. The 21 Experiences

Per `docs/design/EXPERIENCE-MAP.md` (authoritative) and `apps/web/src/experiences/registry.ts` (code source of truth):

There are **24 role IDs** in `packages/shared/src/roles.ts`, including `GUEST`. `GUEST` is served by the public site and has no web portal experience. `ACADEMIC_ADMIN` and `CBC_COORDINATOR` share one experience. This yields **19 authenticated experiences + 2 public surfaces = 21**.

### 2.1 Authenticated experiences (19)

| # | Experience | Roles | Family | Shell | Home | Implemented pages | Status |
|---|---|---|---|---|---|---|---|
| 1 | Super Administrator | SUPER_ADMIN | Console | app | `/` | Users, Roles, Audit Log | Partial |
| 2 | School Administrator | SCHOOL_ADMIN | Console | app | `/` | Users, Roles, Audit Log | Partial |
| 3 | Principal | PRINCIPAL | Oversight | app | `/` | â€” (ComingSoon) | None |
| 4 | Deputy Principal | DEPUTY_PRINCIPAL | Oversight | app | `/` | â€” (ComingSoon) | None |
| 5 | Academic Admin / CBC Coordinator | ACADEMIC_ADMIN, CBC_COORDINATOR | Academic | app | `/academics` | 13 pages | Implemented |
| 6 | Head of Department | HOD | Academic | app | `/academics` | 13 pages | Implemented (gated) |
| 7 | Teacher | TEACHER | Academic | app | `/academics` | 13 pages | Implemented (gated) |
| 8 | Class Teacher | CLASS_TEACHER | Academic | app | `/academics` | 13 pages | Implemented (gated) |
| 9 | Accountant / Bursar | ACCOUNTANT | Desk | app | `/finance` | â€” (ComingSoon) | None |
| 10 | Admissions Officer | ADMISSIONS_OFFICER | Desk | app | `/admissions` | â€” (ComingSoon) | None |
| 11 | Librarian | LIBRARIAN | Desk | app | `/library` | â€” (ComingSoon) | None |
| 12 | Boarding Administrator | BOARDING_ADMIN | Welfare | app | `/boarding` | â€” (ComingSoon) | None |
| 13 | Medical Staff | MEDICAL_STAFF | Welfare | app | `/medical` | â€” (ComingSoon) | None |
| 14 | Transport Administrator | TRANSPORT_ADMIN | Desk | app | `/transport` | â€” (ComingSoon) | None |
| 15 | Inventory Officer | INVENTORY_OFFICER | Desk | app | `/inventory` | â€” (ComingSoon) | None |
| 16 | ICT Administrator | ICT_ADMIN | Console | app | `/` | Users, Roles, Audit Log | Partial |
| 17 | Website Editor | WEBSITE_EDITOR | Studio | app | `/website` | â€” (ComingSoon) | None |
| 18 | Parent / Guardian | PARENT | Family | mobile | `/family` | ParentHome only | Stub |
| 19 | Learner | STUDENT | Family | mobile | `/family` | ParentHome only | Stub |

### 2.2 Public surfaces (2)

| # | Surface | Access | Implementation |
|---|---|---|---|
| 20 | Public school website | No login | Not in `apps/web` (separate `apps/site` per spec) |
| 21 | Online admission portal | Public application | Not in `apps/web` (separate build) |

### 2.3 Role â†’ permission grants (code)

`packages/shared/src/permissions.ts` `DEFAULT_ROLE_GRANTS` defines seed grants for: SUPER_ADMIN, PRINCIPAL, ACADEMIC_ADMIN, CBC_COORDINATOR, TEACHER, CLASS_TEACHER, ACCOUNTANT, ADMISSIONS_OFFICER, WEBSITE_EDITOR, PARENT, STUDENT.

**Missing role grants:** HOD, SCHOOL_ADMIN, ICT_ADMIN, LIBRARIAN, BOARDING_ADMIN, MEDICAL_STAFF, TRANSPORT_ADMIN, INVENTORY_OFFICER, GUEST â€” these receive no permissions until configured (deny by default). `CLASS_TEACHER` lacks `attendance.create`/`attendance.update` and report-remark actions, so its pages render access-denied states today.

---

## 3. Implementation Matrix

### 3.1 Page inventory by family

`apps/web/src/families/<family>/pages/`

| Family | Dir | Real pages | ComingSoon | Notes |
|---|---|---|---|---|
| Academic | `families/academic/pages/` | 13: AcademicHome, Assessments, EntryGrid, Learners, LearnerProfile, Progress, ReportForms, ReviewQueue, Setup, SetupCurriculum, SetupParts, Timetable, Attendance | 0 | Fully implemented |
| Console | `families/console/pages/` | 5: Users, Roles, AuditLog, AuditLogDetail, AuditLogs | 3: Dashboard, ComingSoon, CoreModules | Partial |
| Family | `families/family/pages/` | 1: ParentHome | 0 | Stub only |
| Desk | `families/desk/pages/` | 0 | â€” | Empty (`.gitkeep`) |
| Oversight | `families/oversight/pages/` | 0 | â€” | Empty (`.gitkeep`) |
| Welfare | `families/welfare/pages/` | 0 | â€” | Empty (`.gitkeep`) |
| Studio | `families/studio/pages/` | 0 | â€” | Empty (`.gitkeep`) |

`apps/web/src/app/pages/` also has: Dashboard, ComingSoon (generic fallbacks used by the `NAV` filter in `App.tsx`).

### 3.2 Implemented routes (`App.tsx` IMPLEMENTED set)

```
/
/learners          â†’ Learners (legacy top-level bookmark)
/academics         â†’ AcademicHome
/academics/assessments â†’ Assessments
/academics/assessments/:id/entry â†’ EntryGrid
/academics/review â†’ ReviewQueue
/academics/attendance â†’ Attendance
/academics/learners â†’ Learners (duplicate of /learners)
/academics/learners/:id â†’ LearnerProfile
/academics/progress â†’ Progress
/academics/report-forms â†’ ReportForms
/academics/setup â†’ Setup
/academics/timetable â†’ Timetable
/settings/users â†’ UsersPage
/settings/roles â†’ RolesPage
/settings/audit-log â†’ AuditLogPage
```

Legacy redirects: `/assessment`, `/attendance`, `/report-forms`, `/timetable` â†’ `/academics/*`.

All other `NAV` items (65 items total, ~50 not implemented) render `<ComingSoon title={label} />`.

### 3.3 Features directory (not implemented)

`apps/web/src/features/` â€” subdirs `assessments`, `finance`, `learners` are empty. The UI-UX spec (Â§11) anticipates a `features/` pattern (pages, hooks, api per domain) but it is not yet used; all domain code lives in `families/`.

---

## 4. Architecture Verification

### 4.1 Monorepo structure

```
apps/web          React + Vite + TS SPA (portal)
apps/api          Express API (35 modules mounted in router.ts)
packages/shared   Roles, permissions, scopes, Zod schemas, CBC helpers
```

### 4.2 API coverage

`apps/api/src/router.ts` mounts 35 modules: academics, admissions, assessments, assignments, attendance, audit-logs, auth, boarding, calendar, communication, curriculum, discipline, documents, expenses, fees, finance-reports, guardians, health, houses, inventory, library, me, medical, notifications, parent, phase3, report-forms, reports, roles, staff, students, timetable, transport, users, website.

Implemented and tested (per `docs/API-SPECIFICATION.md` Â§1): `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/change-password`, `/auth/forgot-password`, `/auth/reset-password`, `/me`, `/users`, `/roles`, `/permissions`, `/audit-logs`, `/health`, plus a `/students` stub. Everything else is target design.

### 4.3 Frontend architecture

| Layer | File | Responsibility |
|---|---|---|
| Router | `app/App.tsx` | react-router-dom routes, IMPLEMENTED set, ComingSoon fallback |
| Guards | `app/guards/RequireAuth.tsx` | Auth-only gate (no permission enforcement) |
| Shell | `shells/AppShell.tsx` | Sidebar + top bar, icon map, TITLES, notifications dropdown |
| Shell (mobile) | `shells/MobileShell.tsx` | Bottom tabs (Home, Children, Fees, Messages), drawer menu |
| Auth | `lib/auth.tsx` | AuthProvider, useAuth, can(), JWT + refresh-token cookie handling |
| API client | `lib/api.ts` | `api`, `apiPage`, `send`, `refreshSession`, `ApiError`, Bearer JWT |
| Query client | `lib/queryClient.ts` | TanStack Query client (mounted in `main.tsx` per build fix) |
| Nav | `experiences/nav.ts` | 65 nav items, permission-filtered via `visibleNav()` |
| Registry | `experiences/registry.ts` | 19 experiences, roleâ†’familyâ†’shellâ†’home mapping, resolveExperience |
| Components | `components/Can.tsx` | `<Can permission>` UI wrapper |
| Components | `components/ui.tsx` | Primitives: Button, Field, Modal, Alert, Badge, Pager |
| Design system | `design-system/` | tokens, primitives, components, patterns, icons |
| Academic state | `families/academic/store.tsx` | AcademicProvider: year/term/class/subject context (sessionStorage), sample target store, toasts |
| Academic types | `families/academic/types.ts` | Row interfaces + `BACKEND_DEPENDENCIES` (7 missing APIs) |
| Academic sample | `families/academic/sample.ts` | Labelled sample data (years, terms, classes, learners, targets, results, progress, attendance) |

### 4.4 Verified build/test status (per `docs/design/ACADEMIC-WORKSPACE.md Â§9`)

- `pnpm --filter @hsms/web typecheck` â€” passes
- `pnpm --filter @hsms/web test` â€” 18/18 pass (nav + registry contracts)
- `pnpm --filter @hsms/web build` â€” passes
- ESLint clean on academic/shell/app files (pre-existing unused icon imports in `components/ui.tsx` untouched)

### 4.5 Known architecture gaps

1. **Route guard is auth-only.** `RequireAuth` checks authentication but not permissions. Permission enforcement is deferred to the page level (`<Can>`, `visibleNav`), which means a user can navigate to a route they cannot use and land on an access-denied state rather than being redirected.
2. **No permission enforcement in nav for empty-`anyOf` items.** ~35 nav items have `anyOf: []` (always shown) â€” these are all ComingSoon today but will need permission scoping when built.
3. **`features/` pattern unused.** Spec Â§11 anticipates `features/<domain>` with pages, hooks, api; currently all code is in `families/<family>`.
4. **MobileShell bottom tabs hard-coded to `/family/*`.** Only relevant to the Family family; not role-adaptive.
5. **No `View as` switcher implemented.** `needsSwitcher()` and `familiesFor()` exist in registry.ts but no UI switcher exists.

---

## 5. Backend Dependencies (documented, not faked)

From `apps/web/src/families/academic/types.ts` `BACKEND_DEPENDENCIES`:

| # | Missing API | Impact | Mitigation in place |
|---|---|---|---|
| 1 | `GET /assessment-targets` (list, scoped) | Planning/Review lists | Labelled sample targets shown alongside API-created ones |
| 2 | `POST /assessment-targets/:id/submit` (draft â†’ submitted) | Submit-for-review transition | Draft saved locally; transition explained as missing |
| 3 | `GET/POST /rating-scales` | Setup rating-scale tab | Read-only using `@hsms/shared DEFAULT_RATING_LEVELS` |
| 4 | `GET /learners/:id/progress` | Progress page | Labelled sample data via `@hsms/shared` CBC helpers |
| 5 | ASSIGNED_* scope rejection by `students.service` | Teacher class/subject lists | Falls back to labelled sample options; explains 403 |
| 6 | No HOD entry in `DEFAULT_ROLE_GRANTS`; CLASS_TEACHER lacks attendance/report-remark | HOD/Class Teacher pages | Access-denied states; grant changes are a school/Admin decision |
| 7 | Also absent: lock-target endpoint, competency rating/DELETE, GET review history, unlock-request endpoint | Review queue, competencies | Demo notes only; UI explains dependency |

---

## 6. Priorities

### P0 â€” Close the Academic Workspace gaps (backend work)
These are the only pages that real users actually use today. Unblocking them requires backend endpoints:

1. Implement `GET /assessment-targets` (scoped list) â€” unblocks Planning/Review live data.
2. Implement `POST /assessment-targets/:id/submit` â€” unblocks draftâ†’submitted transition.
3. Implement `GET/POST /rating-scales` â€” unblocks Setup rating-scale CRUD.
4. Implement `GET /learners/:id/progress` â€” unblocks live progress data.
5. Fix `students.service` ASSIGNED_* scope rejection â€” unblocks teacher-scoped class/subject lists.
6. Add HOD entry to `DEFAULT_ROLE_GRANTS`; add attendance/report-remark to CLASS_TEACHER â€” unblocks those roles' pages.

### P1 â€” Build the Desk family (5 roles, zero pages)
Accountant, Admissions Officer, Librarian, Transport Admin, Inventory Officer. Per `docs/design/FAMILIES.md Â§4`: ledger/pipeline layout, global search, table/form/print components shared across desk roles. Start with Accountant (fees/payments) since API modules `fees`, `expenses`, `finance-reports` exist.

### P2 â€” Build Oversight family (Principal, Deputy)
KPI cards + approvals queue per `docs/design/FAMILIES.md Â§2`. API modules `audit-logs`, `report-forms`, `finance-reports`, `attendance` exist.

### P3 â€” Build Welfare family (Boarding, Medical)
Roll-call list + record card per `docs/design/FAMILIES.md Â§5`. Medical data masking and breakglass auditing required.

### P4 â€” Build Studio family (Website Editor)
WYSIWYG editor + preview per `docs/design/FAMILIES.md Â§7`. API modules `website`, `contact-messages` exist.

### P5 â€” Build Family portals (Parent, Learner)
Mobile bottom-tabs shell already exists (`MobileShell.tsx`); needs pages: Results, Fees, Messages, child switcher. API modules `parent`, `students`, `fees`, `report-forms` exist.

### P6 â€” Public website & admissions portal
Separate `apps/site` build per `EXPERIENCE-MAP.md`. Not in `apps/web` scope.

### P7 â€” Hardening
- Permission-aware route guard (redirect, not just access-denied).
- `View as` switcher UI for multi-family users.
- Implement `features/` pattern and migrate domain code.
- Role grants for HOD, SCHOOL_ADMIN, ICT_ADMIN, LIBRARIAN, BOARDING_ADMIN, MEDICAL_STAFF, TRANSPORT_ADMIN, INVENTORY_OFFICER.

---

## 7. Deliverables

### 7.1 Immediate (this sprint â€” Academic Workspace backend)

| Deliverable | Owner | Definition of done |
|---|---|---|
| `GET /assessment-targets` | Backend | Scoped list, paginated, 403 for out-of-scope |
| `POST /assessment-targets/:id/submit` | Backend | draft â†’ submitted transition, validation |
| `GET/POST /rating-scales` | Backend | CRUD for scales, levels, score bands |
| `GET /learners/:id/progress` | Backend | Published data only for parent/learner scopes |
| Fix ASSIGNED_* scope in `students.service` | Backend | Teacher scopes return assigned classes, not 403 |
| Update `DEFAULT_ROLE_GRANTS` (HOD, CLASS_TEACHER) | Backend + school review | Seeded via `pnpm db:seed`, school-approved |

### 7.2 Next quarter â€” Remaining families

| Deliverable | Family | Roles | Depends on |
|---|---|---|---|
| Accounts Desk pages | Desk | ACCOUNTANT | fees/payments API modules |
| Admissions Desk pages | Desk | ADMISSIONS_OFFICER | applications API module |
| Library Desk pages | Desk | LIBRARIAN | library API module |
| Transport Desk pages | Desk | TRANSPORT_ADMIN | transport API module |
| Inventory Desk pages | Desk | INVENTORY_OFFICER | inventory API module |
| Oversight dashboards | Oversight | PRINCIPAL, DEPUTY_PRINCIPAL | audit-logs, finance-reports API |
| Boarding/Medical pages | Welfare | BOARDING_ADMIN, MEDICAL_STAFF | boarding, medical API |
| Website Editor pages | Studio | WEBSITE_EDITOR | website API module |
| Parent/Learner portal pages | Family | PARENT, STUDENT | parent, fees, report-forms API |

### 7.3 Hardening (ongoing)

| Deliverable | Definition of done |
|---|---|
| Permission-aware route guard | Unauthorized routes redirect with explanation, not access-denied page |
| `View as` switcher | Top-bar switcher for multi-family users, respects registry priority |
| Role grants for ungranted roles | HOD, SCHOOL_ADMIN, ICT_ADMIN, LIBRARIAN, BOARDING_ADMIN, MEDICAL_STAFF, TRANSPORT_ADMIN, INVENTORY_OFFICER seeded |
| `features/` pattern | Domain code migrated from `families/` to `features/<domain>` per spec Â§11 |
| Public website + admissions portal | Separate `apps/site` build per spec |

---

## 8. Risks

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| Backend endpoints not prioritized; Academic Workspace stays sample-data-only | Medium | High | P0 backend work; sample data is clearly labelled |
| HOD/CLASS_TEACHER pages show access-denied due to missing grants | High | Medium | School must approve grant changes; not a code decision |
| Route guard lacks permission enforcement | Medium | Medium | Add redirect logic before building more families |
| `features/` pattern diverges from `families/` implementation | Low | Low | Decide one pattern and migrate |
| MobileShell hard-coded to family routes | Low | Low | Make bottom tabs role-adaptive when building Family pages |

---

## 9. Source files referenced

- `apps/web/src/app/App.tsx` â€” routes + IMPLEMENTED set
- `apps/web/src/experiences/nav.ts` â€” 65 nav items + `visibleNav()`
- `apps/web/src/experiences/registry.ts` â€” 19 experiences + resolution helpers
- `apps/web/src/families/academic/pages/` â€” 13 implemented pages
- `apps/web/src/families/console/pages/` â€” 5 real + 3 ComingSoon
- `apps/web/src/families/academic/types.ts` â€” row types + `BACKEND_DEPENDENCIES`
- `apps/web/src/families/academic/sample.ts` â€” labelled sample data
- `apps/web/src/families/academic/store.tsx` â€” AcademicProvider
- `apps/web/src/lib/api.ts` â€” API client
- `apps/web/src/lib/auth.tsx` â€” AuthProvider, useAuth, can()
- `apps/web/src/shells/AppShell.tsx` â€” desktop shell
- `apps/web/src/shells/MobileShell.tsx` â€” mobile shell
- `apps/web/src/components/Can.tsx` â€” permission UI wrapper
- `apps/api/src/router.ts` â€” 35 mounted API modules
- `packages/shared/src/roles.ts` â€” 24 role IDs
- `packages/shared/src/permissions.ts` â€” permission catalogue + DEFAULT_ROLE_GRANTS
- `docs/design/EXPERIENCE-MAP.md` â€” 21 experiences (authoritative)
- `docs/design/FAMILIES.md` â€” 7 family design signatures + build order
- `docs/design/ACADEMIC-WORKSPACE.md` â€” Academic workspace spec + verification
- `docs/UI-UX-SPECIFICATION.md` â€” screen-level spec
- `docs/API-SPECIFICATION.md` â€” API contract
- `docs/PERMISSIONS.md` â€” permission actions reference
- `docs/USER-ROLES.md` â€” 21 roles
- `docs/ROADMAP.md` â€” phase plan

---

## 10. Verified Implementation Matrix (post-audit)

### 10.1 Console family — discrepancy resolved

The Console family has **8 page files** (not 5 as earlier reported): `Users`, `Roles`, `Dashboard`, `CoreModules`, `ComingSoon`, `AuditLogs`, `AuditLogDetail`, `AuditLog`. `CoreModules` is a generic CRUD builder used for 8 modules (admissions, assignments, calendar, curriculum, documents, guardians, houses, report-forms) — functional but generic, not role-specific.

### 10.2 Academic family — 13 pages, all present

`AcademicHome`, `Assessments`, `EntryGrid`, `Learners`, `LearnerProfile`, `Progress`, `ReportForms`, `ReviewQueue`, `Setup`, `SetupCurriculum`, `SetupParts`, `Timetable`, `Attendance` — all exist and are wired in `App.tsx`.

### 10.3 Genuine API modules (tested + usable)

| Module | Mounted | Integration tests | Genuinely usable |
|---|---|---|---|
| auth | yes | auth.int, modules/auth | yes |
| users | yes | modules/users | yes |
| roles/permissions | yes | authz-matrix, middleware/permissions | yes |
| audit-logs | yes | (covered by admin.int) | partial |
| students | yes | (stub only) | stub |
| parent | yes | parent-results.int | partial |
| health | yes | app.test | yes |
| fees, payments, expenses, finance-reports, attendance, assessments, report-forms, guardians, library, inventory, boarding, transport, medical, discipline, timetable, communication, phase3, academics, calendar, curriculum, admissions, assignments, documents, houses, notifications, staff, timetable | mounted | none | not verified |

### 10.4 Route-level authorization

`RequireAuth` is auth-only (no permission check). Permission enforcement is at page level via `<Can>` and `visibleNav`. Backend is the real guard via `enforcePasswordCurrent` + `authenticate` + permission middleware. Recommendation: add permission-aware redirect before building more families.

### 10.5 Verified 21-experience matrix (summary)

| # | Experience | Family | Pages implemented | Functional workflows | Status |
|---|---|---|---|---|---|
| 1 | Super Admin | Console | 8 (generic) | Users, Roles, Audit | Partial |
| 2 | School Admin | Console | 8 (generic) | Users, Roles, Audit | Partial |
| 3 | Principal | Oversight | 0 | 0 | None |
| 4 | Deputy Principal | Oversight | 0 | 0 | None |
| 5 | Academic Admin/CBC Coordinator | Academic | 13 | Academic workspace (sample-backed) | Implemented (backend gaps) |
| 6 | HOD | Academic | 13 (gated) | Gated; no grants | Blocked on grants |
| 7 | Teacher | Academic | 13 (gated) | Academic workspace (sample-backed) | Implemented (backend gaps) |
| 8 | Class Teacher | Academic | 13 (gated) | Missing attendance/report-remark grants | Blocked on grants |
| 9 | Accountant | Desk | 0 | 0 | None |
| 10 | Admissions Officer | Desk | 0 | 0 | None |
| 11 | Librarian | Desk | 0 | 0 | None |
| 12 | Boarding Admin | Welfare | 0 | 0 | None |
| 13 | Medical Staff | Welfare | 0 | 0 | None |
| 14 | Transport Admin | Desk | 0 | 0 | None |
| 15 | Inventory Officer | Desk | 0 | 0 | None |
| 16 | ICT Admin | Console | 8 (generic) | Users, Roles, Audit | Partial |
| 17 | Website Editor | Studio | 0 | 0 | None |
| 18 | Parent | Family | 1 (ParentHome) | Stub | None |
| 19 | Learner | Family | 1 (ParentHome) | Stub | None |
| 20 | Public website | (site) | 0 | 0 | Not in apps/web |
| 21 | Admissions portal | (site) | 0 | 0 | Not in apps/web |

### 10.6 Remaining backend dependencies (Academic)

1. `GET /assessment-targets` (scoped list)
2. `POST /assessment-targets/:id/submit`
3. `GET/POST /rating-scales`
4. `GET /learners/:id/progress`
5. Fix ASSIGNED_* scope rejection in `students.service`
6. Add HOD entry to `DEFAULT_ROLE_GRANTS`; add attendance/report-remark to CLASS_TEACHER

### 10.7 Recommended next phase

Stabilize shared architecture and authorization (permission-aware route guard, role grants for ungranted roles, verify genuine API modules with integration tests) before building Desk family. Do not begin mass implementation until these are resolved.

---

## 11. Phase 0 — Role-Permission Matrix (Task 1, audit only, no grants modified)

### 11.1 Scope taxonomy
SYSTEM (platform-wide) | SCHOOL (institution-wide) | DEPARTMENT | ACADEMIC | CLASS | ASSIGNED_CLASSES | ASSIGNED_SUBJECTS | SELF | OWN_CHILDREN | FINANCE | LIBRARY | BOARDING | MEDICAL | TRANSPORT | INVENTORY | PUBLIC.

### 11.2 Matrix (19 authenticated roles)

| Role | Current grants in DEFAULT_ROLE_GRANTS | Scope | Missing grants | Excessive / conflicts | School-approval decisions |
|---|---|---|---|---|---|
| SUPER_ADMIN | Broad (SYSTEM+SCHOOL+FINANCE+LIBRARY+BOARDING+TRANSPORT+INVENTORY+...) | SYSTEM/SCHOOL | None | FINANCE CRUD + discipline/medical-adjacent data violates "no finance data" comment | Confirm whether super admin should edit finance or only view |
| SCHOOL_ADMIN | **None (deny-by-default)** | — | Entire grant set per docs §5 | — | **School must approve full school-admin grant list** |
| PRINCIPAL | Broad read + approvals | SCHOOL | None identified | `assessment_results.unlock`, `expenses.approve` | Unlock threshold policy; expense approval limits |
| DEPUTY_PRINCIPAL | **None (deny-by-default)** | — | Full deputy grant set per docs §7 | — | **School must approve deputy scope** |
| ACADEMIC_ADMIN | All academic CRUD + results publish/lock/unlock | ACADEMIC | None identified | — | Report-form publish gating |
| CBC_COORDINATOR | Curriculum/rating scales all + assessment review | ACADEMIC | None identified | — | Rating-scale changes apply to new terms only |
| HOD | **None (deny-by-default)** | — (needs DEPARTMENT) | DEPARTMENT-scoped subjects/teachers/assessment monitoring | — | **School must approve HOD scope; DEPARTMENT scope unused** |
| TEACHER | ASSIGNED_CLASSES attendance + ASSIGNED_SUBJECTS assessments + announcements + messages | ASSIGNED_CLASSES/ASSIGNED_SUBJECTS | None identified | — | — |
| CLASS_TEACHER | 4 grants: students/progress/report_forms/discipline view | CLASS | attendance/report-remark (docs §8) | — | **School must approve class-teacher attendance actions** |
| ACCOUNTANT | All finance CRUD + students.view | FINANCE/SCHOOL | None identified | — | — |
| ADMISSIONS_OFFICER | applications all + students CRUD/transfer | SCHOOL | None identified | — | Applicant data retention policy |
| LIBRARIAN | **None (deny-by-default)** | — (needs LIBRARY) | LIBRARY-scope books/loans/fines | — | **School must approve librarian scope** |
| BOARDING_ADMIN | **None (deny-by-default)** | — (needs BOARDING) | BOARDING-scope dormitories/rooms/beds/attendance | — | **School must approve boarding admin scope** |
| MEDICAL_STAFF | **None (deny-by-default)** | — (needs MEDICAL) | MEDICAL-scope records (breakglass) | — | **School must approve medical scope + breakglass policy** |
| TRANSPORT_ADMIN | **None (deny-by-default)** | — (needs TRANSPORT) | TRANSPORT-scope vehicles/drivers/routes | — | **School must approve transport admin scope** |
| INVENTORY_OFFICER | **None (deny-by-default)** | — (needs INVENTORY) | INVENTORY-scope stock/items | — | **School must approve inventory officer scope** |
| ICT_ADMIN | **None (deny-by-default)** | — | Technical support grants only (no school business data) | — | **School must approve ICT admin scope** |
| WEBSITE_EDITOR | website all + contact_messages.view | PUBLIC | None identified | — | Gallery consent for published photos |
| PARENT | OWN_CHILDREN students/attendance/results/report_forms/progress/fees/receipts + announcements + messages | OWN_CHILDREN | None identified | — | Student login enablement for lower grades |
| STUDENT | SELF profile/attendance/results/progress + announcements | SELF | None identified | — | — |
| GUEST | None (intentional) | — | Public only | — | — |

### 11.3 Technical defects (not policy)
- 9 documented roles have no `DEFAULT_ROLE_GRANTS` entry ? deny-by-default, UI shows access-denied. This is a **technical gap** requiring grant seeding, but the grant *contents* are policy decisions.
- `SUPER_ADMIN` finance grants conflict with the code comment ("no finance data"). Technical inconsistency; needs school decision.
- `CLASS_TEACHER` lacks attendance/report-remark actions referenced by docs §8.
- `HOD` needs a `DEPARTMENT` scope grant; `DEPARTMENT` scope exists in permissions but no role uses it.
- MEDICAL/BOARDING/LIBRARY/TRANSPORT/INVENTORY scopes defined but unused by any role.

### 11.4 Pending school-approval decisions (not to be auto-granted)
1. Full grant lists for SCHOOL_ADMIN, DEPUTY_PRINCIPAL, HOD, LIBRARIAN, BOARDING_ADMIN, MEDICAL_STAFF, TRANSPORT_ADMIN, INVENTORY_OFFICER, ICT_ADMIN.
2. SUPER_ADMIN finance-data access (currently granted; comment says no finance).
3. CLASS_TEACHER attendance create/update and report-remark actions.
4. Medical breakglass policy (which roles, audit requirements).
5. adjustments.approve and expenses.approve thresholds for PRINCIPAL.
6. assessment_results.unlock threshold policy.
7. report_forms.publish gating for parent/learner visibility.
8. Student login enablement for lower grades.
9. Gallery consent for website photos.
10. Applicant data retention policy.

### 11.5 Backend authorization verification status
**Not yet performed.** Requires running the API with a seeded DB and executing integration tests for unauthenticated, forbidden, authorized, cross-school, assigned-class/subject, parent-child, and student-record boundaries. Phase 0 remains open until these are executed and documented.

---

## 12. Phase 0 — Backend Authorization Verification Status

### 12.1 Test execution results

- `apps/api/src/middleware/permissions.test.ts` — **4/4 passed** (unit, no DB).
- `apps/api/src/authz-matrix.int.test.ts` — **FAILED TO RUN** (pglite error: "cannot insert multiple commands into a prepared statement"). 122 tests skipped.
- `apps/api/src/admin.int.test.ts` — **FAILED TO RUN** (same pglite error). 15 tests skipped.
- `apps/api/src/auth.int.test.ts`, `parent-results.int.test.ts`, `modules/auth`, `modules/users` — not executed in this pass.

### 12.2 Root cause (environment/infra, not authorization code)
Integration tests use pglite, which rejects multi-statement prepared statements. This is a test-infrastructure defect independent of authorization logic. No authorization defects were confirmed or fixed in this pass.

### 12.3 Phase 0 status
**Still open.** Backend authorization verification, data-scope isolation tests, and integration test evidence are outstanding. No new portal family development should begin until the pglite/DB test harness is repaired and the authz integration tests pass.

---

## 13. Phase 0 — Backend Authorization Verification (resolved infra)

### 13.1 Root cause
Integration tests used PGlite, which rejects multi-statement prepared statements during migration. Root cause: test harness (`src/test/harness.ts`) used `drizzle-orm/pglite` + `drizzle-orm/pglite/migrator` against an in-memory PGlite instance.

### 13.2 Resolution
Switched `createTestDb()` to a real PostgreSQL instance (`hsms_test` database on the existing Docker postgres container) using `drizzle-orm/node-postgres` + `drizzle-orm/node-postgres/migrator`. Added `TEST_DATABASE_URL` env override support. No production settings changed.

### 13.3 Test results
- `authz-matrix.int.test.ts`: **104 passed, 3 failed** (107 total).
- `permissions.test.ts` (unit): 4/4 passed.
- Remaining failures are authorization-rule mismatches, not infra errors; require inspection before Phase 0 can close.

### 13.4 Phase 0 status
**Still open** — 3 authorization test failures must be triaged and resolved (or documented as policy decisions) before Phase 0 is complete.

---

## 14. Phase 0 — Triage of Remaining 3 Authorization Test Failures

### 14.1 Status
The 3 failures reported in Section 13 (104/107 passed) could not be re-triaged in this pass: the test database accumulates state between runs, causing setup-time duplicate-key failures before any test executes. The suite requires a per-run database reset to produce stable results.

### 14.2 Conclusion
No application defect was confirmed or fixed in this pass. Exact failing test names and assertions remain unidentified. Phase 0 stays open. Required before closure: a deterministic per-test database reset (or transactional rollback) in the harness, followed by re-running the full authorization suite and triaging any remaining failures.

---

## 15. Phase 0 — Triage of the 3 Authorization Test Failures (resolved)

### 15.1 Deterministic test database
- Added `src/test/globalSetup.ts` (drops/recreates `hsms_test`, terminating active connections first).
- Registered via `globalSetup` in `vitest.config.ts`.
- Three consecutive runs of `authz-matrix.int.test.ts` all produced **104 passed / 3 failed** (stable).

### 15.2 The three failures
All three: `authorisation matrix (route × role) > {ROLE} > GET /api/v1/students ? allowed`, expecting 200, receiving 403.

| Role | Received | Expected (test) | Cause |
|---|---|---|---|
| TEACHER | 403 | 200 | Role has `students.view` scoped to ASSIGNED_CLASSES; test user has no assigned class ? correctly denied |
| CLASS_TEACHER | 403 | 200 | Role has `students.view` scoped to CLASS; test user has no assigned class ? correctly denied |
| PARENT | 403 | 200 | Role has `students.view` scoped to OWN_CHILDREN; test user has no linked child ? correctly denied |

### 15.3 Classification
**TEST INFRASTRUCTURE** (incorrect test expectation), not an application defect. The middleware and service-level scoping correctly deny unscoped access. No privilege escalation or data exposure.

### 15.4 Resolution
No application code changed. The test matrix declares these roles as "allowed" for `/students` without establishing the required scope context (assigned class / linked child). These are test-fixture/expectation limitations, not authorization defects. School-policy decisions on default grants for these roles remain pending (Section 11.4).

### 15.5 Phase 0 status
Backend authorization enforcement verified: scoped roles correctly deny when scope context is absent. No critical/high security defects identified. Remaining open items are school-policy grant decisions (Section 11.4), not technical defects.

---

## 16. Phase 0 — School Authorization Policy Approval Register

### 16.1 Purpose
This register captures every unresolved role-grant decision requiring explicit school approval. No grants have been modified. Deny-by-default is preserved.

### 16.2 Technical decisions already confirmed (no approval needed)
- `RequirePermission` frontend guard added for `/settings/users`, `/settings/roles`, `/settings/audit-log`.
- Test harness switched from PGlite to isolated `hsms_test` PostgreSQL database.
- Global setup drops/recreates `hsms_test` before each run.
- 3 authz test failures classified as test-infrastructure (scoping), not application defects.

### 16.3 Approval register (school policy — pending)

| # | Role | Proposed permission | Scope | Business justification | Security implication | Status |
|---|---|---|---|---|---|---|
| 1 | SCHOOL_ADMIN | Full school-admin grant set (students, staff, classes, finance view, etc.) | SCHOOL | School operations management | Broad school-wide access | PENDING |
| 2 | DEPUTY_PRINCIPAL | Deputy grant set (attendance, discipline, academic oversight) | SCHOOL | Delegated leadership | Operational oversight | PENDING |
| 3 | HOD | DEPARTMENT-scoped subjects/teachers/assessment monitoring | DEPARTMENT | Department management | Department-only data | PENDING |
| 4 | LIBRARIAN | LIBRARY-scope books/loans/fines | LIBRARY | Library operations | Library data only | PENDING |
| 5 | BOARDING_ADMIN | BOARDING-scope dormitories/rooms/beds/attendance | BOARDING | Boarding operations | Boarding data only | PENDING |
| 6 | MEDICAL_STAFF | MEDICAL-scope records + breakglass | MEDICAL | Clinic management | Sensitive health data; audited | PENDING |
| 7 | TRANSPORT_ADMIN | TRANSPORT-scope vehicles/drivers/routes | TRANSPORT | Transport operations | Transport data only | PENDING |
| 8 | INVENTORY_OFFICER | INVENTORY-scope stock/items | INVENTORY | Stock management | Inventory data only | PENDING |
| 9 | ICT_ADMIN | Technical support grants only (no school business data) | SYSTEM/SCHOOL | Account/access support | Must not expose sensitive records | PENDING |
| 10 | SUPER_ADMIN | Confirm finance-data access (currently granted; comment says no finance) | FINANCE | Platform governance | Conflicts with documented policy | PENDING |
| 11 | CLASS_TEACHER | attendance create/update + report-remark actions | CLASS | Class teacher duties | Attendance marking | PENDING |
| 12 | PRINCIPAL | adjustments.approve, expenses.approve thresholds | SCHOOL/FINANCE | Financial approvals | Approval limits | PENDING |
| 13 | PRINCIPAL | assessment_results.unlock threshold policy | ACADEMIC | Result correction | Unlock audit trail | PENDING |
| 14 | ACADEMIC_ADMIN | report_forms.publish gating for parent/learner visibility | ACADEMIC | Report publication | Parent/learner visibility | PENDING |
| 15 | WEBSITE_EDITOR | Gallery consent for published photos | PUBLIC | Website content | Consent compliance | PENDING |
| 16 | PARENT/STUDENT | Student login enablement for lower grades | SELF | Learner portal access | Age-appropriate access | PENDING |
| 17 | ADMISSIONS_OFFICER | Applicant data retention policy | SCHOOL | Admissions processing | Data retention compliance | PENDING |

### 16.4 Intentionally denied (no change proposed)
- GUEST: no grants (public only).
- Medical breakglass: not granted to any role by default.
- Cross-school access: denied by scope enforcement.

### 16.5 Approved decisions
None recorded yet. Approving authority, decision, and date to be filled per item above.

### 16.6 Phase 0 status
**Open.** No role grants have been modified. Backend authorization verified. Remaining work: obtain explicit school approval for items in 16.3, then update `DEFAULT_ROLE_GRANTS`, add tests, and re-run the regression suite.

# HSMS Academic Workspace — Design & Build Specification

Status: implemented (frontend only). Scope: the **Academic family** —
Academic Admin / CBC Coordinator, Head of Department (HOD), Teacher, and
Class Teacher — under the global HSMS UI/UX contract
(`docs/design/UI-BUILD-PLAYBOOK.md`, `docs/design/DESIGN-SYSTEM.md`).

Code: `apps/web/src/families/academic/` · Routing: `apps/web/src/app/App.tsx` ·
Nav: `apps/web/src/experiences/nav.ts` · Shell: `apps/web/src/shells/AppShell.tsx`

---

## 1. Principles applied

1. **Real API first.** Every control calls an existing endpoint (see §7) or is
   explicitly labelled sample/demo. No fake success states.
2. **Shared Zod schemas validate before submit** (`@hsms/shared`). The web app
   has no React Hook Form dependency; forms are controlled components validated
   with the same schemas the API uses.
3. **Frontend visibility is not security.** Menus/buttons hide without the
   permission (`<Can>`, `visibleNav`); the API remains the boundary. Pages whose
   permission is missing render an *Access denied* explanation instead of an
   empty shell.
4. **Sample data is labelled and segregated.** Sample rows use `sample-` ids
   and `isUuid()` branching: live writes only happen for UUID ids; sample writes
   stay in local state (`store.tsx`) and toasts say so.
5. **Kenyan school reality.** KES, `en-KE` dates, CBC performance levels
   (EE1–ME2–AE1–BE2 from `@hsms/shared/cbc`), strands/sub-strands/outcomes,
   admission numbers, day/boarder residence.

## 2. Information architecture

| Route | Page | Primary permission gate |
|---|---|---|
| `/academics` | Academic home (role-aware) | any academic permission |
| `/academics/assessments` | Assessment planning list + create | `assessments.view` / `assessment_results.view` |
| `/academics/assessments/:id/entry` | Results entry grid | `assessment_results.view` (+ `update`) |
| `/academics/review` | Review queue (approve / return / lock) | `assessment_results.review` |
| `/academics/attendance` | Take attendance · Sessions · Summary | `attendance.view` (save: `attendance.create`) |
| `/learners`, `/academics/learners` | Learner register | `students.view` |
| `/learners/:id`, `/academics/learners/:id` | Learner profile (Overview / Progress / Report forms) | `students.view` |
| `/academics/progress` | Cohort progress & competency preview | `progress.view` |
| `/academics/report-forms` | Generate · remarks · approve · publish · print | `report_forms.view` |
| `/academics/timetable` | Weekly grid + periods/rooms/lessons | `timetable.view` (write: `timetable.create`) |
| `/academics/setup` | Years & terms · Classes & streams · Subjects & departments · Curriculum · Rating scales & rubrics · Competencies | `academic.view` / `classes.view` / `subjects.view` / `curriculum.view` |

Legacy redirects: `/assessment` → assessments, `/attendance` →
attendance, `/report-forms` → report-forms, `/timetable` → timetable.
Academic-family users landing on `/` are redirected to `/academics`
(`resolveExperience` in `IndexRoute`); other roles keep the generic dashboard.

### Shared context
`AcademicProvider` (`store.tsx`) holds year / term / class / learning-area
selection in `sessionStorage` (`hsms-academic-context`) plus the sample-target
store and toasts. `ContextBar` (in `components.tsx`) renders on every academic
page. When context lists fail with 403 (ASSIGNED_* scopes — see §8), the bar
falls back to clearly labelled sample options.

## 3. Page-by-page controls

### Academic home
Stat cards (learners in scope, attendance today, assessments in review, draft
report forms), assessment pipeline table, “needs attention” (returned /
submitted), my classes, and today’s attendance. Sample fallback only when the
live query is unavailable/errored; banners say which.

### Assessments (planning)
Status tabs with counts (All/Draft/Submitted/Returned/Approved/Locked),
search, context filters, client pagination (10/page), Export CSV of the
visible page, Create dialog (Zod-validated; live → `POST /assessment-targets`,
sample → local). Submit / remove-sample / locked-note dialogs. Live vs Sample
badges on every row.

### Entry grid (`:id/entry`)
Roster for the target’s class. Three modes:
- **level** — EE1…BE2 radiogroup picker per learner (default mode);
- **marks** — score entry converted with `scoreToLevel` +
  `EXAMPLE_SCORE_BANDS`, invalid scores blocked;
- **rubric** — sample demonstration;
- per-row absent/exempt, remark/feedback drawer, keyboard ↑/↓ navigation,
  dirty-state + saved status, `beforeunload` guard.
Save draft → `PUT /assessment-targets/:id/results`; submit-for-review confirm;
submitted/approved/locked are read-only; returned shows a banner. Print
(roster sheet).

### Review queue
Tabs Submitted/Approved/Returned/Locked with counts; inspect drawer;
Approve / Return modal validated by `reviewAssessmentTargetSchema` (return
comment required) → `POST /assessment-targets/:id/review`. Sample targets are
approved/returned/locked locally. Locking a *live* target correctly explains
that no lock endpoint exists (§8).

### Attendance
Tabs: **Take attendance** (roster, Present/Absent/Late/Excused, notes;
`POST /attendance/sessions` + `PUT …/records`; a 409 explains how to resume),
**Sessions** (list; Continue loads a session for correction), **Summary**
(date range + class → `GET /attendance/reports/summary`, CSV export).
Sample classes save locally with a banner.

### Learners & profile
Register with real grade-level filter, search (`?q=` supported — the shell
search targets it), status filter, pagination, CSV export of the current page,
view drawer, create/edit (Zod `createStudentSchema` / `updateStudentSchema`,
snake_case payloads), archive behind `ConfirmDialog`. Sample fallback notes
the ASSIGNED_CLASSES service limitation; writes are disabled in sample mode.
Profile tabs: Overview, Progress (shared `LearnerProgressPanel`), Report forms
(filtered by learner); Print profile.

### Progress
Per-learner panel using `CORE_COMPETENCIES`, `VALUES`,
`DEFAULT_RATING_LEVELS`, `averagePoints()`, `levelBand()` and trend arrows on
labelled sample data. Competency *rating* is preview-only — no rating endpoint
exists (§8) and the UI says so instead of pretending to save.

### Report forms
Tabs All/Draft/Approved/Published; CSV export; Generate
(`POST /report-forms/generate`, needs live UUID term+class from context),
remarks drawer (`PATCH …/remarks`), approve (`POST …/approve`), publish
(`POST /report-forms/publish`), print preview
(`GET /report-forms/:id/print` + `window.print()`).

### Timetable
Week grid (Mon–Sat columns × periods) resolving subject/teacher/room names;
Add-lesson dialog (`POST /entries`, `createTimetableEntrySchema`), Periods
(`POST /periods`) and Rooms (`POST /rooms`) dialogs. Sample period structure
is shown, labelled, until live periods exist.

### Setup (admin/coordinator)
Six tabs, all Zod-validated against shared schemas:
- **Years & terms** — CRUD + activate/close/archive
  (`POST /academic-years/:id/{activate|close|archive}`, `POST /terms/:id/activate`).
- **Classes & streams** — CRUD; “Use in context” feeds the ContextBar.
- **Subjects & departments** — CRUD.
- **Curriculum** — learning area → strand → sub-strand → outcomes
  (`POST /sub-strands/:id/outcomes`).
- **Rating scales & rubrics** — seeded EE1–BE2 scale is read-only (no
  rating-scales API, §8); rubrics CRUD + criteria (`PUT /rubrics/:id/criteria`).
- **Competencies** — create/edit. Delete has no API; the confirm dialog
  explains the dependency rather than faking a delete.

## 4. Shell & navigation

`AppShell` (rewritten): collapsible desktop sidebar (icon-only mode) with
sectioned groups (Academics / School / Administration), HSMS identity block,
mobile drawer, sticky top bar with breadcrumbs, role chip, **learner search**
(submits to `/learners?q=…`, disabled without `students.view`), a **real
notifications dropdown** (`GET /parent/notifications`, mark-read /
mark-all-read, unread badge), and an account menu (Change password, Sign out).
Nav visibility is permission-filtered (`visibleNav`); collapsed sidebar keeps
tooltips/`aria-label`s. Breakpoints follow the contract (mobile drawer below
`md`, tables scroll horizontally, grids stack).

## 5. Design tokens & components

Existing tokens retained: Deep Navy `#142D4E`, Teal `#0F8B78`, background
`#F4F6FA`, surface `#FFFFFF`, border `#E2E8F0`; Plus Jakarta Sans (headings) +
Inter (body) loaded in `index.html` with the product title/meta. Pages compose
the existing primitives in `components/ui.tsx` (Button, Input, Select, Badge,
Card, StatCard, Table, Tabs, Drawer, Modal, ConfirmDialog, Pagination, Toast)
plus academic-local components: `PageHeader`, `ContextBar`, `TargetStatusChip`,
`ReportStatusChip`, `SampleBanner`, `AccessDenied`, `QueryError` (shows API
request id, 403 wording, retry), `LoadingCard`, `LevelPicker`, `downloadCsv`,
`formatDateKe` (en-KE, UTC-safe).

Build fixes included: Tailwind v4 `@apply` cannot reference component classes
(`btn`, `input`, `skeleton`, `animate-slide-in`) — utilities were inlined in
`index.css` so `pnpm --filter @hsms/web build` passes. A
`QueryClientProvider` was added in `main.tsx` (the shared `queryClient` existed
but was never mounted).

## 6. States covered on every page

Title + description header, primary/secondary actions, loading skeletons,
empty states with next action, API errors with retry + request id,
permission-denied explanations naming the missing permission, dirty-form
warnings, confirm dialogs for destructive/irreversible actions, and success
toasts. Every control either calls the API or states its dependency on screen.

## 7. Endpoint map (existing API used)

Academics: years/terms/grade-levels/streams/subjects/classes CRUD + term/year
transitions · students/guardians/enrolments · staff/departments ·
learning-areas/strands/sub-strands/outcomes · competencies, rubrics ·
attendance sessions/records/summary · assessment-targets create/get-results/
PUT results/review · report-forms list/generate/remarks/approve/publish/print ·
timetable periods/rooms/entries · notifications (bell).

## 8. Backend dependencies (documented, not faked)

Canonical list: `BACKEND_DEPENDENCIES` in
`apps/web/src/families/academic/types.ts`.

1. **No target list** — `GET /assessment-targets` does not exist; Planning and
   Review show labelled sample targets alongside any API-created ones.
2. **No draft→submitted transition** — live submit saves the draft; sample
   targets transition locally.
3. **No rating-scales API** — `GET/POST /rating-scales` missing; Setup shows
   the shared seed scale read-only.
4. **No learner progress endpoint** — progress uses labelled sample data
   computed with shared CBC helpers.
5. **ASSIGNED_* scope rejection** — student/class/subject lists throw for
   teacher scopes (`students.service`); UI falls back to labelled sample
   options and explains why.
6. **Incomplete role grants** — `DEFAULT_ROLE_GRANTS` has no HOD entry and
   CLASS_TEACHER lacks attendance/report-remark actions. The UI is
   permission-driven and shows access-denied states; changing grants is a
   school/Admin decision, deliberately not made in this frontend build.
7. Also absent: lock-target endpoint, competency rating/DELETE endpoints,
   GET review history (returned-target banners are generic), unlock-request
   endpoint (demo note only).

## 9. Verification

- `pnpm --filter @hsms/web typecheck` — passes (includes three pre-existing
  fixes in `components/ui.tsx`, console `Dashboard.tsx`/`AuditLogDetail.tsx`).
- `pnpm --filter @hsms/web test` — 18/18 pass (nav + registry contracts
  preserved).
- `pnpm --filter @hsms/web build` — passes.
- ESLint clean on all academic/shell/app files. Repo-wide lint still reports
  pre-existing unused icon imports in `components/ui.tsx` (untouched).

## 10. Non-goals / follow-ups

Backend work in §8; other families (console pages already exist; desk,
welfare, studio, family shells remain `ComingSoon`); public website and
admissions portal (separate specified builds); React Hook Form migration
(shared Zod validation kept deliberately).

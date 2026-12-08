# API-SPECIFICATION.md

> **Permission keys** in this document are the catalogue keys from `PERMISSIONS.md` / `packages/shared/src/permissions.ts` (`resource.action`, e.g. `students.view`). **Status:** implemented and tested: `/auth/login`, `/auth/refresh`, `/auth/logout`, `/auth/change-password`, `/auth/forgot-password`, `/auth/reset-password`, `/me`, `/users` (list, create, get, update, activate, deactivate, reset-password, roles), `/roles` (list, create, get, set permissions), `/permissions`, `/audit-logs`, `/health`, plus a `/students` stub; not yet: 2FA endpoints and `/users/:id/roles` DELETE (use PUT to replace the set); everything else is the target design. **CBC:** §6 is the CBC assessment API and supersedes the earlier marks API. The UI says "learner"; paths keep `students`.

**Style:** REST over HTTPS, JSON · **Base URL:** `/api/v1` · **Auth:** Bearer JWT · **Validation:** Zod (schemas shared with the frontend) · **Docs:** generated OpenAPI 3.1 served at `/api/docs`.

## 1. Conventions

| Topic | Rule |
|---|---|
| Naming | Plural nouns, kebab-case paths: `/fee-structures` |
| Methods | `GET` read · `POST` create/action · `PATCH` partial update · `DELETE` soft delete |
| IDs | UUID strings |
| Dates | ISO 8601, UTC (`2026-10-13T08:00:00Z`); date-only as `YYYY-MM-DD` |
| Money | Integer cents: `{ "amount_cents": 4500000, "currency": "KES" }` |
| Casing | JSON keys `snake_case` |
| Idempotency | `Idempotency-Key` header on payment and bulk-create POSTs |
| Versioning | URL prefix; breaking changes → `/v2` |

### Auth header
`Authorization: Bearer <access_token>` (15 min). Refresh token in an `httpOnly`, `Secure`, `SameSite=Strict` cookie (7 days, rotating).

### Success envelope
```json
{ "data": { }, "meta": { "request_id": "..." } }
```

### List envelope (pagination, sorting, filtering)
```
GET /students?page=1&page_size=25&sort=-created_at&q=brian&grade_level_id=...&status=active
```
```json
{
  "data": [ ],
  "meta": { "page": 1, "page_size": 25, "total": 1248, "total_pages": 50 }
}
```
Max `page_size` 100. Exports use `GET /…/export?format=csv|xlsx|pdf`.

### Error envelope
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Score cannot exceed the maximum.",
    "details": [{ "field": "results.0.score", "issue": "max 100" }],
    "request_id": "..."
  }
}
```

| HTTP | `code` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Bad input |
| 401 | `UNAUTHENTICATED` | Missing/expired token |
| 403 | `FORBIDDEN` | No permission or out of scope |
| 404 | `NOT_FOUND` | Missing (also used to avoid leaking existence) |
| 409 | `CONFLICT` | Duplicate, locked, timetable clash |
| 422 | `BUSINESS_RULE` | e.g. bed full, term not active |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `INTERNAL_ERROR` | Unexpected |

### Rate limits
Global 100 req/min/user; login 5/min/IP+account; payments webhook allow-listed.

## 2. Authentication & Users

| Method | Path | Permission | Notes |
|---|---|---|---|
| POST | `/auth/login` | public | Body `{identifier, password}` → tokens or `{twofa_required}` |
| POST | `/auth/2fa/verify` | public | OTP |
| POST | `/auth/refresh` | cookie | Rotates refresh token |
| POST | `/auth/logout` | auth | Revokes token family |
| POST | `/auth/forgot-password` | public | Sends link/OTP |
| POST | `/auth/reset-password` | token | |
| POST | `/auth/change-password` | auth | |
| GET | `/me` | auth | Profile + roles + permissions |
| GET/POST | `/users` | `users.view` / `users.create` | |
| GET/PATCH | `/users/:id` | `users.view` / `users.update` | |
| POST | `/users/:id/deactivate` · `/activate` · `/reset-password` | `users.*` | |
| GET/POST | `/roles` · GET/PATCH `/roles/:id` | `roles.*` | |
| PUT | `/roles/:id/permissions` | `roles.update` | `{grants: [{permission, scope}]}`; SUPER_ADMIN is code-managed (422) |
| PUT | `/users/:id/roles` | `roles.update` | `{roles: [names]}` replaces the set; last Super Admin protected |
| GET | `/permissions` | `permissions.view` | catalogue + valid scopes |
| POST | `/users/:id/reset-password` | `users.update` | returns a one-time `temporary_password`; forces change at next login |
| POST | `/users/:id/roles` · DELETE `/users/:id/roles/:roleId` | `roles.update` | |

**Login example**
```http
POST /api/v1/auth/login
{ "identifier": "t.otieno@school.ke", "password": "••••••••" }
→ 200 { "data": { "access_token": "...", "expires_in": 900, "user": { "id": "...", "name": "T. Otieno", "roles": ["teacher","class_teacher"] } } }
```

## 3. School & Academic Setup

| Method | Path | Permission |
|---|---|---|
| GET/PATCH | `/school` | `settings.view` / `settings.update` |
| GET/POST | `/academic-years` · PATCH `/academic-years/:id` | `academic.view` / `academic.create` / `academic.update` |
| POST | `/academic-years/:id/activate` · `/close` · `/archive` | `academic.update` |
| GET/POST | `/terms` · PATCH `/terms/:id` · POST `/terms/:id/activate` | `academic.*` |
| GET/POST/PATCH | `/grade-levels` | `academic.*` |
| GET/POST/PATCH | `/pathways` | `academic.*` |
| GET/POST/PATCH | `/departments` · `/subjects` · `/subject-offerings` | `academic.*` |
| GET/POST/PATCH | `/classes` (filter `academic_year_id`, `grade_level_id`) | `academic.*` |
| PUT | `/classes/:id/subjects` | assign subject + teacher |
| GET | `/classes/:id/students` | `students.view` (scoped) |
| PUT | `/students/:id/subjects` | electives |
| GET/POST | `/grading-scales` · PUT `/grading-scales/:id/bands` | `settings.update` |
| GET/POST | `/assessment-types` | `settings.update` |

## 4. Students, Guardians, Staff

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET | `/students` | `students.view` | Filters: `q`, `grade_level_id`, `class_id`, `house_id`, `status`, `residence`, `pathway_id` |
| POST | `/students` | `students.create` | Returns admission number, creates fee account |
| GET/PATCH/DELETE | `/students/:id` | `students.view` / `students.update` / `students.delete` | Soft delete |
| POST | `/students/import` | `students.create` | CSV/XLSX, returns validation report |
| POST | `/students/:id/enrol` | `students.update` | `{class_id}` |
| POST | `/students/:id/transfer` | `students.transfer` | in/out |
| POST | `/students/promote` | `students.update` | Promotion wizard (preview with `?dry_run=true`) |
| GET/POST/DELETE | `/students/:id/guardians` | `guardians.create` / `guardians.update` | Includes visibility flags |
| GET/POST | `/students/:id/documents` | `documents.*` | Multipart upload |
| GET/POST/PATCH | `/guardians` · `/guardians/:id` | `guardians.*` | |
| GET/POST/PATCH | `/staff` · `/staff/:id` | `staff.*` | |
| PUT | `/staff/:id/assignments` | `academic.update` | Teacher↔class/subject |

## 5. Attendance

| Method | Path | Permission |
|---|---|---|
| GET | `/attendance/sessions?class_id=&date=` | `attendance.view` |
| POST | `/attendance/sessions` | `attendance.create` |
| PUT | `/attendance/sessions/:id/records` | `attendance.create` / `attendance.update` |
| GET | `/attendance/reports/{daily|monthly|term}` | `attendance.view` |
| GET | `/students/:id/attendance` | scoped |

```http
POST /attendance/sessions
{ "class_id": "…", "date": "2026-10-13", "records": [
  { "student_id": "…", "status": "absent", "note": "Sick" },
  { "student_id": "…", "status": "late" } ] }
```
Students not listed default to `present`.

## 6. CBC: Curriculum, Assessment, Progress, Report Forms

### 6.1 Curriculum & scales
| Method | Path | Permission | Notes |
|---|---|---|---|
| GET/POST/PATCH | `/school-levels` · `/learning-areas` | `curriculum.view/create/update` | |
| GET/POST/PATCH | `/learning-areas/:id/strands` · `/strands/:id/sub-strands` · `/sub-strands/:id/outcomes` | `curriculum.*` | CSV import: `POST /learning-areas/import` |
| GET/POST/PATCH | `/rating-scales` · `/rating-scales/:id/levels` · `/rating-scales/:id/score-bands` | `rating_scales.*` | New version applies from a chosen term; past reports keep their version |
| GET/POST/PATCH | `/rubrics` · `/rubrics/:id/criteria` | `rating_scales.*` | |
| GET/PUT | `/competencies` · `/values` | `curriculum.*` | |
| GET/POST/PATCH | `/assessment-types` | `settings.update` | |

### 6.2 Assessments and results
| Method | Path | Permission | Notes |
|---|---|---|---|
| GET/POST/PATCH | `/assessments` | `assessments.view/create/update` | `term_id` filter; body has `mode` (`marks/level/rubric`), `scale_id`, `weight_percent` |
| PUT | `/assessments/:id/targets` | `assessments.update` | class + learning area (+ strand/sub-strand) + max_marks + teacher |
| GET | `/assessment-targets?term_id=&class_id=&learning_area_id=` | `assessment_results.view` | Teacher sees only own allocations (scope `ASSIGNED_SUBJECTS`) |
| GET | `/assessment-targets/:id/results` | `assessment_results.view` | Grid data (learners × result) |
| PUT | `/assessment-targets/:id/results` | `assessment_results.create/update` | Bulk upsert; rejects if locked or not draft/returned |
| POST | `/assessment-targets/:id/results/import` | `assessment_results.create` | CSV/XLSX with validation report |
| POST | `/assessment-results/:id/evidence` | `assessment_results.create` | Multipart or presigned upload |
| PUT | `/learners/:id/feedback` | `assessment_results.update` | strengths, areas for improvement, next steps per learning area and term |
| POST | `/assessment-targets/:id/submit` | `assessment_results.submit` | draft/returned → submitted |
| POST | `/assessment-targets/:id/review` | `assessment_results.review` | `{decision: approved|returned, comment}`; comment required when returning |
| POST | `/assessment-targets/:id/lock` · `/unlock` | `assessment_results.lock/unlock` | unlock needs `reason` |
| POST | `/unlock-requests` · PATCH `/unlock-requests/:id` | teacher / approver | |

**Result upsert (level mode)**
```http
PUT /assessment-targets/{id}/results
{ "results": [
  { "learner_id": "…", "level": "ME1", "remark": "Works well in groups" },
  { "learner_id": "…", "status": "absent" } ] }
→ 200 { "data": { "saved": 2, "errors": [] } }
→ 409 { "error": { "code": "CONFLICT", "message": "This assessment is locked." } }
```
**Marks mode:** send `score`; the server converts it to a level with the scale's score bands (single shared function) and returns the derived `level`.
**Rubric mode:** send `criteria: [{criterion_id, level}]`; the server derives the overall level using the rubric's rule.

### 6.3 Competencies, values, progress, flags
| Method | Path | Permission |
|---|---|---|
| PUT | `/learners/:id/competency-ratings?term_id=` | `competencies.rate` |
| PUT | `/learners/:id/value-ratings?term_id=` | `competencies.rate` |
| PUT | `/learners/:id/cocurricular?term_id=` | `competencies.rate` |
| POST | `/terms/:id/compute-results` | `assessment_results.lock` | async job; derives `term_learning_area_results`, flags |
| GET | `/learners/:id/progress?term_id=` | `progress.view` | Published data only for parent/learner |
| GET | `/analysis/learning-areas` · `/analysis/classes` | `reports.view` | level distribution, completion |
| GET | `/support-flags` · PATCH `/support-flags/:id` | `progress.view` / `assessment_results.review` | |
| GET | `/assessment-completion?term_id=` | `assessment_results.review` | CBC coordinator dashboard |

### 6.4 Report forms
| Method | Path | Permission | Notes |
|---|---|---|---|
| GET/POST/PATCH | `/report-templates` | `curriculum.update` | per school level |
| POST | `/report-forms/generate` | `report_forms.create` | `{term_id, class_id}` → `job_id` |
| GET | `/report-forms?term_id=&class_id=` | `report_forms.view` | |
| PATCH | `/report-forms/:id/remarks` | class/principal remark | |
| GET | `/comment-bank?scope=&level=` | `report_forms.view` | |
| POST | `/report-forms/:id/approve` | `report_forms.approve` | |
| POST | `/report-forms/publish` | `report_forms.publish` | `{term_id, class_id}`; notifies parents |
| GET | `/report-forms/:id/pdf` | scoped; parents/learners only when published | signed URL |
| GET | `/jobs/:id` | auth | status of async jobs |

## 7. Fees & Finance

| Method | Path | Permission | Notes |
|---|---|---|---|
| GET/POST/PATCH | `/fee-categories` · `/fee-structures` | `fees.create` / `fees.update` | |
| POST | `/invoices/generate` | `fees.create` | `{term_id, grade_level_id?}` dry-run supported |
| GET | `/invoices` · `/invoices/:id` | `fees.view` | |
| POST | `/invoices/:id/void` | `fees.create` | reason required |
| GET | `/students/:id/fee-account` | scoped | Balance, invoices, payments |
| GET | `/students/:id/statement?term_id=` | scoped | PDF/JSON |
| POST | `/payments` | `payments.create` | `Idempotency-Key`; returns receipt |
| GET | `/payments` · `/payments/:id` · `/payments/:id/receipt` | `fees.view` | |
| POST | `/payments/:id/reverse` | `payments.reverse` | reason required |
| POST | `/adjustments` | `adjustments.create` | |
| POST | `/adjustments/:id/approve` · `/reject` | `adjustments.approve` | |
| GET | `/finance/reports/{collections|arrears|defaulters|methods}` | `finance_reports.view` | filterable, exportable |
| POST | `/webhooks/mpesa/c2b` | signature/IP allow-list | Phase 2 |
| GET/POST | `/payments/unallocated` · `/payments/unallocated/:id/allocate` | `payments.create` | |

```http
POST /payments   Idempotency-Key: 8f2c…
{ "student_id": "…", "amount_cents": 1500000, "method": "mpesa", "reference": "SJK4X2LQ9P", "received_on": "2026-10-13" }
→ 201 { "data": { "id": "…", "receipt_no": "RCT-2026-001245", "balance_cents": 1500000 } }
```

## 8. Timetable & Assignments

| Method | Path | Permission |
|---|---|---|
| GET/POST/PATCH | `/periods` · `/rooms` | `timetable.create` / `timetable.update` |
| GET | `/timetable?class_id=|teacher_id=|room_id=` | `timetable.view` |
| PUT | `/timetable/entries` | `timetable.create` / `timetable.update` — returns 409 with conflict details |
| POST | `/timetable/validate` | check conflicts without saving |
| GET/POST/PATCH/DELETE | `/assignments` | `assignments.*` |
| POST | `/assignments/:id/submissions` | `assignments.submit` |
| PATCH | `/assignment-submissions/:id` | `assignments.grade` |

## 9. Boarding, Houses, Discipline, Medical

| Method | Path | Permission |
|---|---|---|
| GET/POST/PATCH | `/dormitories` · `/dormitories/:id/rooms` · `/rooms/:id/beds` | `dormitories.*` / `rooms.*` / `beds.*` |
| POST | `/bed-allocations` · POST `/bed-allocations/:id/transfer` | `dormitories.*` / `rooms.*` / `beds.*` |
| POST | `/boarding/attendance` | `boarding_attendance.create` |
| GET/POST | `/exeats` · POST `/exeats/:id/approve` · `/return` | `exeats.*` / `boarding_attendance.*` |
| GET/POST/PATCH | `/houses` · POST `/houses/:id/points` · GET `/houses/leaderboard` | `houses.*` |
| GET/POST | `/discipline-records` · PATCH `/discipline-records/:id` | `discipline.*` |
| POST | `/discipline-records/:id/notify-parent` | `discipline.update` |
| GET/PUT | `/students/:id/medical-profile` | `medical.view` / `medical.update` (audited) |
| GET/POST | `/students/:id/medical-visits` | `medical.*` |
| POST | `/students/:id/medical-profile/break-glass` | `medical.breakglass` — needs `reason` |

## 10. Library, Transport, Inventory

| Method | Path | Permission |
|---|---|---|
| GET/POST/PATCH | `/books` · `/books/:id/copies` | `books.*` |
| POST | `/library/loans` · POST `/library/loans/:id/return` | `loans.create` |
| GET | `/library/overdue` | `books.view` |
| GET/POST/PATCH | `/vehicles` · `/drivers` · `/routes` · `/routes/:id/stops` | `vehicles.*` / `routes.*` |
| POST | `/transport/assignments` | `vehicles.*` / `routes.*` |
| GET/POST/PATCH | `/assets` · `/stock-items` · POST `/stock-movements` | `inventory.create` / `inventory.update` |

## 11. Communication, Calendar, Documents, Reports, Admin

| Method | Path | Permission |
|---|---|---|
| GET/POST/PATCH/DELETE | `/announcements` | `announcements.publish` |
| GET/POST | `/messages` · POST `/messages/:id/read` | `messages.create` |
| GET | `/notifications` · POST `/notifications/:id/read` | auth |
| POST | `/notifications/bulk` | `notifications.send` (SMS/email to audience) |
| GET | `/notifications/log` | `notifications.send` |
| GET/POST/PATCH/DELETE | `/calendar/events` | `calendar.create` / `calendar.update` |
| GET | `/documents/:id/download` | scoped → short-lived signed URL |
| GET | `/search?q=` | grouped, permission-filtered |
| GET | `/dashboard/{admin|teacher|finance|parent|student}` | `dashboard.*` |
| GET | `/reports/{students|enrolment|academic|attendance|finance|staff}` | `reports.*` (`?format=csv|xlsx|pdf`) |
| GET | `/audit-logs` | `audit_logs.view` |
| GET/PUT | `/settings/:key` | `settings.update` |
| POST/GET | `/backups` | `backups.create` |
| GET | `/health` | public (liveness/readiness) |


## 14. Admissions

**Public (unauthenticated, rate-limited, CAPTCHA, whitelisted fields)**
| Method | Path | Notes |
|---|---|---|
| GET | `/public/admissions/intakes` | open intakes only |
| POST | `/public/applications` | creates application, returns `reference_no`; verifies contact by email/SMS |
| GET/PUT | `/public/applications/:reference_no?token=` | save-and-resume with signed link |
| POST | `/public/applications/:reference_no/documents` | presigned upload; type/size/virus checks |

**Staff**
| Method | Path | Permission |
|---|---|---|
| GET/PATCH | `/applications` · `/applications/:id` | `applications.view` / `applications.review` |
| POST | `/applications/:id/status` | `applications.decide` (`shortlist/offer/waitlist/decline`) |
| POST | `/applications/:id/interview` | `applications.review` |
| POST | `/applications/:id/offer` | `applications.decide` (generates offer letter PDF) |
| POST | `/applications/:id/convert` | `applications.convert` (creates learner, guardians, portal invite, admission invoice) |
| GET/POST/PATCH | `/admission-intakes` | `applications.decide` |

## 15. Expenses & Budgets
| Method | Path | Permission | Notes |
|---|---|---|---|
| GET/POST/PATCH | `/expense-categories` · `/vendors` | `expenses.*` | |
| GET/POST/PATCH | `/expenses` · `/expenses/:id` | `expenses.view/create/update` | `Idempotency-Key` on POST |
| POST | `/expenses/:id/approve` · `/reject` | `expenses.approve` | approver must differ from recorder; reason on reject |
| GET/POST/PUT | `/budgets` · `/budgets/:id/lines` | `budgets.*` | |
| GET/POST | `/petty-cash` | `expenses.create` | |
| GET | `/finance/reports/{income-expenditure|expenses|budget-variance|cashflow}` | `finance_reports.view` | `?format=csv|xlsx|pdf` |

## 16. Public Website (CMS) and Contact

**Public read API (no auth, cached, published and whitelisted fields only)**
| Method | Path |
|---|---|
| GET | `/public/site` (school profile, theme, nav) |
| GET | `/public/pages/:slug` · `/public/news` · `/public/news/:slug` |
| GET | `/public/events` · `/public/gallery` · `/public/leadership` |
| POST | `/public/contact` (rate limited + CAPTCHA) |

**Admin**
| Method | Path | Permission |
|---|---|---|
| GET/POST/PATCH/DELETE | `/website/pages` · `/website/news` · `/website/gallery` · `/website/leadership` | `website.view/update` |
| POST | `/website/{pages|news|gallery}/:id/publish` · `/unpublish` | `website.publish` |
| POST | `/website/media` | `website.update` (presigned upload, alt text required) |
| GET/PATCH | `/contact-messages` | `contact_messages.view/update` |

Gallery items cannot be published unless `consent_confirmed = true`.

## 17. Portal additions
| Method | Path | Permission |
|---|---|---|
| POST | `/contact-school` | `messages.create` (parent → office/class teacher thread) |
| GET | `/learners/:id/assignments` | `assignments.view` (scoped) |
| GET | `/calendar/events.ics` | `calendar.view` |

## 18. Webhooks & Events (internal)

Domain events published to the job queue: `attendance.absent`, `assessment.submitted`, `assessment.returned`, `report_forms.published`, `application.received`, `expense.pending_approval`, `results.published`, `payment.recorded`, `invoice.issued`, `discipline.parent_notify`. Handlers create notifications and call SMS/email providers with retry (3× exponential backoff).

## 19. Security Headers & Misc
CORS limited to the web origin; `Helmet`; request size limit 2 MB (uploads via presigned URLs up to 10 MB); all requests carry `X-Request-Id`.

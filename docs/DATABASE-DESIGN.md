# DATABASE-DESIGN.md

> **Terminology:** tables use `student` / `assessment`; the UI says "Learner" and "Assessment". **CBC:** section 3.5 is the CBC (level-based) design and supersedes the earlier marks-and-grades design; see `CBC-SPECIFICATION.md` §3 and §8. **Status:** Identity (3.1) and a starter of 3.2 are implemented in `schema.ts`; everything else is the target design.

**DBMS:** PostgreSQL 16 · **Migrations:** Drizzle (SQL files in `apps/api/drizzle`, schema in `apps/api/src/db/schema.ts`) · **Single-school now, `school_id` on top-level tables for future multi-tenancy.**

## 1. Conventions

| Topic | Rule |
|---|---|
| Primary keys | `uuid` (v7 preferred), column `id` |
| Names | `snake_case`, plural tables |
| Timestamps | `created_at`, `updated_at` (`timestamptz`, UTC); display in EAT |
| Soft delete | `deleted_at timestamptz NULL` on students, staff, guardians, academic and finance data |
| Money | `bigint` in cents (KES ×100), column suffix `_cents`; currency column `KES` |
| Enums | Postgres enums or lookup tables for values admins may extend (assessment types, fee categories) |
| Auditing | `created_by`, `updated_by` on business tables; separate `audit_logs` |
| Indexes | FK columns, `(academic_year_id, term_id)` combos, search fields (trigram on names) |
| Integrity | FKs `ON DELETE RESTRICT` by default; no cascading deletes on records of value |

## 2. High-Level ERD

```mermaid
erDiagram
  SCHOOLS ||--o{ ACADEMIC_YEARS : has
  ACADEMIC_YEARS ||--o{ TERMS : has
  SCHOOLS ||--o{ GRADE_LEVELS : defines
  GRADE_LEVELS ||--o{ CLASSES : contains
  PATHWAYS ||--o{ CLASSES : "optional"
  ACADEMIC_YEARS ||--o{ CLASSES : in
  STUDENTS ||--o{ ENROLMENTS : has
  CLASSES ||--o{ ENROLMENTS : holds
  STUDENTS ||--o{ STUDENT_GUARDIANS : linked
  GUARDIANS ||--o{ STUDENT_GUARDIANS : linked
  USERS ||--o| STAFF : "is"
  USERS ||--o| GUARDIANS : "is"
  USERS ||--o| STUDENTS : "is"
  USERS ||--o{ USER_ROLES : has
  ROLES ||--o{ USER_ROLES : granted
  ROLES ||--o{ ROLE_PERMISSIONS : has
  PERMISSIONS ||--o{ ROLE_PERMISSIONS : in
  SUBJECTS ||--o{ CLASS_SUBJECTS : taught
  CLASSES ||--o{ CLASS_SUBJECTS : has
  STAFF ||--o{ CLASS_SUBJECTS : teaches
  STUDENTS ||--o{ STUDENT_SUBJECTS : takes
  SUBJECTS ||--o{ STUDENT_SUBJECTS : chosen
  LEARNING_AREAS ||--o{ STRANDS : has
  STRANDS ||--o{ SUB_STRANDS : has
  ASSESSMENTS ||--o{ ASSESSMENT_TARGETS : covers
  LEARNING_AREAS ||--o{ ASSESSMENT_TARGETS : assessed_in
  ASSESSMENT_TARGETS ||--o{ ASSESSMENT_RESULTS : records
  STUDENTS ||--o{ ASSESSMENT_RESULTS : earns
  RATING_SCALES ||--o{ RATING_LEVELS : defines
  RATING_LEVELS ||--o{ ASSESSMENT_RESULTS : "level of"
  ASSESSMENT_TARGETS ||--o{ ASSESSMENT_REVIEWS : reviewed
  STUDENTS ||--o{ TERM_LEARNING_AREA_RESULTS : summarised
  STUDENTS ||--o{ COMPETENCY_RATINGS : rated
  STUDENTS ||--o{ VALUE_RATINGS : rated
  STUDENTS ||--o{ REPORT_FORMS : receives
  ADMISSION_INTAKES ||--o{ APPLICATIONS : receives
  APPLICATIONS ||--o| STUDENTS : "converts to"
  STUDENTS ||--o{ ATTENDANCE_RECORDS : has
  ATTENDANCE_SESSIONS ||--o{ ATTENDANCE_RECORDS : contains
  STUDENTS ||--|| FEE_ACCOUNTS : owns
  FEE_ACCOUNTS ||--o{ INVOICES : billed
  INVOICES ||--o{ INVOICE_ITEMS : lists
  FEE_ACCOUNTS ||--o{ PAYMENTS : receives
  PAYMENTS ||--o{ PAYMENT_ALLOCATIONS : applied
  INVOICES ||--o{ PAYMENT_ALLOCATIONS : settled
  HOUSES ||--o{ STUDENTS : groups
  DORMITORIES ||--o{ ROOMS : has
  ROOMS ||--o{ BEDS : has
  BEDS ||--o{ BED_ALLOCATIONS : assigned
  STUDENTS ||--o{ DISCIPLINE_RECORDS : involved
  STUDENTS ||--o| MEDICAL_PROFILES : has
```

## 3. Table Definitions

### 3.1 Identity & Access
| Table | Key columns |
|---|---|
| `users` | id, email (unique, nullable), phone (unique, nullable), full_name, password_hash, status (`active/inactive/locked`), must_change_password, twofa_enabled, twofa_secret_enc, last_login_at, failed_attempts, locked_until |
| `roles` | id, name (unique), description, is_system |
| `permissions` | id, key (unique, e.g. `marks.update`), description |
| `role_permissions` | role_id, permission_id, scope (see USER-ROLES.md §22: `SYSTEM/SCHOOL/ACADEMIC/ASSIGNED_CLASSES/OWN_CHILDREN/SELF/...`) — PK (role_id, permission_id, scope), because one role can hold the same permission at two scopes |
| `user_roles` | user_id, role_id, department_id NULL, valid_from, valid_to |
| `refresh_tokens` | id, user_id, token_hash, family_id, expires_at, revoked_at, user_agent, ip |
| `password_resets` | id, user_id, token_hash, expires_at, used_at |
| `audit_logs` | id, user_id, action, resource, resource_id, old_values jsonb, new_values jsonb, ip, user_agent, created_at (append-only) |

### 3.2 School & Academic Structure
| Table | Key columns |
|---|---|
| `schools` | id, name, logo_url, motto, address, phone, email, website, registration_no, settings jsonb |
| `academic_years` | id, school_id, name (`2026`), start_date, end_date, status (`planned/active/closed/archived`) — one active per school |
| `terms` | id, academic_year_id, name, sequence, start_date, end_date, status |
| `grade_levels` | id, school_id, name (`Grade 10`, `Form 3`), sequence, is_legacy |
| `pathways` | id, school_id, name, parent_id NULL (for sub-options), is_active |
| `departments` | id, name, head_staff_id |
| `subjects` | id, department_id, code, name, category, is_compulsory, is_active |
| `subject_offerings` | id, subject_id, grade_level_id, pathway_id NULL — which subjects run where |
| `classes` | id, academic_year_id, grade_level_id, pathway_id NULL, name (`10A`), stream, class_teacher_id, room_id NULL, capacity |
| `class_subjects` | id, class_id, subject_id, teacher_id (staff) — unique (class_id, subject_id) |
| `enrolments` | id, student_id, class_id, academic_year_id, status, start_date, end_date — unique (student_id, academic_year_id) when active |
| `student_subjects` | student_id, subject_id, academic_year_id — electives/combinations |

### 3.3 People
| Table | Key columns |
|---|---|
| `students` | id, user_id NULL, admission_no (unique), first_name, middle_name, last_name, gender, dob, nationality, photo_url, status (`active/transferred/suspended/graduated/withdrawn`), admission_date, previous_school, house_id, residence (`day/boarder`), current_pathway_id, deleted_at |
| `guardians` | id, user_id NULL, first_name, last_name, relationship_default, phone, email, address, occupation, national_id_enc |
| `student_guardians` | student_id, guardian_id, relationship, is_primary, is_emergency, can_view_fees, can_view_discipline, can_view_medical |
| `staff` | id, user_id, employee_no, tsc_no NULL, first_name, last_name, gender, phone, email, department_id, employment_type, status, hired_on, qualifications jsonb |
| `student_transfers` | id, student_id, direction (`in/out`), other_school, date, reason, status |

### 3.4 Attendance
| Table | Key columns |
|---|---|
| `attendance_sessions` | id, class_id, date, period_id NULL, taken_by, submitted_at — unique (class_id, date, period_id) |
| `attendance_records` | id, session_id, student_id, status (`present/absent/late/excused`), note — unique (session_id, student_id) |

### 3.5 CBC Curriculum, Assessment & Reporting

Rating scales, learning areas, strands, competencies, values and report templates are **configuration**. Defaults are seeded from `packages/shared/src/cbc.ts` and confirmed by the school (ADR 0003).

**Curriculum structure**
| Table | Key columns |
|---|---|
| `school_levels` | id, name (`Pre-Primary`, `Lower Primary`, `Upper Primary`, `Junior`, `Senior`), sequence |
| `grade_levels` | *(see 3.2)* add `school_level_id`, `default_rating_scale_id` |
| `learning_areas` | id, code, name, school_level_id, is_core, is_active (extends `subjects`) |
| `strands` | id, learning_area_id, grade_level_id, name, sequence |
| `sub_strands` | id, strand_id, name, sequence |
| `learning_outcomes` | id, sub_strand_id, code, description |
| `competencies` | id, name, description, sequence (7 core competencies, editable) |
| `values_catalogue` | id, name, description, sequence (8 values, editable) |
| `pcis` | id, name (optional Pertinent & Contemporary Issues) |

**Rating scales (versioned)**
| Table | Key columns |
|---|---|
| `rating_scales` | id, name, kind (`levels/rubric`), version, effective_from_term_id, is_default |
| `rating_levels` | id, scale_id, code (`EE1`), band_name, points, descriptor, colour, sequence |
| `score_bands` | id, scale_id, min_percent, max_percent, level_id (mark → level conversion) |
| `rubrics` | id, learning_area_id NULL, name, scale_id, derivation_rule (`avg_round/lowest/highest`) |
| `rubric_criteria` | id, rubric_id, name, sequence |

**Assessments and results**
| Table | Key columns |
|---|---|
| `assessment_types` | id, name (`Formative`, `CAT`, `Project`, `Practical`, `End-term`, `SBA`), is_active |
| `assessments` | id, term_id, assessment_type_id, name, mode (`marks/level/rubric`), scale_id, weight_percent, counts_to_term, status (`draft/open/closed/published`), opens_at, closes_at |
| `assessment_targets` | id, assessment_id, class_id, learning_area_id, strand_id NULL, sub_strand_id NULL, outcome_id NULL, max_marks NULL, teacher_id, status (`draft/submitted/returned/approved/locked`), locked_at, locked_by — unique (assessment_id, class_id, learning_area_id, strand_id, sub_strand_id) |
| `assessment_results` | id, target_id, learner_id, score numeric(6,2) NULL, level_id NULL, status (`entered/absent/exempt`), remark, entered_by, updated_by — unique (target_id, learner_id); CHECK: absent/exempt, or score/level present per assessment mode; CHECK score ≥ 0 |
| `rubric_results` | id, result_id, criterion_id, level_id |
| `assessment_evidence` | id, result_id, document_id, note |
| `result_changes` | id, result_id, old_score, old_level_id, new_score, new_level_id, reason, changed_by, changed_at (append-only) |
| `assessment_reviews` | id, target_id, reviewer_id, decision (`approved/returned`), comment, decided_at |
| `unlock_requests` | id, target_id, requested_by, reason, status, decided_by |
| `moderation_samples` | id, target_id, sampled_by, notes (optional CBC coordinator moderation) |

**Term summaries, progress and reports**
| Table | Key columns |
|---|---|
| `term_learning_area_results` | id, learner_id, term_id, learning_area_id, points numeric, level_id, scale_version, computed_at, is_override, override_reason |
| `learner_feedback` | id, learner_id, term_id, learning_area_id, strengths, areas_for_improvement, next_steps, teacher_id |
| `competency_ratings` | id, learner_id, term_id, competency_id, level_id, comment, rated_by |
| `value_ratings` | id, learner_id, term_id, value_id, level_id, comment, rated_by |
| `cocurricular_records` | id, learner_id, term_id, activity, level_id NULL, comment |
| `learner_support_flags` | id, learner_id, term_id, learning_area_id NULL, reason, status (`open/in_progress/closed`), raised_by |
| `report_templates` | id, school_level_id, name, layout jsonb, is_active |
| `report_forms` | id, learner_id, term_id, class_id, template_id, class_teacher_remark, principal_remark, status (`draft/approved/published`), pdf_key, generated_at, published_at |
| `comment_bank` | id, scope (`learning_area/competency/overall`), level_id, text, language |

**Rules**
- One result per `(target, learner)`. A row must match its assessment `mode`.
- Mark → level conversion uses one shared function (`scoreToLevel`) so screens and reports agree.
- Locked targets reject writes; every correction is recorded in `result_changes`.
- `term_learning_area_results` is derived on lock/override and stores the scale version used, so old report forms never change when a scale is edited.
- Class ranking is off by default (`schools.settings.enable_ranking`).
- Parent/learner queries must only join `published` report forms and assessments.

### 3.6 Finance
| Table | Key columns |
|---|---|
| `fee_categories` | id, name (`Tuition`, `Boarding`, `Transport`) |
| `fee_structures` | id, academic_year_id, term_id NULL, grade_level_id, residence (`day/boarder/all`), name |
| `fee_structure_items` | id, structure_id, category_id, amount_cents |
| `fee_accounts` | id, student_id (unique), balance_cents (derived/cache), credit_cents |
| `invoices` | id, invoice_no (unique), fee_account_id, term_id, total_cents, status (`open/part_paid/paid/void`), issued_on, due_on |
| `invoice_items` | id, invoice_id, category_id, description, amount_cents |
| `payments` | id, receipt_no (unique), fee_account_id, amount_cents, method (`mpesa/bank/cash/card/other`), reference (unique per method), received_on, recorded_by, status (`posted/reversed`), reversal_of NULL, reversal_reason |
| `payment_allocations` | id, payment_id, invoice_id, amount_cents |
| `adjustments` | id, fee_account_id, type (`waiver/bursary/scholarship/penalty/credit`), amount_cents, reason, requested_by, approved_by, status |
| `unallocated_payments` | id, source (`mpesa`), raw_payload jsonb, reference, amount_cents, status |

Rule: **the ledger is append-only.** Balances are computed from invoices − allocations − adjustments; `balance_cents` is a cache updated in the same transaction.

### 3.7 Timetable & Assignments
| Table | Key columns |
|---|---|
| `periods` | id, name, start_time, end_time, is_break, sequence |
| `rooms` | id, name, type, capacity |
| `timetable_entries` | id, term_id, class_id, subject_id, teacher_id, room_id, day_of_week, period_id — unique (term_id, class_id, day, period) and (term_id, teacher_id, day, period) and (term_id, room_id, day, period) enforce conflicts |
| `assignments` | id, class_subject_id, title, description, due_at, max_marks, created_by |
| `assignment_submissions` | id, assignment_id, student_id, file_url, submitted_at, score, feedback |

### 3.8 Boarding & Houses
| Table | Key columns |
|---|---|
| `houses` | id, name, colour, housemaster_id |
| `house_points` | id, house_id, student_id NULL, points, category, reason, awarded_by, awarded_on |
| `dormitories` | id, name, gender, capacity, boarding_admin_id |
| `dorm_rooms` | id, dormitory_id, name |
| `beds` | id, dorm_room_id, label, status |
| `bed_allocations` | id, bed_id, student_id, start_date, end_date — partial unique index on active allocations (bed, student) |
| `boarding_attendance` | id, date, session (`morning/evening`), student_id, status |
| `exeats` | id, student_id, reason, leave_at, expected_return_at, returned_at, status, approved_by |

### 3.9 Discipline, Medical, Library, Transport, Inventory
| Table | Key columns |
|---|---|
| `discipline_categories` | id, name, severity |
| `discipline_records` | id, student_id, category_id, occurred_on, description, reported_by, action_taken, status, parent_notified_at, resolved_at |
| `medical_profiles` | id, student_id (unique), blood_group, allergies_enc, conditions_enc, emergency_contact |
| `medical_visits` | id, student_id, visited_at, complaint_enc, diagnosis_enc, treatment_enc, referred_to, attended_by |
| `books` | id, isbn, title, author, category, publisher |
| `book_copies` | id, book_id, barcode (unique), status |
| `library_loans` | id, copy_id, borrower_type, borrower_id, issued_on, due_on, returned_on, fine_cents |
| `vehicles` | id, reg_no, capacity, status, driver_id |
| `drivers` | id, name, phone, licence_no, licence_expiry |
| `routes` | id, name, description |
| `route_stops` | id, route_id, name, sequence |
| `transport_assignments` | id, student_id, route_id, stop_id, vehicle_id, term_id |
| `assets` | id, tag (unique), name, category, location, condition, assigned_to, purchased_on, value_cents |
| `stock_items` / `stock_movements` | consumables with quantity and movement history |

### 3.10 Communication, Documents, Settings
| Table | Key columns |
|---|---|
| `announcements` | id, title, body, audience jsonb (roles/grades/classes), published_by, publish_at, expires_at |
| `messages` | id, sender_id, recipient_id, student_id NULL, body, read_at |
| `notifications` | id, user_id, type, payload jsonb, channel (`in_app/sms/email`), status, sent_at, provider_ref, error |
| `calendar_events` | id, title, type, starts_at, ends_at, audience |
| `documents` | id, owner_type, owner_id, category, file_key, mime, size, uploaded_by, is_restricted |
| `settings` | key, value jsonb, updated_by |
| `sequences` | name, last_value — admission/receipt/invoice number generators |


### 3.11 Admissions (online applications)
| Table | Key columns |
|---|---|
| `admission_intakes` | id, academic_year_id, grade_level_id, opens_on, closes_on, capacity, status |
| `applications` | id, reference_no (unique), intake_id, status (`submitted/under_review/interview/offered/accepted/enrolled/waitlisted/declined/withdrawn`), learner_first_name, learner_last_name, dob, gender, previous_school, applicant_email, applicant_phone, consent_data_at, consent_photo, converted_student_id NULL, submitted_at |
| `application_guardians` | id, application_id, name, relationship, phone, email, is_primary |
| `application_documents` | id, application_id, document_id, type |
| `application_status_history` | id, application_id, from_status, to_status, changed_by, note, changed_at |
| `interviews` | id, application_id, scheduled_at, panel, outcome, notes |
| `offers` | id, application_id, issued_on, expires_on, accepted_at, pdf_key |

Retention: unsuccessful applications are deleted after the configured period unless consent says otherwise (SECURITY.md §10).

### 3.12 Expenses & Budgets
| Table | Key columns |
|---|---|
| `expense_categories` | id, name, is_active |
| `vendors` | id, name, phone, email, kra_pin NULL |
| `expenses` | id, expense_no (unique), category_id, vendor_id NULL, amount_cents, method, reference, incurred_on, description, attachment_document_id NULL, status (`draft/pending/approved/rejected/paid`), recorded_by, approved_by (must differ from recorded_by) |
| `budgets` | id, academic_year_id, term_id NULL, status |
| `budget_lines` | id, budget_id, category_id, amount_cents |
| `petty_cash_entries` | id, date, type (`in/out`), amount_cents, description, recorded_by |

### 3.13 Public Website (CMS)
| Table | Key columns |
|---|---|
| `site_pages` | id, slug (unique), title, body_html (sanitised), status (`draft/scheduled/published`), publish_at, seo jsonb, updated_by |
| `news_posts` | id, slug, title, excerpt, body_html, cover_media_id, category, status, published_at |
| `gallery_albums` / `gallery_items` | album: id, title, status; item: id, album_id, media_id, caption, consent_confirmed (boolean, required before publish) |
| `leadership_profiles` | id, name, title, bio, photo_media_id, sequence |
| `media` | id, file_key, mime, size, alt_text, uploaded_by |
| `contact_messages` | id, name, email, phone, subject, message, status (`new/read/replied/spam`), created_at |
| `site_events` | links to `calendar_events` where `is_public = true` |

Public API endpoints read only published, whitelisted fields.

## 4. Key Constraints & Business Rules in the DB

1. One **active** academic year and term per school (partial unique index).
2. `assessment_results.score ≤ assessment_targets.max_marks` enforced by trigger and application.
3. A student has at most one active enrolment per academic year.
4. Timetable uniqueness constraints block teacher, class and room double-booking.
5. `payments.reference` unique per method prevents duplicate M-Pesa codes.
6. Locked `assessment_targets` reject result writes (trigger + service check).
7. `audit_logs`, `result_changes`, ledger tables are append-only (no UPDATE/DELETE grants for the app role).
8. Sensitive columns (`*_enc`) are encrypted at application level (AES-256-GCM; key outside the DB).

## 5. Indexing (examples)
```sql
CREATE INDEX ON students (last_name, first_name);
CREATE INDEX students_trgm ON students USING gin ((first_name||' '||last_name) gin_trgm_ops);
CREATE INDEX ON enrolments (class_id) WHERE status = 'active';
CREATE INDEX ON attendance_records (student_id, session_id);
CREATE INDEX ON assessment_results (learner_id);
CREATE INDEX ON assessment_results (target_id);
CREATE INDEX ON invoices (fee_account_id, status);
CREATE UNIQUE INDEX one_active_year ON academic_years (school_id) WHERE status = 'active';
```

## 6. Data Lifecycle
| Data | Retention |
|---|---|
| Students/results/fees | Kept permanently (archived, not deleted) |
| Audit logs | ≥ 7 years |
| Notifications | 12 months |
| Refresh tokens | Purged on expiry |
| Backups | Daily for 30 days, monthly for 12 months |

## 7. Seed Data
Roles and permissions (from `packages/shared`), default rating scale and levels, competencies, values, assessment types, report template, discipline categories, fee categories, periods, and a Super Admin user.

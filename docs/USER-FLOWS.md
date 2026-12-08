# USER-FLOWS.md

Flows map to requirements (FR-xxx) and permissions (PERMISSIONS.md). Diagrams use Mermaid.

## Index
1. Login & first-time setup
2. School setup (Super Admin / Academic Admin)
3. Student admission
4. Daily attendance
5. CBC assessment: record, review, lock
6. Learner progress & report form publication
7. Fee invoicing and payment
8. Waiver / bursary
9. Discipline incident
10. Boarding allocation & exeat
11. Parent portal
12. Term close & year-end promotion
13. Library lending (summary)
14. Error and edge cases
15. Online admission application
16. Expense approval

---

## 1. Login & First-Time Setup
```mermaid
flowchart TD
  A[Open login page] --> B{Account active?}
  B -- No --> X[Show 'contact school admin']
  B -- Yes --> C[Enter email/phone + password]
  C --> D{Valid?}
  D -- No --> E[Error + attempt counter] --> C
  D -- Yes --> F{First login or temp password?}
  F -- Yes --> G[Force password change] --> H
  F -- No --> H{2FA required?}
  H -- Yes --> I[Enter OTP] --> J
  H -- No --> J[Issue tokens]
  J --> K[Redirect to role dashboard]
```
Rules: 5 failed attempts → 15-min lockout; refresh tokens rotate; forgot-password sends one-time link/OTP (FR-001 to FR-005).

## 2. School Setup (once per school)
```text
Super Admin
  1. School profile (name, logo, contacts)
  2. Create academic year → terms
  3. Define grades/forms → streams → class capacity
  4. Define departments → subjects → pathways
  5. Define grading scale + assessment types
  6. Define fee categories & houses/dormitories
  7. Create staff accounts and assign roles
  8. Import students (CSV) and guardians
  9. Activate the term
```
Blocking rule: attendance, marks and invoices cannot be created until an active year and term exist.

## 3. Student Admission (Registrar)
```mermaid
sequenceDiagram
  actor R as Registrar
  participant S as System
  actor P as Parent
  R->>S: Create student (bio, previous school)
  R->>S: Add guardians + upload documents
  S->>S: Generate admission number
  R->>S: Assign grade, stream, pathway, house, day/boarder
  S->>S: Create fee account + admission invoice
  S->>P: SMS/email with portal activation link
  P->>S: Activate account, set password
  S-->>R: Status = Active
```
Validations: duplicate detection (name + DOB + guardian phone), unique admission number, required guardian with phone.

## 4. Daily Attendance (Teacher)
```mermaid
flowchart TD
  A[Teacher opens Attendance] --> B[Select class + date/period]
  B --> C[List loads, default Present]
  C --> D[Mark exceptions: Absent / Late / Excused]
  D --> E[Submit]
  E --> F{Already submitted?}
  F -- Yes --> G[Edit allowed same day; later needs override]
  F -- No --> H[Save]
  H --> I[Queue parent notifications for Absent]
  I --> J[Update dashboard + reports]
```
Edge cases: substitute teacher, student transferred mid-day, public holiday (blocked by calendar).

## 5. CBC Assessment: Record, Review, Lock
```mermaid
flowchart TD
  A[Academic Admin / CBC Coordinator: plan term assessments, mode, scale, weights] --> B[Teacher picks year · term · grade · learning area]
  B --> C[Select class or learner]
  C --> D[Record evidence: project, practical, test, observation]
  D --> E{Assessment mode}
  E -- Level --> F[Pick performance level]
  E -- Marks --> G[Enter score → level via configured bands]
  E -- Rubric --> H[Rate each criterion → derived level]
  F --> I[Add strengths, areas to improve, next steps]
  G --> I
  H --> I
  I --> J[Save draft / autosave]
  J --> K[Teacher submits for review]
  K --> L{CBC Coordinator / Deputy review}
  L -- Return with reason --> B
  L -- Approve --> M[Academic Admin locks]
  M --> N[System computes learning-area levels + support flags]
```
Review chain is configurable (teacher → CBC coordinator → deputy → principal). Returned items notify the teacher with the reason.
Corrections after lock: teacher requests unlock with reason → Academic Admin (Principal above threshold) approves → edit → relock → `result_changes` records old/new values.
Validation: score within `0..max_marks`; level belongs to the assessment's scale; absent/exempt must be explicit.

## 6. Learner Progress & Report Form Publication
```text
Academic Admin: confirm all targets locked (missing results must be marked absent/exempt)
   → compute term learning-area levels (scale version recorded)
   → teachers/class teachers rate competencies and values, add remarks (comment bank helps; teacher edits)
   → class teacher completes consolidated remark → Deputy / Principal remark + approval
   → generate report forms (batch PDF job, school's template per level)
   → publish
   → notify parents ("Report form available")
   → parents/learners view progress and download PDF
```
Class ranking appears only if the school has enabled it. Learners flagged for support (e.g. AE/BE in two consecutive terms) are listed for the class teacher. Parents and learners cannot see unpublished results.

## 7. Fee Invoicing and Payment
```mermaid
sequenceDiagram
  actor B as Bursar
  participant S as System
  actor P as Parent
  B->>S: Define fee structure (grade, term, boarding/day)
  B->>S: Generate term invoices
  S->>P: Invoice notification
  alt Manual payment
    P->>B: Pays at bank/cash/M-Pesa
    B->>S: Record payment (amount, method, ref)
  else M-Pesa integration (Phase 2)
    P->>S: Pays to paybill with admission no.
    S->>S: Callback → match student → record payment
  end
  S->>S: Update ledger, balance
  S-->>P: Receipt PDF + SMS
```
Edge cases: overpayment → credit balance; unknown reference → "unallocated payments" queue; duplicate transaction code rejected.

## 8. Waiver / Bursary
```text
Bursar creates request (student, amount, reason, attachments)
   → Principal reviews → Approve / Reject (with note)
   → On approve: credit note posted to ledger
   → Parent notified; audit logged
```

## 9. Discipline Incident
```mermaid
flowchart LR
  A[Teacher reports incident] --> B[Deputy reviews]
  B --> C{Severity}
  C -- Minor --> D[Warning / detention]
  C -- Major --> E[Suspension / hearing]
  D --> F[Notify parent]
  E --> F
  F --> G[Record outcome] --> H[Resolved]
```

## 10. Boarding Allocation & Exeat
```text
Boarding Admin: select student → choose dormitory/room/bed (capacity checked) → confirm
Exeat: parent/teacher request → Boarding Admin approves → departure/return logged → missed return triggers alert
```

## 11. Parent Portal
```text
Login → select child (if several) → Overview (attendance %, latest results, fee balance, announcements)
   ├── Results (published only) → download report card
   ├── Attendance calendar
   ├── Fees → statement → pay instructions / receipts
   ├── Timetable
   └── Messages with class teacher
```

## 12. Term Close & Year-End Promotion
```text
Term close: lock marks, publish results, post fee balances forward, archive attendance
Year-end: run promotion wizard
   → preview (Grade 10→11, 11→12, 12→Graduated)
   → exceptions (repeat, transfer, withdraw)
   → confirm → new year class lists created → balances carried forward → graduates archived
```
Wizard is reversible until the new year is activated.

## 13. Library Lending (summary)
Search book → issue to student (due date) → return → overdue triggers fine and reminder.

## 14. Error and Edge Cases
| Situation | Behaviour |
|---|---|
| Teacher not assigned to class | 403, message "You are not assigned to this class" |
| Entering marks after lock | Blocked; "Request unlock" action offered |
| Student moves stream mid-term | History preserved; marks stay with the original class record |
| Parent has two children in different grades | One login, child switcher |
| Offline/flaky connection during mark entry | Drafts saved locally, retried on reconnect |
| SMS fails | Retry 3×, then flagged in message log |

## 15. Online Admission Application
```mermaid
flowchart LR
  A[Parent opens Apply page] --> B[Form + documents + consent]
  B --> C[Reference no. by email/SMS]
  C --> D[Admissions Officer reviews]
  D --> E{Decision}
  E -- Shortlist --> F[Interview / assessment] --> E
  E -- Offer --> G[Offer letter]
  E -- Waitlist / Decline --> H[Notify]
  G --> I[Parent accepts + pays admission fee]
  I --> J[Convert to learner: grade, stream, guardians, portal invite, admission invoice]
```
Rules: save-and-resume link; duplicate detection (name + DOB + guardian phone); intake capacity with waitlist; applicant data retention limit; spam protection on the public form.

## 16. Expense Approval
```text
Bursar records expense (category, vendor, amount, attachment)
   → below threshold: auto-approved   |  above threshold: Principal approves (recorder cannot approve own entry)
   → status paid → counted in income-vs-expenditure and budget variance reports
   → audit logged
```

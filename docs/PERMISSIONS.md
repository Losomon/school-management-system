# Permissions

## 1. Overview

The system uses Role-Based Access Control (RBAC).

Each permission follows:

```text
resource.action
```

Examples:

```text
students.view
students.create
students.update
students.delete

marks.view
marks.create
marks.update
marks.delete
```

---

# 2. Permission Actions

The standard actions are:

- `view`
- `create`
- `update`
- `delete`
- `export`
- `approve`
- `publish`

---

# 3. Student Permissions

```text
students.view
students.create
students.update
students.delete
students.export
students.approve
students.transfer       # transfer in/out, withdrawal (Principal approval configurable)
```

---

# 4. Academic Permissions

```text
academic.view
academic.create
academic.update
academic.delete

classes.view
classes.create
classes.update
classes.delete

subjects.view
subjects.create
subjects.update
subjects.delete

pathways.view
pathways.create
pathways.update
pathways.delete
```

---

# 5. Attendance Permissions

```text
attendance.view
attendance.create
attendance.update
attendance.export
```

Teachers can create attendance only for assigned classes.

---

# 6. Assessment Permissions

```text
assessments.view
assessments.create
assessments.update
assessments.delete

marks.view
marks.create
marks.update
marks.export

results.view
results.publish
results.export
```

---

# 7. Finance Permissions

```text
fees.view
fees.create
fees.update
fees.delete

payments.view
payments.create
payments.update
payments.reverse        # reversal creates a new ledger entry; reason required

adjustments.view        # waivers, bursaries, scholarships
adjustments.create      # request (Bursar)
adjustments.approve     # approve/reject (Principal); requester cannot approve own request

receipts.view
receipts.create
receipts.export

finance_reports.view
finance_reports.export
```

---

# 8. Communication Permissions

```text
announcements.view
announcements.create
announcements.update
announcements.delete
announcements.publish

messages.view
messages.create

notifications.view
notifications.send
```

---

# 9. Library Permissions

```text
books.view
books.create
books.update
books.delete

loans.view
loans.create
loans.update

fines.view
fines.create
fines.update
```

---

# 10. Boarding Permissions

```text
dormitories.view
dormitories.create
dormitories.update
dormitories.delete

rooms.view
rooms.create
rooms.update

beds.view
beds.create
beds.update

boarding_attendance.view
boarding_attendance.create
boarding_attendance.update
```

---

# 11. Medical Permissions

```text
medical.view
medical.create
medical.update
medical.export
medical.breakglass      # audited emergency access; reason required; not granted to any role by default
```

Medical permissions should be restricted to authorized medical personnel and designated administrators.

---

# 12. Discipline Permissions

```text
discipline.view
discipline.create
discipline.update
discipline.delete
discipline.export
```

---

# 13. Transport Permissions

```text
vehicles.view
vehicles.create
vehicles.update
vehicles.delete

drivers.view
drivers.create
drivers.update

routes.view
routes.create
routes.update
routes.delete
```

---

# 14. Inventory Permissions

```text
inventory.view
inventory.create
inventory.update
inventory.delete
inventory.export
```

---

# 15. System Permissions

```text
users.view
users.create
users.update
users.delete

roles.view
roles.create
roles.update
roles.delete

permissions.view
permissions.update

settings.view
settings.update

audit_logs.view
```

---

# 15A. CBC Permissions

```text
curriculum.view / create / update / delete        # learning areas, strands, sub-strands, outcomes
rating_scales.view / create / update / delete     # performance levels, score bands, rubrics

assessment_results.view
assessment_results.create
assessment_results.update
assessment_results.submit     # teacher submits for review
assessment_results.review     # CBC coordinator / academic head returns or approves
assessment_results.lock
assessment_results.unlock     # reason required; Principal above threshold

competencies.view
competencies.rate             # competencies and values ratings

report_forms.view
report_forms.create           # generate
report_forms.approve          # class teacher / head teacher approval chain
report_forms.publish
report_forms.export

progress.view                 # learner progress profile
```

Rule: parents and learners only receive results after `report_forms.publish` / `results.publish`.
`marks.*` and `results.*` remain for marks-based assessment modes; CBC level/rubric recording uses `assessment_results.*`.

---

# 15B. People & Operations Permissions

```text
guardians.view / create / update / delete
staff.view / create / update / delete / export
timetable.view / create / update / delete
assignments.view / create / update / delete / submit / grade
calendar.view / create / update / delete
documents.view / create / delete
houses.view / create / update / delete / award
exeats.view / create / approve
dashboard.view
reports.view / export
backups.view / create
```

---

# 15C. Admissions, Finance Operations & Website Permissions

```text
applications.view / review / decide / convert     # online admissions workflow
expenses.view / create / update / delete / approve  # approver cannot approve own entry
budgets.view / create / update / delete
website.view / update / publish                   # public pages, news, gallery, events
contact_messages.view / update                    # public contact form inbox
```

---

# 15D. Single source of truth

The machine-readable catalogue is `packages/shared/src/permissions.ts`. If this document and the code differ, the code wins and this document must be updated in the same pull request. The default role grants are in the same file (`DEFAULT_ROLE_GRANTS`) and are seeded by `pnpm db:seed`.

# 16. Scope

Permissions should support scopes.

Examples:

```text
ALL
SCHOOL
DEPARTMENT
CLASS
SUBJECT
SELF
CHILDREN
```

Example:

```text
Teacher
marks.create
scope = ASSIGNED_SUBJECTS
```

Parent:

```text
results.view
scope = OWN_CHILDREN
```

Student:

```text
results.view
scope = SELF
```

This prevents users from accessing unrelated records.

---

# 17. Permission Enforcement

Permissions must be enforced at:

1. Frontend
2. Backend/API
3. Database/data-access layer where appropriate

Frontend hiding alone is not security.

The backend must always validate authorization.

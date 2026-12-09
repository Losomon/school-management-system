# EXPERIENCE-MAP.md: the 21 experiences

Source of truth in code: `apps/web/src/experiences/registry.ts` (tested). In the code there are 21 role IDs; `GUEST` is served by the public site, and `ACADEMIC_ADMIN` and `CBC_COORDINATOR` share one experience, giving 19 authenticated experiences.

## Authenticated (19)

| # | Experience | Roles | Family | Shell | Device | Top tasks |
|---|---|---|---|---|---|---|
| 1 | Super Administrator | SUPER_ADMIN | Console | App | Desktop | Manage users, roles, settings; read audit log; backups |
| 2 | School Administrator | SCHOOL_ADMIN | Console | App | Desktop | Learner and staff administration, calendar, announcements |
| 3 | Principal | PRINCIPAL | Oversight | App | Both | See school health; approve report forms, waivers, expenses; announce |
| 4 | Deputy Principal | DEPUTY_PRINCIPAL | Oversight | App | Both | Attendance exceptions, discipline, assessment completion, unlock requests |
| 5 | Academic Admin / CBC Coordinator | ACADEMIC_ADMIN, CBC_COORDINATOR | Academic | App | Desktop | Plan assessments, review submissions, lock, publish report forms |
| 6 | Head of Department | HOD | Academic | App | Desktop | Review department submissions and performance |
| 7 | Teacher | TEACHER | Academic | App | Both | Take attendance, record assessments, give feedback |
| 8 | Class Teacher | CLASS_TEACHER | Academic | App | Both | Class progress, remarks, report-form checklist, parent messages |
| 9 | Accountant / Bursar | ACCOUNTANT | Desk | App | Desktop | Record payments, issue receipts, chase arrears, approve expenses |
| 10 | Admissions Officer | ADMISSIONS_OFFICER | Desk | App | Desktop | Review applications, interviews, offers, convert to learner |
| 11 | Librarian | LIBRARIAN | Desk | App | Both | Issue, return, fines, catalogue |
| 12 | Boarding Administrator | BOARDING_ADMIN | Welfare | App | Both | Roll call, bed allocation, exeats |
| 13 | Medical Staff | MEDICAL_STAFF | Welfare | App | Both | Record visits, view allergies, follow-ups |
| 14 | Transport Administrator | TRANSPORT_ADMIN | Desk | App | Desktop | Routes, vehicles, assignments |
| 15 | Inventory Officer | INVENTORY_OFFICER | Desk | App | Both | Assets, stock movements, maintenance |
| 16 | ICT Administrator | ICT_ADMIN | Console | App | Desktop | System health, integrations, user support |
| 17 | Website Editor | WEBSITE_EDITOR | Studio | App | Desktop | News, pages, gallery, contact inbox |
| 18 | Parent / Guardian | PARENT | Family | Mobile | Mobile | See report, attendance, fees; message the school |
| 19 | Learner | STUDENT | Family | Mobile | Mobile | Timetable, assignments, own progress |

## Public (2), in `apps/site`

| # | Surface | Access | Top tasks |
|---|---|---|---|
| 20 | Public school website | No login | Learn about the school, read news, see events, contact |
| 21 | Online admission portal | Public application; staff review via login (#10) | Apply, upload documents, track status |

## Multi-role users
Roles in the **same family merge** (Teacher + Class Teacher + HOD = one Academic workspace with the union of menus and actions). Roles in **different families** (Teacher + Deputy Principal) get a **"View as"** switcher in the top bar; the highest-priority experience loads first (priority = registry order).

## Differences within a family are configuration, not code
| Family | What varies per role |
|---|---|
| Console | Which settings sections appear; ICT Admin gets system health, School Admin gets school settings |
| Oversight | Principal: approvals and finance KPIs; Deputy: attendance, discipline, cover |
| Academic | Teacher: own allocations only; Class Teacher: whole class + remarks; HOD: department; Coordinator: school-wide review |
| Desk | Different primary page and widgets; same table, form and print components |
| Welfare | Boarding vs medical data, with stricter masking on medical |
| Family | Parent sees fees and messages; Learner view is simpler and may be disabled for lower grades |

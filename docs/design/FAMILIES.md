# FAMILIES.md: the unique design of each interface family

Each family has a **design signature**: its own layout, density, navigation and hero component, built from the same tokens, so the product feels like one system but each role feels designed for it.

| Family | Density | Primary device | Navigation | Hero component | Tone |
|---|---|---|---|---|---|
| Console | High | Desktop | Sidebar + tabs | Data table + side drawer | Precise, safe |
| Oversight | Medium | Desktop + tablet | Sidebar, KPI strip | KPI cards + approvals queue | Confident, summarised |
| Academic | Medium-high | Desktop + phone | Sidebar + **context bar** | **Entry grid** + level chips | Efficient, supportive |
| Desk | High | Desktop | Sidebar + global search | Ledger / pipeline | Fast, accurate |
| Welfare | Medium | Tablet + phone | Sidebar, alert banner | Roll-call list, record card | Careful, private |
| Family | Low | **Phone** | **Bottom tabs** | Child summary card | Warm, plain |
| Studio | Medium | Desktop | Sidebar + editor | WYSIWYG editor + preview | Creative, guided |

---

## 1. Console (Super Admin, School Admin, ICT Admin)
**Built:** Users, Roles & permissions, Audit log. **To build:** School settings, Backups, System health, Integrations.

**Layout:** page header (title, primary action) → filter bar → table → right-hand drawer for details.
```text
Users                                   [ + Add user ]
[ Search…        ] [Role ▾] [Status ▾]
┌──────────────┬──────────────┬───────────────┬────────┬────────────┐
│ Name         │ Contact      │ Roles         │ Status │ Actions    │
└──────────────┴──────────────┴───────────────┴────────┴────────────┘
```
**Design rules:** destructive actions use a confirm dialog that states the consequence; reasons are captured where audited; temporary secrets are shown once with a copy button; role editor shows a diff before saving (planned).
**States:** loading skeleton rows, empty ("No users match"), error with request id, forbidden (permission message, not a blank page).

## 2. Oversight (Principal, Deputy Principal)
**Goal:** "How is the school doing and what needs my decision?" in under 10 seconds.
```text
┌ Learners 1,248 ┬ Attendance today 94.6% ┬ Fees collected 78% ┬ Needing support 42 ┐
├ Approvals (7): report forms (3) · waivers (2) · expenses (1) · unlock (1)          ┤
├ Attendance trend (30 d)               │ Levels by learning area (stacked bar)      ┤
├ Recent activity (audit feed)          │ Upcoming events                            ┤
└───────────────────────────────────────────────────────────────────────────────────┘
```
**Rules:** every number is clickable to its filtered report; one **approvals queue** with approve/return in place; trends beside totals; no chart without a headline sentence ("Attendance fell 3% this week"). Deputy swaps finance for discipline, cover and assessment completion.

## 3. Academic workspace (Academic Admin / CBC Coordinator, HOD, Teacher, Class Teacher)
The most important family. **Context bar** is always visible: `Year 2026 · Term 2 · Grade 8 East · Mathematics`. Changing it re-scopes every screen.

**Entry grid** (the hero):
```text
Mathematics · Grade 8 East · End-term (mode: level)        Status: Draft  ● Saved 10:42
┌────┬──────────────────┬─────────────────────────────┬───────────┬──────────┐
│ #  │ Learner          │ Level                       │ Evidence  │ Feedback │
├────┼──────────────────┼─────────────────────────────┼───────────┼──────────┤
│ 1  │ Brian Mwangi     │ [EE1][EE2][ME1][ME2][AE1]…  │ 📎 2      │ ✎        │
│ 2  │ Faith Achieng    │ [EE1][EE2][ME1●][ME2]…      │ +         │ ✎        │
└────┴──────────────────┴─────────────────────────────┴───────────┴──────────┘
                                          [ Save draft ]   [ Submit for review ]
```
**Rules**
- Mode decides the control: level chips (phone-friendly), numeric cell with derived level, or rubric rows.
- Keyboard: arrows, Tab, Enter; number keys select levels; autosave with visible status.
- Status chip flow Draft → Submitted → Returned/Approved → Locked; locked grids are read-only with "Request unlock".
- A returned grid shows the reviewer's reason as a banner at the top.
- Evidence and feedback open in a drawer so the grid stays in view.

**Role variants**
| Role | Sees | Primary actions |
|---|---|---|
| Teacher | Own allocations only | Record, feedback, submit |
| Class Teacher | Whole class | Remarks, competencies and values, report-form checklist, parent messages |
| HOD | Department | Review, performance by subject |
| Academic Admin / CBC Coordinator | School-wide | Plan assessments, review queue, moderation, lock/unlock, generate and publish report forms |

**Other screens:** Planning, Review queue (approve/return with reason), Learner progress profile (levels per term, trend arrows, competencies, values, support flags), Report form preview and batch generate, Curriculum setup.

## 4. Desk (Accountant, Admissions Officer, Librarian, Inventory Officer, Transport Admin)
**Principle:** the user is processing a queue of transactions; optimise for speed and accuracy.
```text
Record payment                             Global search: [ learner / adm no / receipt ]
Learner: [ Brian Mwangi · 1042 ▾ ]  Balance KSh 15,000
Amount [ 15,000 ]  Method [ M-Pesa ▾ ]  Reference [ SJK4X2LQ9P ]
                                       [ Record & print receipt ]
```
**Rules:** keyboard-first forms; duplicate reference blocked inline; receipts and statements have print layouts; ledger rows are append-only with reversals shown as new lines. Admissions is a **pipeline** (Submitted · Review · Interview · Offered · Accepted · Enrolled) with a detail pane and a prominent "Convert to learner" action. Library, Inventory and Transport use the same table, scanner/search and movement-log components.

## 5. Welfare (Boarding Admin, Medical Staff)
**Principle:** private by default, quick when it matters.
- **Roll call:** a single list with large Present/Absent toggles, a missing-learner banner, tonight's exeats on top.
- **Medical:** record cards show an allergy banner; sensitive fields are masked until the user opens them (the open is logged); no medical data in notifications or exports by default.
- Works on tablet and phone; offline draft for roll call.

## 6. Family portal (Parent, Learner)
**Mobile-first, one-handed, low data.**
```text
[ John Kamau – Grade 8 East ▾ ]
┌ Latest report (Term 2) ──────────────┐
│ Maths ME1 · English ME2 · Science EE2 │  [ Open report ]
└───────────────────────────────────────┘
Attendance 96%      Fee balance KSh 15,000  [ View statement ]
Announcements ▸
────────────────────────────────────────────
Home · Results · Fees · Messages · More
```
**Rules:** level names spelled out on first view ("Meets expectation"); trend arrows with words; only published data; fees and messages respect per-guardian visibility flags; every page loads under 2 s on 3G (budget 150 KB JS per route); Kiswahili strings available. Learner view is simpler, may be parent-only for lower grades.

## 7. Studio (Website Editor)
Editor on the left, live preview on the right; status Draft → Scheduled → Published; image upload requires alt text; gallery items need **photo-consent confirmed** before publish; preview as mobile; contact inbox with spam folder.

---

## Cross-family components (build once, in `design-system/components`)
`LevelChip` (built), `StatCard`, `StatusBadge`, `MoneyText`, `DataTable`, `EntryGrid`, `ApprovalQueue`, `FilterBar`, `Drawer`, `Wizard`, `EmptyState`, `Skeleton`, `ConfirmDialog`, `Toast`, `ContextBar`, `ChildSwitcher`, `Timeline` (audit/history), `PrintLayout`.

## Build order across families
1. Console (done for users, roles, audit) → 2. **Academic** (setup first, then entry grid, review, report forms) → 3. Family (parent view of published report forms) → 4. Desk: Accountant → 5. Oversight → 6. Desk: Admissions + apps/site → 7. Welfare, Studio, remaining desk roles.

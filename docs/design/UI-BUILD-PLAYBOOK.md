# UI-BUILD-PLAYBOOK.md: how to design and build the HSMS interface

How a product designer and a front-end engineer work together to deliver 21 distinct experiences without building 21 apps. Read `README.md` (folder map) first.

## 0. The big idea
**Design in 21 experiences, build in 9 parts.**

```text
21 experiences  =  19 authenticated roles  +  2 public surfaces
Built from      =  7 interface families  +  2 shells  +  1 design system  +  1 public app
```
A role is **configuration** (`experiences/registry.ts`); a family is a **reusable interface**; the design system is the **shared language**. Everything else is composition.

## 1. Roles on the team
| Role | Owns | Hands over |
|---|---|---|
| Product designer (UX) | Research, flows, wireframes, prototypes, usability tests, content | Annotated flows and frames, component specs |
| Visual / system designer | Tokens, components, states, print layouts | Figma library, token table |
| Front-end engineer | Components, shells, families, accessibility, performance | Storybook, tested code |
| Back-end engineer | API, permissions, data | Typed endpoints, test matrix |
| School champions | Reality checks, acceptance | Sign-off per family |
If you are one person, wear the hats in this order, one at a time, never all at once.

## 2. The process: eight steps per family
Run this loop for each family, in the build order from `FAMILIES.md`.

### Step 1. Understand (1–3 days)
- Shadow or interview 3 people from the role: what do they do daily, on what device, with what interruptions?
- Collect real artefacts: the school's report form, fee receipt, attendance register, application form.
- Write **jobs to be done**: "When the term ends, I need every learner's report ready so that parents get them on time."
- Output: a one-page role brief (tasks, frequency, pain points, device, connectivity).

### Step 2. Define the experience (1 day)
- Fill the row in `EXPERIENCE-MAP.md`: top 3–5 tasks, home widgets, quick actions.
- Decide what is **frequent** (one tap from home), **occasional** (in a menu) and **rare** (under settings).
- Output: updated registry entry and success metrics ("take attendance for a class in ≤ 3 taps").

### Step 3. Map the flow (1 day)
- Draw the happy path and the five worst edge cases (offline, locked, no permission, duplicate, wrong data).
- Reuse flows already in `USER-FLOWS.md`; extend them, don't redraw.
- Output: flow diagram and an edge-case table.

### Step 4. Wireframe low-fidelity (1–2 days)
- Phone first for Family/Academic/Welfare; desktop first for Console/Desk/Oversight.
- Content before decoration: use real learner names, real levels, real KSh amounts.
- Output: grayscale frames for each key screen **and every state** (empty, loading, error, forbidden, locked).

### Step 5. Test the wireframe before polishing (1 day)
- Click-through prototype with 3 real users. Ask them to complete the main task; do not explain the screen.
- Record time, errors, hesitation. Fix the top three problems.
- Gate: ≥ 2 of 3 complete the task unaided.

### Step 6. Specify and build the components
- List the components the frames need; check `DESIGN-SYSTEM.md` §4 for what exists. Build missing ones **first**, with the spec template, a Storybook story and tests.
- Build the **shell** and **navigation** from the registry, then the page, then the states.
- Rule: if you copy-paste markup between two pages, it is a component.

### Step 7. Verify against the checklist
Run `QA-CHECKLIST.md`: design review, permissions (API tested), keyboard, screen reader, axe, 360 px, throttled CPU and 3G, privacy, usability.

### Step 8. Demo, learn, record
Demo to the school champion with real data. Capture decisions in `docs/adr/` if architectural, and update `FAMILIES.md` and the API/permission docs in the same PR.

## 3. Build sequence inside `apps/web`

| Stage | What | Where | Done when |
|---|---|---|---|
| A. Foundation | Tokens, primitives, `Can`, AppShell, auth screens, console pages | `design-system/`, `shells/`, `app/`, `families/console/` | **Done** |
| B. Registry | Role → experience mapping | `experiences/registry.ts` | **Done, tested** |
| C. Data layer | TanStack Query, error boundary, toasts | `lib/`, `design-system/patterns/` | Pages load/refresh without custom code |
| D. Core components | DataTable, FilterBar, Drawer, ConfirmDialog, StatCard, EmptyState, Skeleton | `design-system/` | Used by Users and Audit pages (refactor them onto it) |
| E. Experience wiring | After login, load the user's experience: home, widgets, quick actions, "View as" switcher | `experiences/`, `shells/`, `app/` | Each role lands on its own home |
| F. Academic family | Context bar, setup, entry grid, review queue, progress, report forms | `families/academic/`, `features/assessments/` | Full submit → review → lock → publish chain works |
| G. Family portal | MobileShell, child switcher, published reports, fees | `shells/`, `families/family/` | A parent sees a published report on a 360 px phone |
| H. Desk, Oversight, Welfare, Studio | One family at a time | `families/*` | Each passes the QA checklist |
| I. Public site | Website then admissions | `apps/site/` | Lighthouse ≥ 90; application converts to a learner |

### Step E in detail: how roles become experiences
1. After login, call `resolveExperience(user.roles)`.
2. `primary` decides home route, shell (`app` or `mobile`), widgets and quick actions.
3. The sidebar comes from `nav.ts` filtered by the user's **permissions** (not roles), so custom roles and edits in the role editor work automatically.
4. If `needsSwitcher`, show "View as" in the top bar; store the choice in memory (not for permission, only for layout).
5. Dashboard widgets are small components registered by id (`widgets` array) and rendered in a grid; unknown ids are ignored; each widget fetches its own data and handles its own loading/error.

## 4. How to build a page: the recipe
1. **Page file** in `families/<family>/pages/XPage.tsx`: composes components, owns layout only.
2. **Data** from `features/<module>/hooks.ts` (typed, cached, with loading/error).
3. **States first**: write loading, empty, error, forbidden before the happy path.
4. **Forms** use the shared Zod schema; show server errors inline.
5. **Permissions**: `Can` for actions; the route is listed in `nav.ts` with `anyOf`. The API is the real guard.
6. **Strings** from i18n keys; **colours** from tokens; **numbers** with `MoneyText`/`LevelChip`.
7. **Tests**: logic unit tests; one Playwright journey for the critical path.
8. **Docs**: add the screen to `FAMILIES.md` if it introduces a new pattern.

## 5. Engineering standards for UI code
| Topic | Standard |
|---|---|
| Structure | Pages compose; features own data; design-system owns visuals; no cross-imports from `families/*` to another family |
| State | Server state in the query layer; local UI state in components; global state only for auth and experience |
| Styling | Tailwind utilities with tokens; no inline hex; component variants via small typed maps |
| Types | Share API types and Zod schemas from `@hsms/shared`; no `any` |
| Performance | Route-level lazy loading per family; virtualise long lists; images lazy and sized; measure bundle in CI |
| Accessibility | Semantic HTML first, ARIA second; test with keyboard and axe; focus management in dialogs and route changes |
| Resilience | Optimistic UI only where safe; autosave drafts; retry with backoff; offline banner |
| Security | No tokens in localStorage; no PII in URLs or logs; sanitise rich text; CSP; permission checks mirrored by the API |
| Observability | Error boundary reports request id; track task timings for key flows (attendance, entry grid, payment) |

## 6. Design-to-code handoff
- **Figma structure:** Foundations → Components → Patterns → one page per family → Prototypes → Handoff.
- **Naming:** `Family / Screen / State` (e.g. `Academic / EntryGrid / Locked`).
- **Every frame is annotated** with: permission required, data source (API path), validation rules, empty/error copy, analytics event.
- **Tokens sync:** designers change tokens in Figma variables; engineers mirror them in `tokens.css` in the same PR; never edit one without the other.
- **Storybook** is the contract: a component is "done" when its stories cover every state and axe passes.

## 7. Unique-but-consistent: how to give each role its own feel
Use these four levers; leave everything else shared.
1. **Layout density** (Console and Desk dense; Family airy).
2. **Navigation form** (sidebar, context bar, bottom tabs).
3. **Hero component** (table, KPI strip, entry grid, ledger, child card, editor).
4. **Home widgets and quick actions** (from the registry).
Do **not** vary colour palette, typography or component behaviour per role. Consistency is what lets one maintainer support all of them.

## 8. Quality gates and metrics
| Gate | Target |
|---|---|
| Task success in usability test | ≥ 80% unaided on the main task |
| Time on task | Attendance for a class ≤ 60 s; payment recorded ≤ 30 s; entry for 40 learners ≤ 5 min |
| Accessibility | axe: 0 critical/serious; keyboard-complete |
| Performance | Within budgets in `DESIGN-SYSTEM.md` §8 |
| Defects | 0 permission leaks; 0 S1 UI defects at release |
| Adoption (after one term) | ≥ 90% teachers recording in the system; ≥ 60% parents active |

## 9. Common mistakes to avoid
- Building a page per role instead of adding a registry entry.
- Hiding permission failures as blank screens.
- Showing unpublished results to parents (always filter in SQL, then in UI).
- Designing only the happy path.
- Relying on colour alone for CBC levels.
- Putting business rules (score → level) in the UI instead of `@hsms/shared`.
- Starting visual polish before testing the flow with real users.
- Letting tokens drift: change them in one place only.

## 10. Your next UI tasks (in order)
1. Add TanStack Query, `Toast`, `Skeleton`, `EmptyState`, `DataTable`; refactor Users and Audit onto them.
2. Wire the experience registry: role-specific home, widgets and "View as".
3. Build `MobileShell` and the Parent home with mock data to test on a real phone.
4. Start the Academic family: context bar → setup pages → entry grid.
5. Run `QA-CHECKLIST.md` on everything built so far; fix before adding families.

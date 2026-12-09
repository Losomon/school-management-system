# docs/design: UI/UX documentation and where everything goes

**Target:** 21 defined experiences = **19 authenticated role views + 2 public surfaces**, delivered through **7 interface families + 2 shells** (authenticated) and **1 public app** (website + admissions). Not 21 separate apps.

## Read in this order
| # | Document | Purpose |
|---|---|---|
| 1 | [UI-BUILD-PLAYBOOK.md](UI-BUILD-PLAYBOOK.md) | How to design and build the UI, step by step, like a product designer and engineer working together |
| 2 | [EXPERIENCE-MAP.md](EXPERIENCE-MAP.md) | The 21 experiences: role → family → shell → home → top tasks |
| 3 | [FAMILIES.md](FAMILIES.md) | The unique design signature, screens and components of each family |
| 4 | [DESIGN-SYSTEM.md](DESIGN-SYSTEM.md) | Tokens, CBC level styling, components, states, motion, accessibility |
| 5 | [PUBLIC-SITE-AND-ADMISSIONS.md](PUBLIC-SITE-AND-ADMISSIONS.md) | The public website and online admission portal |
| 6 | [QA-CHECKLIST.md](QA-CHECKLIST.md) | Review gates before a screen is "done" |

The older `../UI-UX-SPECIFICATION.md` remains the screen-level spec; this folder is the build plan and design system that supersedes its structure sections.

## Folder map: where things live

```text
hsms/
├── docs/design/                     ← these documents (put your updated design docs here)
│   └── figma/                       ← exported frames, flow diagrams, research notes (optional)
├── apps/
│   ├── web/src/                     ← AUTHENTICATED application (19 role views)
│   │   ├── app/                     router, auth screens, guards, generic pages
│   │   ├── design-system/           tokens · primitives · components · patterns · icons
│   │   ├── shells/                  AppShell (staff) · MobileShell (parent/learner)
│   │   ├── experiences/             registry.ts (role → experience → family → shell), nav.ts
│   │   ├── families/                7 families, each with its own pages/
│   │   │   ├── console/             Super Admin · School Admin · ICT Admin
│   │   │   ├── oversight/           Principal · Deputy Principal
│   │   │   ├── academic/            Academic Admin/CBC Coordinator · HOD · Teacher · Class Teacher
│   │   │   ├── desk/                Accountant · Admissions · Librarian · Inventory · Transport
│   │   │   ├── welfare/             Boarding Admin · Medical Staff
│   │   │   ├── family/              Parent · Learner
│   │   │   └── studio/              Website Editor
│   │   ├── features/                shared domain modules (learners, assessments, finance …)
│   │   ├── i18n/                    strings (English, then Kiswahili)
│   │   └── lib/                     api client, auth context
│   └── site/                        ← PUBLIC website + online admissions (no login)
└── packages/shared/                 types, permission keys, CBC logic used by both apps
```

## Placement rules
1. **A role never gets its own app or its own copy of a page.** It gets an entry in `experiences/registry.ts`.
2. **Pages live in a family** (`families/<family>/pages`). If two families need it, move the logic to `features/` and compose it in both.
3. **Visual decisions live in `design-system/tokens`.** No hex colours or magic spacing in components.
4. **Public-site code never imports from `apps/web`** except the token CSS file. Both call the same API.
5. **Anything you change in a design doc that affects behaviour** (permissions, workflow, fields) must also be updated in `PERMISSIONS.md`, `API-SPECIFICATION.md` or `DATABASE-DESIGN.md` in the same pull request.

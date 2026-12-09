# features/

Domain modules shared by several families. A feature owns data access, hooks and domain components; families compose features into role-specific pages.

```text
features/
├── learners/      list, profile, admission wizard, import
├── assessments/   planning, entry grid, review, locking
├── attendance/    take attendance, reports
├── report-forms/  generate, remarks, approve, publish
├── finance/       fee structures, invoices, payments, ledger
├── admissions/    applications pipeline
├── communication/ announcements, messages
└── …              one folder per API module in apps/api/src/modules
```
Each feature: `api.ts` (typed calls), `hooks.ts`, `components/`, `schemas.ts` (reuse `@hsms/shared`). Features never import from `families/`.

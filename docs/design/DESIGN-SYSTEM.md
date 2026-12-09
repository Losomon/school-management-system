# DESIGN-SYSTEM.md

Tokens live in `apps/web/src/design-system/tokens/tokens.css`; CBC level styling in `levels.ts`. The public site imports the same tokens.

## 1. Principles
1. **Clarity over decoration.** A school system is used under time pressure. Plain, high-contrast, familiar patterns.
2. **Meaning is never colour alone.** Status and levels always carry text or an icon.
3. **Thumb first.** Parent and teacher flows work one-handed at 360 px.
4. **Safe by design.** Destructive, irreversible or audited actions are visibly different and ask for a reason.
5. **Honest states.** Every component has loading, empty, error, disabled and permission-denied states.
6. **Fast on weak networks.** Small bundles, skeletons, drafts, retry.

## 2. Foundations
| Token | Value | Use |
|---|---|---|
| Brand | `brand-600 #1E5AA8`, `700 #174A8B`, `50/100` tints | Primary actions, active nav |
| Ink | `900 #0F172A`, `700`, `600`, `500` | Text hierarchy |
| Surfaces | canvas `#F8FAFC`, surface `#FFFFFF`, line `#E2E8F0` | Page, cards, borders |
| Status | ok `#166534/#DCFCE7`, warn `#92400E/#FEF3C7`, danger `#991B1B/#FEE2E2`, info `#1E40AF/#DBEAFE` | Text/background pairs ≥ 4.5:1 |
| Font | Inter with system fallback; tabular numerals for money, marks and levels | |
| Type scale | 12 · 14 · 16 · 18 · 24 · 32; body 14–16, mobile body ≥ 16 | |
| Spacing | 4 px grid (4, 8, 12, 16, 24, 32, 48) | |
| Radius | card 12 px, control 8 px | |
| Elevation | 1 px border + `shadow-card`; dialogs `shadow-lg` | |
| Motion | 150–200 ms ease-out; none for essential feedback when `prefers-reduced-motion` | |
| Touch target | ≥ 44 × 44 px | |
| Breakpoints | 640 · 768 · 1024 · 1280; design 360 px first |

## 3. CBC performance-level design
| Band | Codes | Style | Icon | Meaning (spelled out) |
|---|---|---|---|---|
| Exceeds | EE1 EE2 | Green | ▲ | Exceeds expectation |
| Meets | ME1 ME2 | Blue | ● | Meets expectation |
| Approaches | AE1 AE2 | Amber | ◐ | Approaches expectation |
| Below | BE1 BE2 | Red | ▼ | Below expectation |

Rules: the **code text is always visible**; colour reinforces; printed report forms must read in black-and-white (use code + band name, not colour); parents see the band name in words on first view; trend uses ▲ ▬ ▼ with a text label for screen readers ("improved"); wording is gentle and constructive ("Needs support", never "Fail"). Colours stay fixed across schools so teachers moving between schools aren't confused. Scale names and points are configuration from the school's rating scale.

## 4. Component catalogue
Status: ✅ built · 🔲 to build.

| Layer | Components |
|---|---|
| Primitives | ✅ Button · ✅ Field + input style · ✅ Alert · ✅ Badge · ✅ Modal · ✅ Pager · 🔲 Select/Combobox · 🔲 DatePicker · 🔲 Checkbox/Radio/Switch · 🔲 Tabs · 🔲 Tooltip · 🔲 Toast · 🔲 Skeleton |
| Components | ✅ LevelChip · 🔲 StatCard · 🔲 StatusBadge · 🔲 MoneyText · 🔲 EmptyState · 🔲 Avatar · 🔲 FileUploader · 🔲 ChartCard |
| Data | 🔲 DataTable (sort, filter, column toggle, bulk select, sticky header, server pagination, URL-synced filters) · 🔲 EntryGrid (keyboard grid, autosave, validation) · 🔲 Timeline |
| Patterns | ✅ Can · 🔲 ApprovalQueue · 🔲 FilterBar · 🔲 Wizard · 🔲 ConfirmDialog (with reason) · 🔲 Drawer · 🔲 ContextBar · 🔲 ChildSwitcher · 🔲 PrintLayout |
| Shells | ✅ AppShell · 🔲 MobileShell |

### Component spec template (use for every new component)
```text
Name · purpose · where used (families)
Anatomy (parts) · variants · sizes
States: default, hover, focus, active, disabled, loading, empty, error, read-only (locked), forbidden
Behaviour: keyboard map, touch behaviour, validation, autosave
Accessibility: role, name, focus order, announcements, contrast
Content: labels, helper text, error text (plain language)
Responsive: 360 / 768 / 1280
Props (TypeScript) · tests · Storybook story
```

## 5. Interaction patterns
| Pattern | Rule |
|---|---|
| Forms | Labels above fields; inline, specific errors ("Use at least 10 characters"); focus first error; unsaved-changes prompt; never clear a form on error |
| Entry grids | Autosave with visible status; paste from Excel; keyboard-only operable; clear locked state |
| Approvals | Approve/Return in place; Return requires a reason; status chips; notify the submitter |
| Destructive actions | Confirm dialog naming the consequence; undo where possible; reason captured when audited |
| Search | `/` focuses global search; results grouped and permission-filtered |
| Tables | Server-side pagination, URL-synced filters, column visibility, row actions in a menu on mobile |
| Async jobs | Progress toast → notification when done; downloadable result |
| Offline | Banner; drafts kept locally and synced; clear sync status |
| Errors | Friendly message + request id; retry; never a blank page |
| Permissions | Hide what a user can never use; **explain** (not hide) what they can normally use but can't right now ("Locked after submission") |

## 6. Content design
Plain, respectful, short. "Brian was marked absent today." Dates `13 Oct 2026`; currency `KSh 15,000`; times in EAT. Use "Learner" in the UI. English first, Kiswahili via i18n keys from the first screen. Error messages say what happened and what to do. No jargon (explain "Exceeds expectation" instead of just "EE").

## 7. Accessibility (WCAG 2.1 AA)
Contrast ≥ 4.5:1 (3:1 for large text and UI borders); visible focus ring on every control; full keyboard operation including grids and dialogs (focus trap, Esc closes, focus returns); labelled inputs; `aria-live` for toasts and autosave status; tables use real `<table>` semantics; touch targets ≥ 44 px; respects reduced motion; zoom to 200% without loss; screen-reader names for icons and level chips; forms usable without a mouse.

## 8. Performance budgets
| Surface | Budget |
|---|---|
| Authenticated route (gzip JS) | ≤ 200 KB initial, route-level code splitting |
| Parent/learner route | ≤ 150 KB, LCP ≤ 2.5 s on 4G, usable on 3G |
| Public site | LCP ≤ 2.5 s, CLS < 0.1, Lighthouse performance/SEO/a11y ≥ 90 |
| Tables | Virtualise above 200 rows |
| Images | Responsive sizes, lazy-loaded, profile photos ≤ 200 KB |

## 9. Print and PDF
Report form (A4), receipt (A5 or 80 mm thermal), fee statement (A4), class lists, offer letter. Each has a `PrintLayout` with school logo, consistent margins, page numbers, signature areas; renders correctly in greyscale.

## 10. Theming
One theme at launch (light). Tokens already use CSS variables so dark mode is a later token swap. School logo and primary colour come from Settings but are contrast-checked before applying; level colours are never themeable.

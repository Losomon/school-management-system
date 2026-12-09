# QA-CHECKLIST.md: gates before a screen is "done"

Copy into the pull request description for any UI change.

## Design review
- [ ] Matches the family's signature (layout, density, hero component) in `FAMILIES.md`
- [ ] Uses tokens and existing components; any new component has a spec and story
- [ ] All states designed: loading, empty, error, forbidden, locked/read-only, offline
- [ ] Copy is plain, in i18n keys, uses "Learner"
- [ ] Level chips show the code text; no colour-only meaning

## Engineering
- [ ] Permission gating uses `Can` / `visibleNav`; the **API** enforces the same rule (tested)
- [ ] Data via the typed API client; no secrets or personal data in logs/URLs
- [ ] Forms validated with the shared Zod schema; server errors shown inline
- [ ] No hard-coded colours; no inline magic numbers
- [ ] Route is code-split; bundle within budget
- [ ] Unit tests for logic; Playwright test for the critical journey

## Responsive and device
- [ ] Works at 360, 768, 1280 px; no horizontal page scroll
- [ ] Touch targets ≥ 44 px; one-handed flow for parent/teacher screens
- [ ] Tested on a low-end Android (or throttled CPU) and on slow 3G

## Accessibility
- [ ] Keyboard only: complete the task without a mouse; focus order logical; focus visible
- [ ] Screen reader pass (labels, headings, table semantics, live regions)
- [ ] axe-core: no critical or serious issues
- [ ] Zoom 200%, reduced motion, high-contrast mode checked

## Security and privacy
- [ ] Parents/learners only see **published** data (SQL-level) and own children
- [ ] Sensitive data masked until opened; open is audited
- [ ] No medical/discipline details in notifications, URLs or exports by default
- [ ] Destructive/privileged actions ask for a reason and appear in the audit log

## Usability
- [ ] 3 real users from the target role completed the main task unaided (time and errors noted)
- [ ] Issues triaged; blockers fixed before release

## Release
- [ ] Docs updated (`FAMILIES.md`, API spec, permissions) in the same PR
- [ ] Demoed to a school champion; their feedback recorded

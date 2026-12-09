# shells/

A shell is the frame around a page: navigation, top bar, context bar, notifications. There are **two** authenticated shells.

| Shell | File | Used by | Signature |
|---|---|---|---|
| App shell | `AppShell.tsx` (exists) | all staff experiences | Left sidebar (role-filtered) + top bar; collapses to a drawer below 768 px. A **context bar** (Year · Term · Class) is added for the academic family |
| Mobile shell | `MobileShell.tsx` (to build) | Parent, Learner | Bottom tab bar (Home · Results · Fees · Messages · More), child switcher at the top, large touch targets |

The public site has its own layout in `apps/site`. A shell reads the user's experience from `experiences/registry.ts` and renders only navigation the user may use.

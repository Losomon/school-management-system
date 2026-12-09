# experiences/

The map from **role → experience → family → shell**. One config file drives menus, home route, dashboard widgets and quick actions, so adding a role never means copying a page.

- `registry.ts`: the 19 authenticated experiences (tested: every role maps to exactly one).
- `nav.ts`: the sidebar items and the permissions that reveal them.

Adding an experience: add an entry to `EXPERIENCES`, pick a family, list its widgets, run `pnpm test`. Do not create a new family unless the interaction pattern is genuinely different (see `docs/design/FAMILIES.md`).

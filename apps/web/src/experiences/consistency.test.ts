import { describe, expect, it } from 'vitest';
import { ROUTE_PATHS } from '../app/routes';
import { MOBILE_NAV, NAV } from './nav';
import { EXPERIENCES } from './registry';
import { WIDGETS, WIDGET_IDS } from './widgets/catalog';

describe('registry, widgets, nav and routes agree with each other', () => {
  it('every widget named by an experience exists in the catalogue', () => {
    for (const e of EXPERIENCES)
      for (const id of e.widgets) expect(WIDGETS[id], `${e.id} → ${id}`).toBeDefined();
  });
  it('no orphan widgets: every catalogue entry is used by some experience', () => {
    const used = new Set(EXPERIENCES.flatMap((e) => e.widgets));
    expect(WIDGET_IDS.filter((id) => !used.has(id))).toEqual([]);
  });
  it('widget ids are unique and links point at real routes', () => {
    expect(new Set(WIDGET_IDS).size).toBe(WIDGET_IDS.length);
    const known = new Set(['/', ...ROUTE_PATHS]);
    for (const w of Object.values(WIDGETS))
      if (w.href) expect(known.has(w.href), `${w.id} → ${w.href}`).toBe(true);
  });
  it('every menu item, mobile tab and quick action has a route', () => {
    const known = new Set(['/', ...ROUTE_PATHS]);
    for (const n of NAV) expect(known.has(n.to), `nav ${n.to}`).toBe(true);
    for (const n of MOBILE_NAV) expect(known.has(n.to), `mobile ${n.to}`).toBe(true);
    for (const e of EXPERIENCES)
      for (const q of e.quickActions) expect(known.has(q.to), `${e.id} ${q.to}`).toBe(true);
  });
  it('routes are unique', () => {
    expect(new Set(ROUTE_PATHS).size).toBe(ROUTE_PATHS.length);
  });
});

import { defaultPermissionsFor, type RoleId } from '@hsms/shared';
import { describe, expect, it } from 'vitest';
import { MOBILE_NAV, NAV, visibleMobileNav, visibleNav } from './nav';
import { EXPERIENCES, experienceForRole } from './registry';

describe('visibleNav', () => {
  it('always shows Home and hides everything else without permissions', () => {
    expect(visibleNav({}).map((i) => i.label)).toEqual(['Home']);
  });
  it('shows admin screens only with the matching permission', () => {
    const labels = visibleNav({ 'users.view': ['SYSTEM'], 'audit_logs.view': ['SYSTEM'] }).map(
      (i) => i.label,
    );
    expect(labels).toEqual(['Home', 'Users', 'Audit log']);
  });
  it('nav items have unique routes', () => {
    expect(new Set(NAV.map((n) => n.to)).size).toBe(NAV.length);
  });
});

describe('every staff experience gets a usable menu from its default permissions', () => {
  for (const e of EXPERIENCES.filter((x) => x.shell === 'app')) {
    it(`${e.id}: more than just Home, and its quick actions are reachable`, () => {
      const perms = defaultPermissionsFor(e.roles);
      const items = visibleNav(perms);
      expect(items.length, e.id).toBeGreaterThan(1);
      const reachable = new Set(items.map((i) => i.to));
      for (const q of e.quickActions) {
        expect(
          reachable.has(q.to),
          `${e.id} quick action "${q.label}" → ${q.to} must be in the role's menu`,
        ).toBe(true);
      }
    });
  }
  it('mobile navigation follows permissions: learners do not get a Fees tab', () => {
    const labels = (r: 'PARENT' | 'STUDENT') =>
      visibleMobileNav(defaultPermissionsFor([r])).map((i) => i.label);
    expect(labels('PARENT')).toEqual(['Home', 'Results', 'Fees', 'Messages', 'More']);
    expect(labels('STUDENT')).toEqual(['Home', 'Results', 'More']);
  });
  it('mobile experiences use the bottom navigation', () => {
    expect(MOBILE_NAV).toHaveLength(5);
    for (const role of ['PARENT', 'STUDENT'] as const)
      expect(experienceForRole(role)?.shell).toBe('mobile');
  });
  it('sensitive menus stay hidden from roles that must not see them', () => {
    const labels = (r: RoleId) => visibleNav(defaultPermissionsFor([r])).map((i) => i.label);
    expect(labels('ICT_ADMIN')).not.toContain('Medical');
    expect(labels('TEACHER')).not.toContain('Finance');
    expect(labels('ACCOUNTANT')).not.toContain('Medical');
    expect(labels('SUPER_ADMIN')).not.toContain('Learners');
  });
});

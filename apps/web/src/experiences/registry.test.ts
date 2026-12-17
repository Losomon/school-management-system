import { ROLES } from '@hsms/shared';
import { describe, expect, it } from 'vitest';
import {
  ALL_FAMILIES,
  EXPERIENCES,
  PUBLIC_ROLES,
  experienceForRole,
  resolveExperience,
} from './registry';

describe('experience registry', () => {
  it('defines exactly 19 authenticated experiences across 7 families', () => {
    expect(EXPERIENCES).toHaveLength(19);
    expect(new Set(EXPERIENCES.map((e) => e.family))).toEqual(new Set(ALL_FAMILIES));
    expect(new Set(EXPERIENCES.map((e) => e.id)).size).toBe(19);
  });

  it('covers every role exactly once (GUEST is served by the public site)', () => {
    for (const role of ROLES) {
      if (PUBLIC_ROLES.includes(role)) continue;
      const owners = EXPERIENCES.filter((e) => e.roles.includes(role));
      expect(owners, role).toHaveLength(1);
    }
    expect(experienceForRole('GUEST')).toBeUndefined();
  });

  it('Academic Admin and CBC Coordinator share one experience', () => {
    expect(experienceForRole('ACADEMIC_ADMIN')).toBe(experienceForRole('CBC_COORDINATOR'));
  });

  it('parents and learners get the mobile shell; staff get the app shell', () => {
    expect(experienceForRole('PARENT')?.shell).toBe('mobile');
    expect(experienceForRole('STUDENT')?.shell).toBe('mobile');
    expect(experienceForRole('TEACHER')?.shell).toBe('app');
  });

  it('every experience has widgets and at least one quick action', () => {
    for (const e of EXPERIENCES) {
      expect(e.widgets.length, e.id).toBeGreaterThan(2);
      expect(e.quickActions.length, e.id).toBeGreaterThan(0);
    }
  });
});

describe('resolveExperience', () => {
  it('merges roles in the same family without a switcher', () => {
    const r = resolveExperience(['TEACHER', 'CLASS_TEACHER', 'HOD']);
    expect(r.families).toEqual(['academic']);
    expect(r.needsSwitcher).toBe(false);
    expect(r.available).toHaveLength(3);
  });
  it('offers a switcher across families and prefers leadership', () => {
    const r = resolveExperience(['TEACHER', 'DEPUTY_PRINCIPAL']);
    expect(r.primary?.id).toBe('deputy-principal');
    expect(r.needsSwitcher).toBe(true);
  });
  it('returns null for users with no known role', () => {
    expect(resolveExperience([]).primary).toBeNull();
  });
});

import { describe, expect, it } from 'vitest';
import { DEFAULT_ROLE_GRANTS, PERMISSIONS, defaultPermissionsFor } from './permissions';

describe('permissions catalogue', () => {
  it('has unique keys in resource.action format', () => {
    expect(new Set(PERMISSIONS).size).toBe(PERMISSIONS.length);
    for (const p of PERMISSIONS) expect(p).toMatch(/^[a-z_]+\.[a-z_]+$/);
  });
  it('every seeded grant references a known permission', () => {
    const known = new Set<string>(PERMISSIONS);
    for (const grants of Object.values(DEFAULT_ROLE_GRANTS))
      for (const g of grants ?? []) expect(known.has(g.permission)).toBe(true);
  });
  it('super admin cannot read medical or learner results by default', () => {
    const keys = (DEFAULT_ROLE_GRANTS.SUPER_ADMIN ?? []).map((g) => g.permission as string);
    expect(keys).not.toContain('medical.view');
    expect(keys).not.toContain('results.view');
  });
  it('parents cannot edit assessment results', () => {
    const keys = (DEFAULT_ROLE_GRANTS.PARENT ?? []).map((g) => g.permission as string);
    expect(keys.some((k) => k.startsWith('assessment_results.'))).toBe(false);
    expect(keys.some((k) => k.endsWith('.update'))).toBe(false);
  });
  it('teachers cannot see finance', () => {
    const keys = (DEFAULT_ROLE_GRANTS.TEACHER ?? []).map((g) => g.permission as string);
    expect(keys.some((k) => /^(fees|payments|receipts|finance_reports|expenses)\./.test(k))).toBe(
      false,
    );
  });
  it('keeps sensitive data away from technical and unrelated roles', () => {
    const keys = (role: keyof typeof DEFAULT_ROLE_GRANTS) =>
      (DEFAULT_ROLE_GRANTS[role] ?? []).map((g) => g.permission as string);
    expect(
      keys('ICT_ADMIN').some((k) =>
        /^(medical|results|fees|payments|assessment_results)\./.test(k),
      ),
    ).toBe(false);
    expect(keys('DEPUTY_PRINCIPAL').some((k) => /^(fees|payments|medical)\./.test(k))).toBe(false);
    expect(keys('LIBRARIAN').some((k) => /^(medical|fees|discipline)\./.test(k))).toBe(false);
    expect(keys('MEDICAL_STAFF')).toContain('medical.view');
    for (const role of [
      'PRINCIPAL',
      'TEACHER',
      'ACCOUNTANT',
      'PARENT',
      'BOARDING_ADMIN',
    ] as const) {
      expect(keys(role)).not.toContain('medical.view');
    }
  });
  it('only GUEST is left without grants (public visitors use the public site)', () => {
    const empty = Object.keys(DEFAULT_ROLE_GRANTS);
    expect(empty).not.toContain('GUEST');
  });
  it('defaultPermissionsFor unions roles and scopes', () => {
    const p = defaultPermissionsFor(['TEACHER', 'CLASS_TEACHER']);
    expect(p['students.view']).toEqual(expect.arrayContaining(['ASSIGNED_CLASSES', 'CLASS']));
    expect(defaultPermissionsFor(['GUEST'])).toEqual({});
  });
});

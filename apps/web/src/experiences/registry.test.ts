import { describe, expect, it } from 'vitest';
import type { RoleId } from '@hsms/shared';
import { resolveExperience, resolveShell, familiesFor, needsSwitcher, findExperience, EXPERIENCES } from './registry';

describe('experience registry', () => {
  it('covers all 19 role experiences with no duplicate roles', () => {
    const allRoles = EXPERIENCES.flatMap((e) => e.roles);
    const unique = new Set(allRoles);
    expect(allRoles.length).toBe(unique.size);
    // CBC_COORDINATOR shares an experience with ACADEMIC_ADMIN -> 20 role ids, 19 experiences
    expect(EXPERIENCES.length).toBe(19);
    expect(allRoles).toContain('CBC_COORDINATOR');
    expect(allRoles).toContain('ACADEMIC_ADMIN');
  });

  it('maps every known role id to exactly one experience', () => {
    const known: RoleId[] = [
      'SUPER_ADMIN', 'SCHOOL_ADMIN', 'ICT_ADMIN', 'PRINCIPAL', 'DEPUTY_PRINCIPAL',
      'ACADEMIC_ADMIN', 'CBC_COORDINATOR', 'HOD', 'TEACHER', 'CLASS_TEACHER',
      'ACCOUNTANT', 'ADMISSIONS_OFFICER', 'LIBRARIAN', 'INVENTORY_OFFICER', 'TRANSPORT_ADMIN',
      'BOARDING_ADMIN', 'MEDICAL_STAFF', 'WEBSITE_EDITOR', 'PARENT', 'STUDENT',
    ];
    for (const role of known) {
      expect(findExperience(role)).toBeDefined();
    }
  });

  it('resolves SUPER_ADMIN to the console family / app shell', () => {
    const exp = resolveExperience(['SUPER_ADMIN']);
    expect(exp?.family).toBe('console');
    expect(exp?.shell).toBe('app');
    expect(exp?.home).toBe('/');
  });

  it('maps academic admin and CBC coordinator to the same experience', () => {
    const a = resolveExperience(['ACADEMIC_ADMIN']);
    const b = resolveExperience(['CBC_COORDINATOR']);
    expect(a?.family).toBe('academic');
    expect(b?.family).toBe('academic');
    expect(a?.home).toBe(b?.home);
  });

  it('resolves parent/student to family family / mobile shell', () => {
    expect(resolveExperience(['PARENT'])?.shell).toBe('mobile');
    expect(resolveExperience(['STUDENT'])?.shell).toBe('mobile');
    expect(resolveExperience(['PARENT'])?.family).toBe('family');
    expect(resolveExperience(['STUDENT'])?.family).toBe('family');
  });

  it('resolves website editor to studio family / app shell', () => {
    expect(resolveExperience(['WEBSITE_EDITOR'])?.family).toBe('studio');
    expect(resolveExperience(['WEBSITE_EDITOR'])?.shell).toBe('app');
  });

  it('picks the first matching experience when a user has multiple roles', () => {
    const exp = resolveExperience(['TEACHER', 'PARENT']);
    // TEACHER appears before PARENT in the list
    expect(exp?.family).toBe('academic');
  });

  it('detects switcher need for users spanning two families', () => {
    expect(needsSwitcher(['TEACHER', 'PARENT'])).toBe(true);
    expect(needsSwitcher(['SUPER_ADMIN', 'SCHOOL_ADMIN'])).toBe(false);
    expect(needsSwitcher(['PARENT'])).toBe(false);
    expect(needsSwitcher(['PARENT', 'STUDENT'])).toBe(false);
  });

  it('lists families for a user', () => {
    expect(familiesFor(['TEACHER', 'PARENT'])).toEqual(['academic', 'family']);
    expect(familiesFor(['SUPER_ADMIN'])).toEqual(['console']);
  });

  it('defaults shell to app when no role matches', () => {
    expect(resolveShell(['GUEST'])).toBe('app');
    expect(resolveShell([])).toBe('app');
  });
});

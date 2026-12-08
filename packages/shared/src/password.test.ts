import { describe, expect, it } from 'vitest';
import { checkPassword } from './password';
import { changePasswordSchema, createUserSchema, setRolePermissionsSchema } from './schemas';

describe('checkPassword', () => {
  it('rejects short, common and repeated passwords', () => {
    expect(checkPassword('short1')).toMatch(/at least/);
    expect(checkPassword('Password123')).toMatch(/common/);
    expect(checkPassword('aaaaaaaaaaaa')).toMatch(/repeating/);
  });
  it('rejects passwords containing the identifier', () => {
    expect(checkPassword('t.otieno-2026!', 't.otieno@school.ke')).toMatch(/must not contain/);
  });
  it('accepts a reasonable passphrase', () => {
    expect(checkPassword('blue-Mango-river-42')).toBeNull();
  });
});

describe('admin schemas', () => {
  it('requires email or phone for new users', () => {
    expect(createUserSchema.safeParse({ full_name: 'Jane Doe', roles: ['TEACHER'] }).success).toBe(
      false,
    );
    expect(
      createUserSchema.safeParse({
        full_name: 'Jane Doe',
        email: 'Jane@School.ke',
        roles: ['TEACHER'],
      }),
    ).toMatchObject({ success: true, data: { email: 'jane@school.ke' } });
  });
  it('validates scopes in role grants', () => {
    expect(
      setRolePermissionsSchema.safeParse({
        grants: [{ permission: 'students.view', scope: 'NOPE' }],
      }).success,
    ).toBe(false);
  });
  it('enforces password policy on change', () => {
    expect(
      changePasswordSchema.safeParse({ current_password: 'x', new_password: 'password123' })
        .success,
    ).toBe(false);
  });
});

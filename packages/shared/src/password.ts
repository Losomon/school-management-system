/** Password policy (docs/SECURITY.md §4): min 10 chars, not common, no forced rotation. */
const COMMON = new Set([
  'password',
  'password1',
  'password12',
  'password123',
  'password1234',
  'passw0rd123',
  '1234567890',
  '12345678910',
  '0123456789',
  'qwertyuiop',
  'qwerty12345',
  'qwerty123456',
  'iloveyou123',
  'admin12345',
  'administrator',
  'letmein123',
  'welcome123',
  'welcome1234',
  'changeme123',
  'changeme1234',
  'school12345',
  'schoolpassword',
  'kenya12345',
  'nairobi123',
]);

export const MIN_PASSWORD_LENGTH = 10;

/** Returns an error message, or null if the password is acceptable. */
export function checkPassword(password: string, identifier?: string | null): string | null {
  if (password.length < MIN_PASSWORD_LENGTH)
    return `Use at least ${MIN_PASSWORD_LENGTH} characters`;
  if (password.length > 128) return 'Use at most 128 characters';
  if (COMMON.has(password.toLowerCase())) return 'This password is too common';
  if (/^(.)\1+$/.test(password)) return 'Avoid repeating a single character';
  if (identifier) {
    const local = identifier.toLowerCase().split('@')[0] ?? '';
    if (local.length >= 4 && password.toLowerCase().includes(local))
      return 'Password must not contain your email or phone';
  }
  return null;
}

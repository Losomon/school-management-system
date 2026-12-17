import request from 'supertest';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { DEFAULT_ROLE_GRANTS, ROLES, type PermissionKey } from '@hsms/shared';
import { createTestDb, makeUser, seedTestDb, tokenFor, type TestDb } from './test/harness';

const h = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock('./db/client', () => ({
  get db() {
    return h.db;
  },
  pool: { end: async () => undefined },
}));

import { createApp } from './app';
const app = createApp();

/**
 * Generated authorisation matrix: every guarded route × every role.
 * A route returns 2xx only if the role's seeded grants include the route's permission.
 * When you add a route, add it here — forgetting a guard makes this fail.
 */
const ROUTES: { method: 'get'; path: string; permission: PermissionKey }[] = [
  { method: 'get', path: '/api/v1/users', permission: 'users.view' },
  { method: 'get', path: '/api/v1/roles', permission: 'roles.view' },
  { method: 'get', path: '/api/v1/permissions', permission: 'permissions.view' },
  { method: 'get', path: '/api/v1/audit-logs', permission: 'audit_logs.view' },
  { method: 'get', path: '/api/v1/students', permission: 'students.view' },
  { method: 'get', path: '/api/v1/enquiries', permission: 'contact_messages.view' },
];

// small helper: avoids computed-method chains that formatters split across lines
const hit = (path: string, token?: string) => {
  const req = request(app).get(path);
  return token ? req.set('Authorization', `Bearer ${token}`) : req;
};

const tokens = new Map<string, string>();
let db: TestDb;
beforeAll(async () => {
  db = await createTestDb();
  h.db = db;
  await seedTestDb(db);
  for (const role of ROLES) {
    const id = await makeUser(db, { email: `${role.toLowerCase()}@matrix.test`, role });
    tokens.set(role, tokenFor(id));
  }
});

describe('authorisation matrix (route × role)', () => {
  for (const role of ROLES) {
    describe(role, () => {
      for (const r of ROUTES) {
        const granted = (DEFAULT_ROLE_GRANTS[role] ?? []).some(
          (g) => g.permission === r.permission,
        );
        it(`${r.method.toUpperCase()} ${r.path} → ${granted ? 'allowed' : 'forbidden'}`, async () => {
          const res = await hit(r.path, tokens.get(role));
          if (granted) expect(res.status).toBe(200);
          else expect(res.status).toBe(403);
        });
      }
    });
  }

  it('every route is protected against anonymous access', async () => {
    for (const r of ROUTES) expect((await hit(r.path)).status).toBe(401);
  });

  it('roles with no seeded grants (deny by default) cannot reach any route', async () => {
    const empty = ROLES.filter((r) => !DEFAULT_ROLE_GRANTS[r]);
    expect(empty.length).toBeGreaterThan(0);
    for (const role of empty) {
      for (const r of ROUTES) {
        const res = await hit(r.path, tokens.get(role));
        expect(res.status, `${role} ${r.path}`).toBe(403);
      }
    }
  });
});

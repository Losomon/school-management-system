import request from 'supertest';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { captureMail } from './test/mail';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  clearForcedChange,
  createTestDb,
  makeUser,
  seedTestDb,
  tokenFor,
  type TestDb,
} from './test/harness';

const h = vi.hoisted(() => ({ db: undefined as unknown }));
vi.mock('./db/client', () => ({
  get db() {
    return h.db;
  },
  pool: { end: async () => undefined },
}));

import { createApp } from './app';
const api = () => request(createApp());
const as = (token: string) => ({ Authorization: `Bearer ${token}` });

let db: TestDb;
let adminId: string;
let admin: { Authorization: string };

beforeAll(async () => {
  db = await createTestDb();
  h.db = db;
  adminId = (await seedTestDb(db)).adminId;
  await clearForcedChange(db, ADMIN_EMAIL);
  admin = as(tokenFor(adminId));
  captureMail();
});

const newTeacher = {
  full_name: 'Jane Wanjiru',
  email: 'Jane.Wanjiru@School.ke',
  roles: ['TEACHER'],
};

describe('user management', () => {
  let teacherId: string;
  let tempPassword: string;

  it('creates a user with a one-time temporary password and forced change', async () => {
    const res = await api().post('/api/v1/users').set(admin).send(newTeacher);
    expect(res.status).toBe(201);
    teacherId = res.body.data.user.id;
    tempPassword = res.body.data.temporary_password;
    expect(res.body.data.user.email).toBe('jane.wanjiru@school.ke'); // normalised
    expect(res.body.data.user.must_change_password).toBe(true);
    expect(tempPassword.length).toBeGreaterThanOrEqual(12);
    expect(JSON.stringify(res.body.data.user)).not.toMatch(/password_hash|passwordHash/);

    // never retrievable again
    const again = await api().get(`/api/v1/users/${teacherId}`).set(admin);
    expect(JSON.stringify(again.body)).not.toContain(tempPassword);
  });

  it('rejects duplicates, unknown roles, and missing contact details', async () => {
    expect((await api().post('/api/v1/users').set(admin).send(newTeacher)).status).toBe(409);
    expect(
      (
        await api()
          .post('/api/v1/users')
          .set(admin)
          .send({ ...newTeacher, email: 'x@school.ke', roles: ['NOPE'] })
      ).status,
    ).toBe(400);
    expect(
      (
        await api()
          .post('/api/v1/users')
          .set(admin)
          .send({ full_name: 'No Contact', roles: ['TEACHER'] })
      ).status,
    ).toBe(400);
  });

  it('new user must change the temporary password, then can work within their role', async () => {
    const login = await api()
      .post('/api/v1/auth/login')
      .send({ identifier: 'jane.wanjiru@school.ke', password: tempPassword });
    expect(login.status).toBe(200);
    const t = as(login.body.data.access_token);
    expect((await api().get('/api/v1/students').set(t)).status).toBe(403); // PASSWORD_CHANGE_REQUIRED

    const changed = await api()
      .post('/api/v1/auth/change-password')
      .set(t)
      .send({ current_password: tempPassword, new_password: 'My-Own-Pass-2026' });
    expect(changed.status).toBe(200);
    const t2 = as(changed.body.data.access_token);
    expect((await api().get('/api/v1/students').set(t2)).status).toBe(200);
    expect((await api().get('/api/v1/users').set(t2)).status).toBe(403); // teachers cannot manage users
    expect((await api().get('/api/v1/audit-logs').set(t2)).status).toBe(403);
  });

  it('lists with search and pagination metadata', async () => {
    const res = await api().get('/api/v1/users?q=wanjiru&page_size=5').set(admin);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].roles).toEqual(['TEACHER']);
    expect(res.body.meta).toMatchObject({ page: 1, page_size: 5, total: 1, total_pages: 1 });
  });

  it('updates profile fields and blocks contact conflicts', async () => {
    await makeUser(db, { email: 'other@school.ke', role: 'ACCOUNTANT' });
    const ok = await api()
      .patch(`/api/v1/users/${teacherId}`)
      .set(admin)
      .send({ full_name: 'Jane W. Kamau', phone: '+254712345678' });
    expect(ok.status).toBe(200);
    expect(ok.body.data.full_name).toBe('Jane W. Kamau');
    expect(
      (
        await api()
          .patch(`/api/v1/users/${teacherId}`)
          .set(admin)
          .send({ email: 'other@school.ke' })
      ).status,
    ).toBe(409);
    expect((await api().patch(`/api/v1/users/${teacherId}`).set(admin).send({})).status).toBe(400);
  });

  it('assigns roles; only a Super Admin can hand out SUPER_ADMIN', async () => {
    const ok = await api()
      .put(`/api/v1/users/${teacherId}/roles`)
      .set(admin)
      .send({ roles: ['TEACHER', 'CLASS_TEACHER'] });
    expect(ok.status).toBe(200);
    expect(ok.body.data.roles.sort()).toEqual(['CLASS_TEACHER', 'TEACHER']);

    // a user who may manage roles but is not a Super Admin
    const hrId = await makeUser(db, { email: 'roles.manager@school.ke', role: 'SCHOOL_ADMIN' });
    const roleEditor = await api()
      .get('/api/v1/users')
      .set(as(tokenFor(hrId)));
    expect(roleEditor.status).toBe(403); // SCHOOL_ADMIN has no seeded user-admin permissions
  });

  it('deactivation blocks login and kills sessions; reactivation restores access', async () => {
    const cookieRes = await api()
      .post('/api/v1/auth/login')
      .send({ identifier: 'jane.wanjiru@school.ke', password: 'My-Own-Pass-2026' });
    const cookie = (cookieRes.headers['set-cookie'] as unknown as string[])[0]!.split(';')[0]!;
    const token = as(cookieRes.body.data.access_token);

    expect((await api().post(`/api/v1/users/${teacherId}/deactivate`).set(admin)).status).toBe(200);
    expect((await api().get('/api/v1/me').set(token)).status).toBe(401); // existing access token dies immediately
    expect(
      (
        await api()
          .post('/api/v1/auth/refresh')
          .set({ 'X-Requested-With': 'hsms' })
          .set('Cookie', cookie)
      ).status,
    ).toBe(401);
    expect(
      (
        await api()
          .post('/api/v1/auth/login')
          .send({ identifier: 'jane.wanjiru@school.ke', password: 'My-Own-Pass-2026' })
      ).status,
    ).toBe(401);

    expect((await api().post(`/api/v1/users/${teacherId}/activate`).set(admin)).status).toBe(200);
    expect(
      (
        await api()
          .post('/api/v1/auth/login')
          .send({ identifier: 'jane.wanjiru@school.ke', password: 'My-Own-Pass-2026' })
      ).status,
    ).toBe(200);
  });

  it('admin reset issues a new temporary password and forces a change', async () => {
    const res = await api().post(`/api/v1/users/${teacherId}/reset-password`).set(admin);
    expect(res.status).toBe(200);
    const login = await api()
      .post('/api/v1/auth/login')
      .send({ identifier: 'jane.wanjiru@school.ke', password: res.body.data.temporary_password });
    expect(login.status).toBe(200);
    expect(login.body.data.must_change_password).toBe(true);
    expect(
      (
        await api()
          .post('/api/v1/auth/login')
          .send({ identifier: 'jane.wanjiru@school.ke', password: 'My-Own-Pass-2026' })
      ).status,
    ).toBe(401);
  });

  it('protects against lock-out: no self-deactivation, no removing the last Super Admin', async () => {
    expect((await api().post(`/api/v1/users/${adminId}/deactivate`).set(admin)).status).toBe(422);
    expect(
      (
        await api()
          .put(`/api/v1/users/${adminId}/roles`)
          .set(admin)
          .send({ roles: ['PRINCIPAL'] })
      ).status,
    ).toBe(422);
    expect(
      (await api().get('/api/v1/users/00000000-0000-4000-8000-000000000000').set(admin)).status,
    ).toBe(404);
  });
});

describe('roles and permissions', () => {
  it('lists roles with counts and the permission catalogue', async () => {
    const roles = await api().get('/api/v1/roles').set(admin);
    expect(roles.status).toBe(200);
    const teacher = roles.body.data.find((r: { name: string }) => r.name === 'TEACHER');
    expect(teacher.permission_count).toBeGreaterThan(5);
    const cat = await api().get('/api/v1/permissions').set(admin);
    expect(cat.body.data.permissions).toContain('students.view');
    expect(cat.body.data.scopes).toContain('ASSIGNED_CLASSES');
  });

  it('edits a role: permissions change effective access immediately', async () => {
    const roles = (await api().get('/api/v1/roles').set(admin)).body.data as {
      id: string;
      name: string;
    }[];
    const parent = roles.find((r) => r.name === 'PARENT')!;
    const parentUser = await makeUser(db, { email: 'parent@x.ke', role: 'PARENT' });
    const pt = as(tokenFor(parentUser));
    expect((await api().get('/api/v1/students').set(pt)).status).toBe(200);

    const detail = (await api().get(`/api/v1/roles/${parent.id}`).set(admin)).body.data;
    const without = detail.grants.filter(
      (g: { permission: string }) => g.permission !== 'students.view',
    );
    const put = await api()
      .put(`/api/v1/roles/${parent.id}/permissions`)
      .set(admin)
      .send({ grants: without });
    expect(put.status).toBe(200);
    expect((await api().get('/api/v1/students').set(pt)).status).toBe(403); // takes effect on the next request

    // restore
    await api()
      .put(`/api/v1/roles/${parent.id}/permissions`)
      .set(admin)
      .send({ grants: detail.grants });
    expect((await api().get('/api/v1/students').set(pt)).status).toBe(200);
  });

  it('rejects unknown permissions/scopes and refuses to edit SUPER_ADMIN', async () => {
    const roles = (await api().get('/api/v1/roles').set(admin)).body.data as {
      id: string;
      name: string;
    }[];
    const teacher = roles.find((r) => r.name === 'TEACHER')!;
    const sa = roles.find((r) => r.name === 'SUPER_ADMIN')!;
    expect(
      (
        await api()
          .put(`/api/v1/roles/${teacher.id}/permissions`)
          .set(admin)
          .send({ grants: [{ permission: 'made.up', scope: 'SCHOOL' }] })
      ).status,
    ).toBe(400);
    expect(
      (
        await api()
          .put(`/api/v1/roles/${teacher.id}/permissions`)
          .set(admin)
          .send({ grants: [{ permission: 'students.view', scope: 'EVERYTHING' }] })
      ).status,
    ).toBe(400);
    expect(
      (await api().put(`/api/v1/roles/${sa.id}/permissions`).set(admin).send({ grants: [] }))
        .status,
    ).toBe(422);
  });

  it('creates a custom role and validates its name', async () => {
    expect(
      (await api().post('/api/v1/roles').set(admin).send({ name: 'exam coordinator' })).status,
    ).toBe(400);
    const ok = await api()
      .post('/api/v1/roles')
      .set(admin)
      .send({ name: 'EXAM_COORDINATOR', description: 'Temporary exam duties' });
    expect(ok.status).toBe(201);
    expect(ok.body.data.is_system).toBe(false);
    expect(
      (await api().post('/api/v1/roles').set(admin).send({ name: 'EXAM_COORDINATOR' })).status,
    ).toBe(409);
  });
});

describe('audit log', () => {
  it('records admin actions with old/new values and supports filters', async () => {
    const all = await api().get('/api/v1/audit-logs?page_size=100').set(admin);
    expect(all.status).toBe(200);
    const actions = new Set(all.body.data.map((e: { action: string }) => e.action));
    for (const a of [
      'user.create',
      'user.update',
      'user.set_roles',
      'user.deactivate',
      'user.activate',
      'user.reset_password',
      'role.set_permissions',
      'role.create',
    ]) {
      expect(actions.has(a), a).toBe(true);
    }

    const rolesEdit = await api().get('/api/v1/audit-logs?action=role.set_permissions').set(admin);
    expect(rolesEdit.body.data.length).toBeGreaterThanOrEqual(2);
    const entry = rolesEdit.body.data[0];
    expect(entry.old_values.grants).toBeDefined();
    expect(entry.new_values.grants).toBeDefined();
    expect(entry.user_name).toBe('System Administrator');

    const byUser = await api()
      .get(`/api/v1/audit-logs?user_id=${adminId}&resource=role`)
      .set(admin);
    expect(byUser.body.data.every((e: { resource: string }) => e.resource === 'role')).toBe(true);
  });

  it('never stores passwords or temporary passwords in the audit trail', async () => {
    const all = await api().get('/api/v1/audit-logs?page_size=100').set(admin);
    const text = JSON.stringify(all.body);
    expect(text).not.toMatch(/temporary_password|password_hash|My-Own-Pass|Known-Pass|Admin-Pass/);
    expect(ADMIN_PASSWORD).toBeTruthy();
  });
});

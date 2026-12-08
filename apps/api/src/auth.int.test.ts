import { eq } from 'drizzle-orm';
import request from 'supertest';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { passwordResets, users } from './db/schema';
import { captureMail, lastResetToken, outbox } from './test/mail';
import {
  ADMIN_EMAIL,
  ADMIN_PASSWORD,
  clearForcedChange,
  createTestDb,
  seedTestDb,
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
const app = createApp();
const api = () => request(app);
const XHR = { 'X-Requested-With': 'hsms' };

let db: TestDb;
beforeAll(async () => {
  db = await createTestDb();
  h.db = db;
  await seedTestDb(db);
  captureMail();
});

const login = (identifier: string, password: string) =>
  api().post('/api/v1/auth/login').send({ identifier, password });
const cookieOf = (res: request.Response) =>
  (res.headers['set-cookie'] as unknown as string[] | undefined)?.[0]?.split(';')[0];

describe('login, lockout and sessions', () => {
  it('logs in the seeded admin and flags must_change_password', async () => {
    const res = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
    expect(res.status).toBe(200);
    expect(res.body.data.must_change_password).toBe(true);
    expect(cookieOf(res)).toMatch(/^hsms_refresh=/);
    expect(res.headers['set-cookie']?.[0]).toMatch(/HttpOnly/i);
  });

  it('rejects wrong passwords and unknown users with the same message', async () => {
    const a = await login(ADMIN_EMAIL, 'wrong-password-1');
    const b = await login('nobody@test.local', 'wrong-password-1');
    expect(a.status).toBe(401);
    expect(b.status).toBe(401);
    expect(a.body.error.message).toBe(b.body.error.message);
  });

  it('rotates refresh tokens and revokes the whole family on reuse', async () => {
    const first = cookieOf(await login(ADMIN_EMAIL, ADMIN_PASSWORD))!;
    const rotated = await api().post('/api/v1/auth/refresh').set(XHR).set('Cookie', first);
    expect(rotated.status).toBe(200);
    const second = cookieOf(rotated)!;
    expect(second).not.toBe(first);

    // replaying the OLD token is treated as theft...
    const replay = await api().post('/api/v1/auth/refresh').set(XHR).set('Cookie', first);
    expect(replay.status).toBe(401);
    // ...and kills the new token too
    const afterReplay = await api().post('/api/v1/auth/refresh').set(XHR).set('Cookie', second);
    expect(afterReplay.status).toBe(401);
  });

  it('logout revokes the session', async () => {
    const cookie = cookieOf(await login(ADMIN_EMAIL, ADMIN_PASSWORD))!;
    expect((await api().post('/api/v1/auth/logout').set(XHR).set('Cookie', cookie)).status).toBe(
      204,
    );
    expect((await api().post('/api/v1/auth/refresh').set(XHR).set('Cookie', cookie)).status).toBe(
      401,
    );
  });

  it('locks the account after 5 failures, even for the correct password', async () => {
    for (let i = 0; i < 5; i++) await login(ADMIN_EMAIL, 'bad-password-123');
    const locked = await login(ADMIN_EMAIL, ADMIN_PASSWORD);
    expect(locked.status).toBe(429);
    await db
      .update(users)
      .set({ lockedUntil: null, failedAttempts: 0 })
      .where(eq(users.email, ADMIN_EMAIL));
    expect((await login(ADMIN_EMAIL, ADMIN_PASSWORD)).status).toBe(200);
  });
});

describe('forced and voluntary password change', () => {
  it('blocks every endpoint except /me until the password is changed', async () => {
    const { access_token } = (await login(ADMIN_EMAIL, ADMIN_PASSWORD)).body.data;
    const auth = { Authorization: `Bearer ${access_token}` };
    const me = await api().get('/api/v1/me').set(auth);
    expect(me.status).toBe(200);
    expect(me.body.data.must_change_password).toBe(true);
    const blocked = await api().get('/api/v1/users').set(auth);
    expect(blocked.status).toBe(403);
    expect(blocked.body.error.code).toBe('PASSWORD_CHANGE_REQUIRED');
  });

  it('validates the change request', async () => {
    const { access_token } = (await login(ADMIN_EMAIL, ADMIN_PASSWORD)).body.data;
    const auth = { Authorization: `Bearer ${access_token}` };
    const wrongCurrent = await api()
      .post('/api/v1/auth/change-password')
      .set(auth)
      .send({ current_password: 'nope-nope-nope', new_password: 'Brand-New-Pass-77' });
    expect(wrongCurrent.status).toBe(400);
    const weak = await api()
      .post('/api/v1/auth/change-password')
      .set(auth)
      .send({ current_password: ADMIN_PASSWORD, new_password: 'password123' });
    expect(weak.status).toBe(400);
    const same = await api()
      .post('/api/v1/auth/change-password')
      .set(auth)
      .send({ current_password: ADMIN_PASSWORD, new_password: ADMIN_PASSWORD });
    expect(same.status).toBe(400);
    const hasEmail = await api()
      .post('/api/v1/auth/change-password')
      .set(auth)
      .send({ current_password: ADMIN_PASSWORD, new_password: 'admin@test.local-1' });
    expect(hasEmail.status).toBe(400);
  });

  it('changes the password, clears the flag, signs out other devices, and issues a new session', async () => {
    const other = cookieOf(await login(ADMIN_EMAIL, ADMIN_PASSWORD))!; // "another device"
    const { access_token } = (await login(ADMIN_EMAIL, ADMIN_PASSWORD)).body.data;
    const auth = { Authorization: `Bearer ${access_token}` };

    const res = await api()
      .post('/api/v1/auth/change-password')
      .set(auth)
      .send({ current_password: ADMIN_PASSWORD, new_password: 'Brand-New-Pass-77' });
    expect(res.status).toBe(200);
    expect(cookieOf(res)).toMatch(/^hsms_refresh=/);

    expect((await api().post('/api/v1/auth/refresh').set(XHR).set('Cookie', other)).status).toBe(
      401,
    );
    expect((await login(ADMIN_EMAIL, ADMIN_PASSWORD)).status).toBe(401); // old password dead
    const fresh = await login(ADMIN_EMAIL, 'Brand-New-Pass-77');
    expect(fresh.status).toBe(200);
    expect(fresh.body.data.must_change_password).toBe(false);
    const users_ = await api()
      .get('/api/v1/users')
      .set({ Authorization: `Bearer ${fresh.body.data.access_token}` });
    expect(users_.status).toBe(200);
  });
});

describe('forgot / reset password', () => {
  const newPw = 'Reset-To-This-91!';

  it('gives the same answer for known and unknown accounts, and only emails real ones', async () => {
    outbox.length = 0;
    const unknown = await api()
      .post('/api/v1/auth/forgot-password')
      .send({ identifier: 'ghost@test.local' });
    expect(unknown.status).toBe(200);
    expect(outbox).toHaveLength(0);
    const known = await api()
      .post('/api/v1/auth/forgot-password')
      .send({ identifier: ADMIN_EMAIL });
    expect(known.status).toBe(200);
    expect(known.body).toEqual({ ...unknown.body, meta: expect.anything() });
    expect(outbox).toHaveLength(1);
    expect(outbox[0]!.to).toBe(ADMIN_EMAIL);
    expect(lastResetToken()).toBeTruthy();
  });

  it('stores only a hash of the token', async () => {
    const token = lastResetToken()!;
    const rows = await db.select().from(passwordResets);
    expect(rows.length).toBeGreaterThan(0);
    expect(rows.some((r) => r.tokenHash === token)).toBe(false);
  });

  it('resets once, then the link is dead; sessions are revoked', async () => {
    const token = lastResetToken()!;
    const cookie = cookieOf(await login(ADMIN_EMAIL, 'Brand-New-Pass-77'))!;

    expect(
      (await api().post('/api/v1/auth/reset-password').send({ token, new_password: 'password123' }))
        .status,
    ).toBe(400);
    const ok = await api().post('/api/v1/auth/reset-password').send({ token, new_password: newPw });
    expect(ok.status).toBe(200);

    expect(
      (
        await api()
          .post('/api/v1/auth/reset-password')
          .send({ token, new_password: 'Another-Pass-55!' })
      ).status,
    ).toBe(400);
    expect((await api().post('/api/v1/auth/refresh').set(XHR).set('Cookie', cookie)).status).toBe(
      401,
    );
    expect((await login(ADMIN_EMAIL, newPw)).status).toBe(200);
  });

  it('rejects expired and garbage tokens; a newer request invalidates the older link', async () => {
    outbox.length = 0;
    await api().post('/api/v1/auth/forgot-password').send({ identifier: ADMIN_EMAIL });
    const first = lastResetToken()!;
    await api().post('/api/v1/auth/forgot-password').send({ identifier: ADMIN_EMAIL });
    const second = lastResetToken()!;
    expect(
      (
        await api()
          .post('/api/v1/auth/reset-password')
          .send({ token: first, new_password: 'Valid-Pass-2026!' })
      ).status,
    ).toBe(400);

    await db.update(passwordResets).set({ expiresAt: new Date(Date.now() - 1000) });
    expect(
      (
        await api()
          .post('/api/v1/auth/reset-password')
          .send({ token: second, new_password: 'Valid-Pass-2026!' })
      ).status,
    ).toBe(400);
    expect(
      (
        await api()
          .post('/api/v1/auth/reset-password')
          .send({ token: 'x'.repeat(40), new_password: 'Valid-Pass-2026!' })
      ).status,
    ).toBe(400);
  });

  it('clearForcedChange helper keeps later tests simple', async () => {
    await clearForcedChange(db, ADMIN_EMAIL);
    expect(true).toBe(true);
  });
});

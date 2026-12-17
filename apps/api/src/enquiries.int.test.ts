import request from 'supertest';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { publicEnquiries } from './db/schema';
import {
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
const post = (body: unknown) =>
  api()
    .post('/api/v1/public/enquiries')
    .send(body as object);

let db: TestDb;
beforeAll(async () => {
  db = await createTestDb();
  h.db = db;
  await seedTestDb(db);
});

const contact = {
  kind: 'contact',
  parent_name: 'Rose Wafula',
  phone: '+254712345678',
  message: 'Please tell me about Grade 7 places.',
  consent: true,
};
const admission = {
  kind: 'admission',
  parent_name: 'Peter Otieno',
  email: 'Peter@Example.com',
  learner_name: 'Faith Otieno',
  intended_class: 'Grade 4',
  consent: true,
};

describe('POST /public/enquiries (no login)', () => {
  it('stores a valid contact enquiry and returns a reference', async () => {
    const res = await post(contact);
    expect(res.status).toBe(201);
    expect(res.body.data.reference).toMatch(/^ENQ-[0-9A-F]{8}$/);
    const rows = await db.select().from(publicEnquiries);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ kind: 'contact', parentName: 'Rose Wafula', status: 'new' });
    expect(rows[0]!.consentAt).toBeInstanceOf(Date);
  });

  it('stores an admission enquiry and normalises the email', async () => {
    const res = await post(admission);
    expect(res.status).toBe(201);
    const row = (await db.select().from(publicEnquiries)).find((r) => r.kind === 'admission');
    expect(row).toMatchObject({
      email: 'peter@example.com',
      learnerName: 'Faith Otieno',
      intendedClass: 'Grade 4',
    });
  });

  it('works from the school website origin without credentials (CORS preflight)', async () => {
    const pre = await api()
      .options('/api/v1/public/enquiries')
      .set('Origin', 'http://localhost:5173')
      .set('Access-Control-Request-Method', 'POST')
      .set('Access-Control-Request-Headers', 'content-type');
    expect(pre.status).toBeLessThan(300);
    expect(pre.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });

  it('requires consent', async () => {
    const res = await post({ ...contact, consent: false });
    expect(res.status).toBe(400);
    expect(JSON.stringify(res.body.error.details)).toMatch(/privacy notice/);
  });

  it('requires a way to reply, and a valid phone or email', async () => {
    expect((await post({ ...contact, phone: undefined })).status).toBe(400);
    expect((await post({ ...contact, phone: 'abc' })).status).toBe(400);
    expect((await post({ ...contact, phone: undefined, email: 'not-an-email' })).status).toBe(400);
    expect((await post({ ...contact, phone: '', email: 'ok@example.com' })).status).toBe(201); // empty phone string is treated as missing
  });

  it('enforces the per-kind rules', async () => {
    expect((await post({ ...admission, learner_name: undefined })).status).toBe(400);
    expect((await post({ ...admission, intended_class: undefined })).status).toBe(400);
    expect((await post({ ...contact, message: 'short' })).status).toBe(400);
    expect((await post({ ...contact, message: 'x'.repeat(2001) })).status).toBe(400);
    expect((await post({ ...contact, kind: 'other' })).status).toBe(400);
  });

  it('silently ignores bots that fill the honeypot (nothing is stored)', async () => {
    const before = (await db.select().from(publicEnquiries)).length;
    const res = await post({ ...contact, website: 'http://spam.example' });
    expect(res.status).toBe(202);
    expect((await db.select().from(publicEnquiries)).length).toBe(before);
  });

  it('does not echo personal data back or leak internals on errors', async () => {
    const ok = await post(contact);
    expect(JSON.stringify(ok.body)).not.toMatch(/Rose|254712345678/);
    const bad = await post({ kind: 'contact' });
    expect(bad.status).toBe(400);
    expect(JSON.stringify(bad.body)).not.toMatch(/stack|drizzle|SELECT/i);
  });
});

describe('staff triage (permission-protected)', () => {
  it('only roles with contact_messages permissions can read or update enquiries', async () => {
    const editor = tokenFor(
      await makeUser(db, { email: 'editor@school.ke', role: 'WEBSITE_EDITOR' }),
    );
    const teacher = tokenFor(await makeUser(db, { email: 'teach@school.ke', role: 'TEACHER' }));
    expect((await api().get('/api/v1/enquiries')).status).toBe(401);
    expect(
      (await api().get('/api/v1/enquiries').set('Authorization', `Bearer ${teacher}`)).status,
    ).toBe(403);

    const list = await api()
      .get('/api/v1/enquiries?kind=admission')
      .set('Authorization', `Bearer ${editor}`);
    expect(list.status).toBe(200);
    expect(list.body.data.every((e: { kind: string }) => e.kind === 'admission')).toBe(true);
    expect(list.body.data[0].reference).toMatch(/^ENQ-/);
    expect(list.body.meta.total).toBeGreaterThan(0);

    const id = list.body.data[0].id;
    const upd = await api()
      .patch(`/api/v1/enquiries/${id}`)
      .set('Authorization', `Bearer ${editor}`)
      .send({ status: 'read' });
    expect(upd.status).toBe(200);
    expect(
      (
        await api()
          .patch(`/api/v1/enquiries/${id}`)
          .set('Authorization', `Bearer ${editor}`)
          .send({ status: 'bogus' })
      ).status,
    ).toBe(400);
    expect(
      (
        await api()
          .patch(`/api/v1/enquiries/${id}`)
          .set('Authorization', `Bearer ${teacher}`)
          .send({ status: 'read' })
      ).status,
    ).toBe(403);
    expect(
      (
        await api()
          .patch('/api/v1/enquiries/00000000-0000-4000-8000-000000000000')
          .set('Authorization', `Bearer ${editor}`)
          .send({ status: 'read' })
      ).status,
    ).toBe(404);
  });

  it('Super Admin (no content role) cannot read enquiries by default', async () => {
    const adminId = (await db.query.users.findFirst({
      where: (u, { eq }) => eq(u.email, 'admin@test.local'),
    }))!.id;
    await clearForcedChange(db, 'admin@test.local');
    expect(
      (
        await api()
          .get('/api/v1/enquiries')
          .set('Authorization', `Bearer ${tokenFor(adminId)}`)
      ).status,
    ).toBe(403);
  });
});

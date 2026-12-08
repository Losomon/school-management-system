import request from 'supertest';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import {
  clearForcedChange,
  createTestDb,
  makeUser,
  seedTestDb,
  tokenFor,
  type TestDb,
} from './test/harness';
import {
  academicYears,
  assessmentResults,
  assessmentTargets,
  guardians,
  learningAreas,
  reportForms,
  schools,
  studentGuardians,
  students,
  terms,
  classes,
  gradeLevels,
} from './db/schema';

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
let parentId: string;
let otherParentId: string;
let studentId: string;

beforeAll(async () => {
  db = await createTestDb();
  h.db = db;
  await seedTestDb(db);

  parentId = await makeUser(db, { email: 'parent-results@test.local', role: 'PARENT' });
  otherParentId = await makeUser(db, { email: 'other-parent-results@test.local', role: 'PARENT' });
  await clearForcedChange(db, 'parent-results@test.local');
  await clearForcedChange(db, 'other-parent-results@test.local');

  const [school] = await db.select().from(schools).limit(1);
  const [student] = await db.insert(students).values({
    schoolId: school!.id,
    admissionNo: 'ADM-PARENT-001',
    firstName: 'Aisha',
    lastName: 'Kamau',
    gender: 'female',
    dateOfBirth: '2012-03-10',
    admissionDate: '2026-01-10',
    status: 'active',
  }).returning();
  studentId = student!.id;

  const [guardian] = await db.insert(guardians).values({
    schoolId: school!.id,
    userId: parentId,
    firstName: 'David',
    lastName: 'Kamau',
  }).returning();
  await db.insert(studentGuardians).values({
    studentId,
    guardianId: guardian!.id,
    relationship: 'Father',
    isPrimary: true,
  });

  const [year] = await db.insert(academicYears).values({
    schoolId: school!.id,
    name: '2026',
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    status: 'active',
  }).returning();
  const [term] = await db.insert(terms).values({
    academicYearId: year!.id,
    name: 'Term 1',
    sequence: 1,
    startDate: '2026-01-05',
    endDate: '2026-04-04',
  }).returning();
  const [grade] = await db.insert(gradeLevels).values({
    schoolId: school!.id,
    name: 'Grade 7',
    sequence: 7,
  }).returning();
  const [classRow] = await db.insert(classes).values({
    academicYearId: year!.id,
    gradeLevelId: grade!.id,
    name: '7A',
  }).returning();
  const [area] = await db.insert(learningAreas).values({
    schoolId: school!.id,
    code: 'MATH',
    name: 'Mathematics',
  }).returning();
  const [target] = await db.insert(assessmentTargets).values({
    termId: term!.id,
    classId: classRow!.id,
    learningAreaId: area!.id,
    name: 'Mathematics Term 1',
    mode: 'level',
  }).returning();
  await db.insert(assessmentResults).values({
    targetId: target!.id,
    learnerId: studentId,
    level: 'ME1',
    status: 'entered',
  });
  await db.insert(reportForms).values({
    learnerId: studentId,
    termId: term!.id,
    classId: classRow!.id,
    status: 'draft',
  });

});

describe('parent published result access', () => {
  it('does not expose draft results to the linked parent', async () => {
    const res = await api()
      .get(`/api/v1/parent/children/${studentId}/results`)
      .set(as(tokenFor(parentId)));
    expect(res.status).toBe(200);
    expect(res.body.data.published).toBe(false);
    expect(res.body.data.results).toEqual([]);
  });

  it('exposes results after publication and blocks an unrelated parent', async () => {
    await db.update(reportForms).set({ status: 'published', publishedAt: new Date() });

    const linked = await api()
      .get(`/api/v1/parent/children/${studentId}/results`)
      .set(as(tokenFor(parentId)));
    expect(linked.status).toBe(200);
    expect(linked.body.data.published).toBe(true);
    expect(linked.body.data.results).toHaveLength(1);
    expect(linked.body.data.results[0].level).toBe('ME1');

    const unrelated = await api()
      .get(`/api/v1/parent/children/${studentId}/results`)
      .set(as(tokenFor(otherParentId)));
    expect(unrelated.status).toBe(403);
  });
});

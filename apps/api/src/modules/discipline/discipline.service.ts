import { and, asc, count, eq, ilike, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import {
  disciplineActions,
  disciplineCategories,
  disciplineIncidents,
  schools,
  students,
} from '../../db/schema';
import type { Principal } from '../../types';
import { forbidden, notFound } from '../../utils/errors';

function assertDisciplineScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('CLASS') && !scopes.includes('ASSIGNED_CLASSES')) {
    throw forbidden('Discipline access for this scope is not available');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listCategories(scopes: Scope[]) {
  assertDisciplineScope(scopes);
  const school = await getDefaultSchool();
  return db.select().from(disciplineCategories).where(eq(disciplineCategories.schoolId, school.id)).orderBy(asc(disciplineCategories.name));
}

export async function createCategory(scopes: Scope[], input: { name: string; severity?: 'minor' | 'major' | 'critical' }) {
  assertDisciplineScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(disciplineCategories).values({
    schoolId: school.id,
    name: input.name,
    severity: input.severity ?? 'minor',
  }).returning();
  return row!;
}

export async function listIncidents(scopes: Scope[], q: {
  page: number;
  page_size: number;
  q?: string;
  student_id?: string;
  status?: 'open' | 'investigating' | 'resolved' | 'closed';
}) {
  assertDisciplineScope(scopes);
  const filters: SQL[] = [];
  if (q.student_id) filters.push(eq(disciplineIncidents.studentId, q.student_id));
  if (q.status) filters.push(eq(disciplineIncidents.status, q.status));
  if (q.q) filters.push(ilike(disciplineIncidents.title, `%${q.q}%`));
  const where = filters.length ? and(...filters) : undefined;
  const [data, total] = await Promise.all([
    db.select().from(disciplineIncidents).where(where).orderBy(asc(disciplineIncidents.occurredAt)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(disciplineIncidents).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createIncident(principal: Principal, scopes: Scope[], input: {
  student_id: string;
  category_id?: string;
  title: string;
  description: string;
  occurred_at?: string;
}) {
  assertDisciplineScope(scopes);
  const [student] = await db.select({ id: students.id }).from(students).where(eq(students.id, input.student_id)).limit(1);
  if (!student) throw notFound('Learner not found');
  const [row] = await db.insert(disciplineIncidents).values({
    studentId: input.student_id,
    categoryId: input.category_id,
    reportedBy: principal.userId,
    title: input.title,
    description: input.description,
    occurredAt: input.occurred_at ? new Date(input.occurred_at) : new Date(),
  }).returning();
  return row!;
}

export async function updateIncident(id: string, scopes: Scope[], input: {
  category_id?: string | null;
  title?: string;
  description?: string;
  status?: 'open' | 'investigating' | 'resolved' | 'closed';
  resolution?: string | null;
}) {
  assertDisciplineScope(scopes);
  const [row] = await db.update(disciplineIncidents).set({
    categoryId: input.category_id,
    title: input.title,
    description: input.description,
    status: input.status,
    resolution: input.resolution,
  }).where(eq(disciplineIncidents.id, id)).returning();
  if (!row) throw notFound('Discipline incident not found');
  return row;
}

export async function listActions(scopes: Scope[], incidentId: string) {
  assertDisciplineScope(scopes);
  const [incident] = await db.select({ id: disciplineIncidents.id }).from(disciplineIncidents).where(eq(disciplineIncidents.id, incidentId)).limit(1);
  if (!incident) throw notFound('Discipline incident not found');
  return db.select().from(disciplineActions).where(eq(disciplineActions.incidentId, incidentId)).orderBy(asc(disciplineActions.issuedAt));
}

export async function createAction(principal: Principal, scopes: Scope[], incidentId: string, input: {
  action_type: string;
  details?: string;
}) {
  assertDisciplineScope(scopes);
  const [incident] = await db.select({ id: disciplineIncidents.id }).from(disciplineIncidents).where(eq(disciplineIncidents.id, incidentId)).limit(1);
  if (!incident) throw notFound('Discipline incident not found');
  const [row] = await db.insert(disciplineActions).values({
    incidentId,
    actionType: input.action_type,
    details: input.details,
    issuedBy: principal.userId,
  }).returning();
  return row!;
}

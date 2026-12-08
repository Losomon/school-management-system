import { and, asc, count, eq, ilike, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import {
  applications,
  assignmentSubmissions,
  assignments,
  calendarEvents,
  documents,
  houses,
  learningOutcomes,
  schools,
  subStrands,
} from '../../db/schema';
import type { Principal } from '../../types';
import { forbidden, notFound } from '../../utils/errors';

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

function requireScope(scopes: Scope[], allowed: Scope[] = ['SCHOOL', 'SYSTEM', 'ACADEMIC']) {
  if (!allowed.some((scope) => scopes.includes(scope))) throw forbidden('This operation is outside the granted scope');
}

export async function listApplications(scopes: Scope[], q: { page: number; page_size: number; q?: string }) {
  requireScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(applications.schoolId, school.id)];
  if (q.q) filters.push(ilike(applications.learnerFirstName, `%${q.q}%`));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(applications).where(where).orderBy(asc(applications.submittedAt)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(applications).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createApplication(scopes: Scope[], input: {
  intake_id?: string;
  learner_first_name: string;
  learner_last_name: string;
  dob?: string;
  gender?: string;
  previous_school?: string;
  applicant_email?: string;
  applicant_phone?: string;
  consent_photo?: boolean;
}) {
  requireScope(scopes);
  const school = await getDefaultSchool();
  const referenceNo = `APP-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  const [row] = await db.insert(applications).values({
    schoolId: school.id,
    referenceNo,
    intakeId: input.intake_id,
    learnerFirstName: input.learner_first_name,
    learnerLastName: input.learner_last_name,
    dateOfBirth: input.dob,
    gender: input.gender,
    previousSchool: input.previous_school,
    applicantEmail: input.applicant_email,
    applicantPhone: input.applicant_phone,
    consentPhoto: input.consent_photo ?? false,
  }).returning();
  return row!;
}

export async function updateApplication(id: string, scopes: Scope[], input: {
  status?: 'submitted' | 'under_review' | 'interview' | 'offered' | 'accepted' | 'enrolled' | 'waitlisted' | 'declined' | 'withdrawn';
  previous_school?: string | null;
}) {
  requireScope(scopes);
  const [row] = await db.update(applications).set({
    status: input.status,
    previousSchool: input.previous_school,
  }).where(eq(applications.id, id)).returning();
  if (!row) throw notFound('Application not found');
  return row;
}

export async function listAssignments(scopes: Scope[], q: { page: number; page_size: number; q?: string }) {
  requireScope(scopes);
  const filters: SQL[] = [];
  if (q.q) filters.push(ilike(assignments.title, `%${q.q}%`));
  const where = filters.length ? and(...filters) : undefined;
  const [data, total] = await Promise.all([
    db.select().from(assignments).where(where).orderBy(asc(assignments.dueAt)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(assignments).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createAssignment(principal: Principal, scopes: Scope[], input: {
  class_id: string;
  subject_id?: string;
  title: string;
  description?: string;
  due_at?: string;
  max_marks?: number;
}) {
  requireScope(scopes);
  const [row] = await db.insert(assignments).values({
    classId: input.class_id,
    subjectId: input.subject_id,
    title: input.title,
    description: input.description,
    dueAt: input.due_at ? new Date(input.due_at) : null,
    maxMarks: input.max_marks,
    createdBy: principal.userId,
  }).returning();
  return row!;
}

export async function submitAssignment(principal: Principal, assignmentId: string, input: {
  file_url?: string;
  score?: number | null;
  feedback?: string | null;
}, studentId: string) {
  const [row] = await db.insert(assignmentSubmissions).values({
    assignmentId,
    studentId,
    fileUrl: input.file_url,
    score: input.score,
    feedback: input.feedback,
  }).onConflictDoUpdate({
    target: [assignmentSubmissions.assignmentId, assignmentSubmissions.studentId],
    set: {
      fileUrl: input.file_url,
      score: input.score,
      feedback: input.feedback,
      submittedAt: new Date(),
    },
  }).returning();
  return row!;
}

export async function listCalendarEvents(scopes: Scope[], audience?: 'all' | 'staff' | 'parents' | 'students') {
  requireScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(calendarEvents.schoolId, school.id)];
  if (audience) filters.push(eq(calendarEvents.audience, audience));
  return db.select().from(calendarEvents).where(and(...filters)).orderBy(asc(calendarEvents.startsAt));
}

export async function createCalendarEvent(scopes: Scope[], input: {
  title: string;
  description?: string;
  starts_at: string;
  ends_at?: string;
  audience?: 'all' | 'staff' | 'parents' | 'students';
}) {
  requireScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(calendarEvents).values({
    schoolId: school.id,
    title: input.title,
    description: input.description,
    startsAt: new Date(input.starts_at),
    endsAt: input.ends_at ? new Date(input.ends_at) : null,
    audience: input.audience ?? 'all',
  }).returning();
  return row!;
}

export async function listDocuments(scopes: Scope[], ownerType?: string, ownerId?: string) {
  requireScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(documents.schoolId, school.id)];
  if (ownerType) filters.push(eq(documents.ownerType, ownerType));
  if (ownerId) filters.push(eq(documents.ownerId, ownerId));
  return db.select().from(documents).where(and(...filters));
}

export async function createDocument(scopes: Scope[], input: {
  owner_type: string;
  owner_id: string;
  name: string;
  url: string;
  mime_type?: string;
  size_bytes?: number;
}) {
  requireScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(documents).values({
    schoolId: school.id,
    ownerType: input.owner_type,
    ownerId: input.owner_id,
    name: input.name,
    url: input.url,
    mimeType: input.mime_type,
    sizeBytes: input.size_bytes,
  }).returning();
  return row!;
}

export async function deleteDocument(id: string, scopes: Scope[]) {
  requireScope(scopes);
  const [row] = await db.delete(documents).where(eq(documents.id, id)).returning();
  if (!row) throw notFound('Document not found');
  return row;
}

export async function listHouses(scopes: Scope[]) {
  requireScope(scopes);
  const school = await getDefaultSchool();
  return db.select().from(houses).where(eq(houses.schoolId, school.id)).orderBy(asc(houses.name));
}

export async function createHouse(scopes: Scope[], input: { name: string; colour?: string }) {
  requireScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(houses).values({
    schoolId: school.id,
    name: input.name,
    colour: input.colour,
  }).returning();
  return row!;
}

export async function listOutcomes(scopes: Scope[], subStrandId: string) {
  requireScope(scopes);
  const [strand] = await db.select({ id: subStrands.id }).from(subStrands).where(eq(subStrands.id, subStrandId)).limit(1);
  if (!strand) throw notFound('Sub-strand not found');
  return db.select().from(learningOutcomes).where(eq(learningOutcomes.subStrandId, subStrandId)).orderBy(asc(learningOutcomes.code));
}

export async function createOutcome(scopes: Scope[], input: { sub_strand_id: string; code: string; description: string }) {
  requireScope(scopes);
  const [row] = await db.insert(learningOutcomes).values({
    subStrandId: input.sub_strand_id,
    code: input.code,
    description: input.description,
  }).returning();
  return row!;
}

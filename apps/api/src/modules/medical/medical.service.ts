import { and, asc, eq } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { medicalEvents, studentMedicalProfiles, students } from '../../db/schema';
import type { Principal } from '../../types';
import { forbidden, notFound } from '../../utils/errors';

function assertMedicalScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('SELF') && !scopes.includes('OWN_CHILDREN')) {
    throw forbidden('Medical record access is not available for this scope');
  }
}

async function assertStudentAccess(studentId: string, principal: Principal, scopes: Scope[]) {
  assertMedicalScope(scopes);
  if (scopes.includes('SCHOOL')) return;
  if (scopes.includes('SELF')) {
    const [student] = await db.select({ id: students.id }).from(students)
      .where(and(eq(students.id, studentId), eq(students.userId, principal.userId))).limit(1);
    if (student) return;
  }
  throw forbidden('You do not have access to this learner medical record');
}

export async function getMedicalProfile(studentId: string, principal: Principal, scopes: Scope[]) {
  await assertStudentAccess(studentId, principal, scopes);
  const [student] = await db.select({ id: students.id }).from(students).where(eq(students.id, studentId)).limit(1);
  if (!student) throw notFound('Learner not found');
  const [profile] = await db.select().from(studentMedicalProfiles).where(eq(studentMedicalProfiles.studentId, studentId)).limit(1);
  return profile ?? { student_id: studentId, blood_group: null, allergies: null, chronic_conditions: null, emergency_contact_name: null, emergency_contact_phone: null, insurance_details: null };
}

export async function updateMedicalProfile(studentId: string, principal: Principal, scopes: Scope[], input: {
  blood_group?: string | null;
  allergies?: string | null;
  chronic_conditions?: string | null;
  emergency_contact_name?: string | null;
  emergency_contact_phone?: string | null;
  insurance_details?: string | null;
}) {
  await assertStudentAccess(studentId, principal, scopes);
  const [row] = await db.insert(studentMedicalProfiles).values({
    studentId,
    bloodGroup: input.blood_group,
    allergies: input.allergies,
    chronicConditions: input.chronic_conditions,
    emergencyContactName: input.emergency_contact_name,
    emergencyContactPhone: input.emergency_contact_phone,
    insuranceDetails: input.insurance_details,
  }).onConflictDoUpdate({
    target: studentMedicalProfiles.studentId,
    set: {
      bloodGroup: input.blood_group,
      allergies: input.allergies,
      chronicConditions: input.chronic_conditions,
      emergencyContactName: input.emergency_contact_name,
      emergencyContactPhone: input.emergency_contact_phone,
      insuranceDetails: input.insurance_details,
    },
  }).returning();
  return row!;
}

export async function listMedicalEvents(studentId: string, principal: Principal, scopes: Scope[]) {
  await assertStudentAccess(studentId, principal, scopes);
  return db.select().from(medicalEvents).where(eq(medicalEvents.studentId, studentId)).orderBy(asc(medicalEvents.occurredAt));
}

export async function createMedicalEvent(studentId: string, principal: Principal, scopes: Scope[], input: {
  event_type: string;
  occurred_at?: string;
  summary: string;
  treatment?: string | null;
  follow_up_at?: string | null;
}) {
  await assertStudentAccess(studentId, principal, scopes);
  const [row] = await db.insert(medicalEvents).values({
    studentId,
    eventType: input.event_type,
    occurredAt: input.occurred_at ? new Date(input.occurred_at) : new Date(),
    summary: input.summary,
    treatment: input.treatment,
    followUpAt: input.follow_up_at ? new Date(input.follow_up_at) : null,
    recordedBy: principal.userId,
  }).returning();
  return row!;
}

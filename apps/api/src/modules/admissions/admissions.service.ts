import { and, asc, count, eq, ilike, or, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { applications, schools } from '../../db/schema';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertAdmissionsScope(scopes: Scope[]) {
  if (!scopes.some((scope) => ['SCHOOL', 'SYSTEM', 'ACADEMIC'].includes(scope))) {
    throw forbidden('Admissions access for this scope is not available');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

function isUniqueViolation(error: unknown) {
  return (
    (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') ||
    (typeof error === 'object' && error !== null && 'cause' in error &&
      typeof error.cause === 'object' && error.cause !== null && 'code' in error.cause &&
      error.cause.code === '23505')
  );
}

export async function listApplications(scopes: Scope[], query: { page: number; page_size: number; q?: string }) {
  assertAdmissionsScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(applications.schoolId, school.id)];
  if (query.q) {
    const term = `%${query.q.replace(/[\\%_]/g, '\\$&')}%`;
    filters.push(or(
      ilike(applications.referenceNo, term),
      ilike(applications.learnerFirstName, term),
      ilike(applications.learnerLastName, term),
      ilike(applications.applicantEmail, term),
      ilike(applications.applicantPhone, term),
    )!);
  }
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(applications).where(where).orderBy(asc(applications.submittedAt))
      .limit(query.page_size).offset((query.page - 1) * query.page_size),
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
  assertAdmissionsScope(scopes);
  const school = await getDefaultSchool();
  const referenceNo = `APP-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
  try {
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
  } catch (error) {
    if (isUniqueViolation(error)) throw new AppError(409, 'CONFLICT', 'Could not generate a unique application reference');
    throw error;
  }
}

export async function updateApplication(id: string, scopes: Scope[], input: {
  status?: 'submitted' | 'under_review' | 'interview' | 'offered' | 'accepted' | 'enrolled' | 'waitlisted' | 'declined' | 'withdrawn';
  previous_school?: string | null;
}) {
  assertAdmissionsScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.update(applications).set({
    status: input.status,
    previousSchool: input.previous_school,
  }).where(and(eq(applications.id, id), eq(applications.schoolId, school.id))).returning();
  if (!row) throw notFound('Application not found');
  return row;
}

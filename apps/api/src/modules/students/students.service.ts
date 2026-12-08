import { and, asc, count, desc, eq, ilike, isNull, ne, or, sql, type SQL } from 'drizzle-orm';
import type { CreateStudentInput, Scope, StudentQuery, UpdateStudentInput } from '@hsms/shared';
import { db } from '../../db/client';
import { students } from '../../db/schema';
import type { Principal } from '../../types';
import { AppError, forbidden, notFound } from '../../utils/errors';

const studentFields = {
  id: students.id,
  admissionNo: students.admissionNo,
  firstName: students.firstName,
  middleName: students.middleName,
  lastName: students.lastName,
  gender: students.gender,
  dateOfBirth: students.dateOfBirth,
  nationality: students.nationality,
  status: students.status,
  admissionDate: students.admissionDate,
  previousSchool: students.previousSchool,
  residence: students.residence,
  createdAt: students.createdAt,
  updatedAt: students.updatedAt,
};

const studentSummaryFields = {
  id: students.id,
  admissionNo: students.admissionNo,
  firstName: students.firstName,
  middleName: students.middleName,
  lastName: students.lastName,
  status: students.status,
};

function hasMinimalLearnerAccess(principal: Principal) {
  const fullAccessRoles = [
    'SCHOOL_ADMIN',
    'PRINCIPAL',
    'DEPUTY_PRINCIPAL',
    'ACADEMIC_ADMIN',
    'ADMISSIONS_OFFICER',
  ];
  const hasManagementPermission = ['students.create', 'students.update'].some(
    (permission) =>
      principal.permissions[permission]?.some((scope) => scope === 'SCHOOL' || scope === 'ACADEMIC'),
  );
  return (
    principal.roles.includes('ACCOUNTANT') &&
    !principal.roles.some((role) => fullAccessRoles.includes(role)) &&
    !hasManagementPermission
  );
}

function scopePredicate(principal: Principal, scopes: Scope[]): SQL {
  const allowed: SQL[] = [];
  if (scopes.includes('SCHOOL') || scopes.includes('ACADEMIC')) allowed.push(sql`true`);
  if (scopes.includes('SELF')) allowed.push(eq(students.userId, principal.userId));

  if (allowed.length === 0) {
    throw forbidden('Learner access for this scope is not available yet');
  }
  return or(...allowed)!;
}

function assertSchoolWriteScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC')) {
    throw forbidden('Learner changes require school or academic scope');
  }
}

function isUniqueViolation(error: unknown): boolean {
  const hasCode = (value: unknown) =>
    typeof value === 'object' && value !== null && 'code' in value && value.code === '23505';
  return (
    hasCode(error) ||
    (typeof error === 'object' && error !== null && 'cause' in error && hasCode(error.cause))
  );
}

function throwAdmissionNumberConflict(error: unknown): never {
  if (isUniqueViolation(error)) {
    throw new AppError(409, 'CONFLICT', 'Admission number is already in use');
  }
  throw error;
}

async function ensureAdmissionNumberAvailable(admissionNo: string, exceptId?: string) {
  const filters = [eq(students.admissionNo, admissionNo)];
  if (exceptId) filters.push(ne(students.id, exceptId));
  const [existing] = await db
    .select({ id: students.id })
    .from(students)
    .where(and(...filters))
    .limit(1);
  if (existing) throw new AppError(409, 'CONFLICT', 'Admission number is already in use');
}

export async function listStudents(
  principal: Principal,
  scopes: Scope[],
  query: StudentQuery,
) {
  const filters: SQL[] = [isNull(students.deletedAt), scopePredicate(principal, scopes)];
  if (query.status) filters.push(eq(students.status, query.status));
  if (query.q) {
    const term = query.q.replace(/[\\%_]/g, '\\$&');
    filters.push(
      or(
        ilike(students.admissionNo, `%${term}%`),
        ilike(students.firstName, `%${term}%`),
        ilike(students.middleName, `%${term}%`),
        ilike(students.lastName, `%${term}%`),
      )!,
    );
  }
  const where = and(...filters);

  const selection = hasMinimalLearnerAccess(principal) ? studentSummaryFields : studentFields;
  const [data, totalResult] = await Promise.all([
    db
      .select(selection)
      .from(students)
      .where(where)
      .orderBy(asc(students.lastName), asc(students.firstName), desc(students.createdAt))
      .limit(query.page_size)
      .offset((query.page - 1) * query.page_size),
    db.select({ count: count() }).from(students).where(where),
  ]);

  return { data, total: totalResult[0]?.count ?? 0 };
}

async function findStudent(
  id: string,
  principal: Principal,
  scopes: Scope[],
) {
  const [student] = await db
    .select(studentFields)
    .from(students)
    .where(and(eq(students.id, id), isNull(students.deletedAt), scopePredicate(principal, scopes)))
    .limit(1);
  return student ?? null;
}

export async function getStudent(id: string, principal: Principal, scopes: Scope[]) {
  const student = await findStudent(id, principal, scopes);
  if (!student || !hasMinimalLearnerAccess(principal)) return student;
  return {
    id: student.id,
    admissionNo: student.admissionNo,
    firstName: student.firstName,
    middleName: student.middleName,
    lastName: student.lastName,
    status: student.status,
  };
}

export async function createStudent(input: CreateStudentInput, scopes: Scope[]) {
  assertSchoolWriteScope(scopes);
  await ensureAdmissionNumberAvailable(input.admissionNo);
  try {
    const [student] = await db
      .insert(students)
      .values({
        ...input,
        middleName: input.middleName || null,
        nationality: input.nationality || null,
        previousSchool: input.previousSchool || null,
      })
      .returning(studentFields);
    if (!student) throw new AppError(500, 'INTERNAL_ERROR', 'Could not create learner record');
    return student;
  } catch (error) {
    throwAdmissionNumberConflict(error);
  }
}

export async function updateStudent(
  id: string,
  principal: Principal,
  scopes: Scope[],
  input: UpdateStudentInput,
) {
  assertSchoolWriteScope(scopes);
  const current = await findStudent(id, principal, scopes);
  if (!current) throw notFound('Learner not found');
  const dateOfBirth = input.dateOfBirth ?? current.dateOfBirth;
  const admissionDate = input.admissionDate ?? current.admissionDate;
  if (dateOfBirth > admissionDate) {
    throw new AppError(400, 'BUSINESS_RULE', 'Date of birth must be on or before the admission date');
  }
  if (input.admissionNo && input.admissionNo !== current.admissionNo) {
    await ensureAdmissionNumberAvailable(input.admissionNo, id);
  }

  try {
    const [student] = await db
      .update(students)
      .set({
        ...input,
        middleName: input.middleName === undefined ? undefined : input.middleName || null,
        nationality: input.nationality === undefined ? undefined : input.nationality || null,
        previousSchool:
          input.previousSchool === undefined ? undefined : input.previousSchool || null,
        updatedAt: new Date(),
      })
      .where(and(eq(students.id, id), isNull(students.deletedAt), scopePredicate(principal, scopes)))
      .returning(studentFields);
    if (!student) throw notFound('Learner not found');
    return { previous: current, student };
  } catch (error) {
    throwAdmissionNumberConflict(error);
  }
}

export async function archiveStudent(id: string, principal: Principal, scopes: Scope[]) {
  assertSchoolWriteScope(scopes);
  const [student] = await db
    .update(students)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(and(eq(students.id, id), isNull(students.deletedAt), scopePredicate(principal, scopes)))
    .returning({ id: students.id, admissionNo: students.admissionNo });
  if (!student) throw notFound('Learner not found');
  return student;
}

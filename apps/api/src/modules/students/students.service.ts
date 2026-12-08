import { and, asc, count, eq, ilike, isNull, or, type SQL } from 'drizzle-orm';
import type { CreateStudentInput, Scope, StudentQuery, UpdateStudentInput } from '@hsms/shared';
import { db } from '../../db/client';
import { classes, enrolments, guardians, schools, studentGuardians, students } from '../../db/schema';
import type { Principal } from '../../types';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertSchoolScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC')) {
    throw forbidden('Learner changes require school or academic scope');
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

export async function listStudents(principal: Principal, scopes: Scope[], query: StudentQuery) {
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(students.schoolId, school.id), isNull(students.deletedAt)];
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC') && !scopes.includes('ASSIGNED_CLASSES') && !scopes.includes('OWN_CHILDREN') && !scopes.includes('SELF')) {
    throw forbidden('Learner access for this scope is not available');
  }
  if (scopes.includes('SELF')) filters.push(eq(students.userId, principal.userId));
  if (scopes.includes('ASSIGNED_CLASSES') || scopes.includes('OWN_CHILDREN')) {
    throw forbidden('Learner access for this scope is not available yet');
  }
  if (query.status) filters.push(eq(students.status, query.status));
  if (query.q) {
    const term = `%${query.q.replace(/[\\%_]/g, '\\$&')}%`;
    filters.push(or(
      ilike(students.admissionNo, term),
      ilike(students.firstName, term),
      ilike(students.middleName, term),
      ilike(students.lastName, term),
    )!);
  }
  if (query.class_id) {
    const classFilter = and(eq(enrolments.classId, query.class_id), eq(enrolments.status, 'active'));
    filters.push(classFilter!);
  }
  const where = and(...filters);
  let dataQuery;
  let totalQuery;
  if (query.class_id) {
    dataQuery = db.select({ id: students.id, admissionNo: students.admissionNo, firstName: students.firstName, middleName: students.middleName, lastName: students.lastName, gender: students.gender, dateOfBirth: students.dateOfBirth, nationality: students.nationality, status: students.status, admissionDate: students.admissionDate, previousSchool: students.previousSchool, residence: students.residence, createdAt: students.createdAt, updatedAt: students.updatedAt })
      .from(students).innerJoin(enrolments, eq(enrolments.studentId, students.id)).where(where).orderBy(asc(students.lastName), asc(students.firstName));
    totalQuery = db.select({ count: count() }).from(students).innerJoin(enrolments, eq(enrolments.studentId, students.id)).where(where);
  } else {
    dataQuery = db.select().from(students).where(where).orderBy(asc(students.lastName), asc(students.firstName));
    totalQuery = db.select({ count: count() }).from(students).where(where);
  }
  const [data, total] = await Promise.all([
    dataQuery.limit(query.page_size).offset((query.page - 1) * query.page_size),
    totalQuery,
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function getStudent(id: string, principal: Principal, scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC') && !scopes.includes('ASSIGNED_CLASSES') && !scopes.includes('OWN_CHILDREN') && !scopes.includes('SELF')) {
    throw forbidden('Learner access for this scope is not available');
  }
  const [row] = await db.select().from(students).where(and(eq(students.id, id), isNull(students.deletedAt), scopes.includes('SELF') ? eq(students.userId, principal.userId) : undefined)).limit(1);
  if (!row) throw notFound('Learner not found');
  return row;
}

export async function createStudent(input: CreateStudentInput, scopes: Scope[]) {
  assertSchoolScope(scopes);
  const school = await getDefaultSchool();
  if (input.date_of_birth > input.admission_date) {
    throw new AppError(400, 'BUSINESS_RULE', 'Date of birth must be on or before the admission date');
  }
  try {
    const [row] = await db.insert(students).values({
      schoolId: school.id,
      userId: input.user_id,
      admissionNo: input.admission_no,
      firstName: input.first_name,
      middleName: input.middle_name,
      lastName: input.last_name,
      gender: input.gender,
      dateOfBirth: input.date_of_birth,
      nationality: input.nationality,
      photoUrl: input.photo_url,
      status: input.status ?? 'active',
      admissionDate: input.admission_date,
      previousSchool: input.previous_school,
      houseId: input.house_id,
      residence: input.residence ?? 'day',
      currentPathwayId: input.current_pathway_id,
    }).returning();
    return row!;
  } catch (error) {
    if (isUniqueViolation(error)) throw new AppError(409, 'CONFLICT', 'Admission number is already in use');
    throw error;
  }
}

export async function updateStudent(id: string, principal: Principal, scopes: Scope[], input: UpdateStudentInput) {
  assertSchoolScope(scopes);
  const [current] = await db.select().from(students).where(and(eq(students.id, id), isNull(students.deletedAt))).limit(1);
  if (!current) throw notFound('Learner not found');
  const dateOfBirth = input.date_of_birth ?? current.dateOfBirth;
  const admissionDate = input.admission_date ?? current.admissionDate;
  if (dateOfBirth > admissionDate) throw new AppError(400, 'BUSINESS_RULE', 'Date of birth must be on or before the admission date');
  try {
    const [row] = await db.update(students).set({
      userId: input.user_id,
      admissionNo: input.admission_no,
      firstName: input.first_name,
      middleName: input.middle_name,
      lastName: input.last_name,
      gender: input.gender,
      dateOfBirth: input.date_of_birth,
      nationality: input.nationality,
      photoUrl: input.photo_url,
      status: input.status,
      admissionDate: input.admission_date,
      previousSchool: input.previous_school,
      houseId: input.house_id,
      residence: input.residence,
      currentPathwayId: input.current_pathway_id,
      updatedAt: new Date(),
    }).where(and(eq(students.id, id), isNull(students.deletedAt))).returning();
    if (!row) throw notFound('Learner not found');
    return { previous: current, student: row };
  } catch (error) {
    if (isUniqueViolation(error)) throw new AppError(409, 'CONFLICT', 'Admission number is already in use');
    throw error;
  }
}

export async function archiveStudent(id: string, scopes: Scope[]) {
  assertSchoolScope(scopes);
  const [row] = await db.update(students).set({ deletedAt: new Date(), status: 'withdrawn', updatedAt: new Date() })
    .where(and(eq(students.id, id), isNull(students.deletedAt))).returning({ id: students.id, admissionNo: students.admissionNo });
  if (!row) throw notFound('Learner not found');
  return row;
}

export async function createGuardian(scopes: Scope[], input: {
  user_id?: string;
  first_name: string;
  last_name: string;
  relationship_default?: string;
  phone?: string;
  email?: string;
  address?: string;
  occupation?: string;
}) {
  assertSchoolScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(guardians).values({
    schoolId: school.id,
    userId: input.user_id,
    firstName: input.first_name,
    lastName: input.last_name,
    relationshipDefault: input.relationship_default,
    phone: input.phone,
    email: input.email,
    address: input.address,
    occupation: input.occupation,
  }).returning();
  return row!;
}

export async function linkGuardian(studentId: string, scopes: Scope[], input: {
  guardian_id: string;
  relationship: string;
  is_primary?: boolean;
  is_emergency?: boolean;
  can_view_fees?: boolean;
  can_view_discipline?: boolean;
  can_view_medical?: boolean;
}) {
  assertSchoolScope(scopes);
  const [student] = await db.select({ id: students.id }).from(students).where(eq(students.id, studentId)).limit(1);
  if (!student) throw notFound('Learner not found');
  const [guardian] = await db.select({ id: guardians.id }).from(guardians).where(eq(guardians.id, input.guardian_id)).limit(1);
  if (!guardian) throw notFound('Guardian not found');
  const [row] = await db.insert(studentGuardians).values({
    studentId,
    guardianId: input.guardian_id,
    relationship: input.relationship,
    isPrimary: input.is_primary ?? false,
    isEmergency: input.is_emergency ?? false,
    canViewFees: input.can_view_fees ?? true,
    canViewDiscipline: input.can_view_discipline ?? true,
    canViewMedical: input.can_view_medical ?? false,
  }).onConflictDoUpdate({
    target: [studentGuardians.studentId, studentGuardians.guardianId],
    set: {
      relationship: input.relationship,
      isPrimary: input.is_primary ?? false,
      isEmergency: input.is_emergency ?? false,
      canViewFees: input.can_view_fees ?? true,
      canViewDiscipline: input.can_view_discipline ?? true,
      canViewMedical: input.can_view_medical ?? false,
    },
  }).returning();
  return row!;
}

export async function listGuardians(scopes: Scope[], query: { page: number; page_size: number; q?: string }) {
  assertSchoolScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(guardians.schoolId, school.id)];
  if (query.q) {
    filters.push(or(
      ilike(guardians.firstName, `%${query.q}%`),
      ilike(guardians.lastName, `%${query.q}%`),
      ilike(guardians.phone, `%${query.q}%`),
      ilike(guardians.email, `%${query.q}%`),
    )!);
  }
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(guardians).where(where).orderBy(asc(guardians.lastName), asc(guardians.firstName))
      .limit(query.page_size).offset((query.page - 1) * query.page_size),
    db.select({ count: count() }).from(guardians).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function getGuardian(id: string, scopes: Scope[]) {
  assertSchoolScope(scopes);
  const [row] = await db.select().from(guardians).where(eq(guardians.id, id)).limit(1);
  if (!row) throw notFound('Guardian not found');
  return row;
}

export async function updateGuardian(id: string, scopes: Scope[], input: {
  user_id?: string | null;
  first_name?: string;
  last_name?: string;
  relationship_default?: string | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  occupation?: string | null;
}) {
  assertSchoolScope(scopes);
  const [row] = await db.update(guardians).set({
    userId: input.user_id,
    firstName: input.first_name,
    lastName: input.last_name,
    relationshipDefault: input.relationship_default,
    phone: input.phone,
    email: input.email,
    address: input.address,
    occupation: input.occupation,
  }).where(eq(guardians.id, id)).returning();
  if (!row) throw notFound('Guardian not found');
  return row;
}

export async function unlinkGuardian(studentId: string, guardianId: string, scopes: Scope[]) {
  assertSchoolScope(scopes);
  const [row] = await db.delete(studentGuardians)
    .where(and(eq(studentGuardians.studentId, studentId), eq(studentGuardians.guardianId, guardianId)))
    .returning();
  if (!row) throw notFound('Student-parent relationship not found');
  return row;
}

export async function enrolStudent(studentId: string, scopes: Scope[], input: {
  class_id: string;
  academic_year_id: string;
  start_date: string;
}) {
  assertSchoolScope(scopes);
  const [student] = await db.select({ id: students.id }).from(students).where(and(eq(students.id, studentId), isNull(students.deletedAt))).limit(1);
  if (!student) throw notFound('Learner not found');
  const [classRow] = await db.select({ id: classes.id }).from(classes).where(eq(classes.id, input.class_id)).limit(1);
  if (!classRow) throw notFound('Class not found');
  try {
    await db.update(enrolments).set({ status: 'completed', endDate: input.start_date })
      .where(and(eq(enrolments.studentId, studentId), eq(enrolments.status, 'active')));
    const [row] = await db.insert(enrolments).values({
      studentId,
      classId: input.class_id,
      academicYearId: input.academic_year_id,
      startDate: input.start_date,
    }).returning();
    return row!;
  } catch (error) {
    if (isUniqueViolation(error)) throw new AppError(409, 'CONFLICT', 'Learner is already actively enrolled in this academic year');
    throw error;
  }
}

import { and, asc, count, eq, ilike, isNull, or, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { classSubjects, classes, departments, schools, staff, subjects } from '../../db/schema';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertStaffScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC')) {
    throw forbidden('Staff changes require school or academic scope');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

function conflict(message: string): never {
  throw new AppError(409, 'CONFLICT', message);
}

function isUniqueViolation(error: unknown) {
  return (
    (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') ||
    (typeof error === 'object' && error !== null && 'cause' in error &&
      typeof error.cause === 'object' && error.cause !== null && 'code' in error.cause &&
      error.cause.code === '23505')
  );
}

export async function listDepartments(scopes: Scope[], q: { page: number; page_size: number; q?: string }) {
  assertStaffScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(departments.schoolId, school.id)];
  if (q.q) filters.push(ilike(departments.name, `%${q.q}%`));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(departments).where(where).orderBy(asc(departments.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(departments).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createDepartment(scopes: Scope[], input: { name: string; head_staff_id?: string }) {
  assertStaffScope(scopes);
  const school = await getDefaultSchool();
  if (input.head_staff_id) {
    const [head] = await db.select({ id: staff.id }).from(staff).where(and(eq(staff.id, input.head_staff_id), isNull(staff.deletedAt))).limit(1);
    if (!head) throw notFound('Department head staff record not found');
  }
  try {
    const [row] = await db.insert(departments).values({
      schoolId: school.id,
      name: input.name,
      headStaffId: input.head_staff_id,
    }).returning();
    return row!;
  } catch (error) {
    if (isUniqueViolation(error)) conflict('Department name already exists');
    throw error;
  }
}

export async function updateDepartment(id: string, scopes: Scope[], input: { name?: string; head_staff_id?: string | null }) {
  assertStaffScope(scopes);
  if (input.head_staff_id) {
    const [head] = await db.select({ id: staff.id }).from(staff).where(and(eq(staff.id, input.head_staff_id), isNull(staff.deletedAt))).limit(1);
    if (!head) throw notFound('Department head staff record not found');
  }
  try {
    const [row] = await db.update(departments).set({
      name: input.name,
      headStaffId: input.head_staff_id,
    }).where(eq(departments.id, id)).returning();
    if (!row) throw notFound('Department not found');
    return row;
  } catch (error) {
    if (isUniqueViolation(error)) conflict('Department name already exists');
    throw error;
  }
}

export async function listStaff(scopes: Scope[], q: {
  page: number;
  page_size: number;
  q?: string;
  status?: 'active' | 'on_leave' | 'suspended' | 'terminated';
  department_id?: string;
}) {
  assertStaffScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(staff.schoolId, school.id), isNull(staff.deletedAt)];
  if (q.status) filters.push(eq(staff.status, q.status));
  if (q.department_id) filters.push(eq(staff.departmentId, q.department_id));
  if (q.q) {
    filters.push(or(
      ilike(staff.employeeNo, `%${q.q}%`),
      ilike(staff.firstName, `%${q.q}%`),
      ilike(staff.lastName, `%${q.q}%`),
    )!);
  }
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(staff).where(where).orderBy(asc(staff.lastName), asc(staff.firstName)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(staff).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function getStaff(id: string, scopes: Scope[]) {
  assertStaffScope(scopes);
  const [row] = await db.select().from(staff).where(and(eq(staff.id, id), isNull(staff.deletedAt))).limit(1);
  if (!row) throw notFound('Staff member not found');
  return row;
}

export async function createStaff(scopes: Scope[], input: {
  user_id?: string;
  employee_no: string;
  tsc_no?: string;
  first_name: string;
  last_name: string;
  gender?: string;
  phone?: string;
  email?: string;
  department_id?: string;
  employment_type?: 'permanent' | 'contract' | 'temporary' | 'intern';
  status?: 'active' | 'on_leave' | 'suspended' | 'terminated';
  hired_on?: string;
  qualifications?: unknown[];
}) {
  assertStaffScope(scopes);
  const school = await getDefaultSchool();
  if (input.department_id) {
    const [department] = await db.select({ id: departments.id }).from(departments).where(eq(departments.id, input.department_id)).limit(1);
    if (!department) throw notFound('Department not found');
  }
  try {
    const [row] = await db.insert(staff).values({
      schoolId: school.id,
      userId: input.user_id,
      employeeNo: input.employee_no,
      tscNo: input.tsc_no,
      firstName: input.first_name,
      lastName: input.last_name,
      gender: input.gender,
      phone: input.phone,
      email: input.email,
      departmentId: input.department_id,
      employmentType: input.employment_type ?? 'permanent',
      status: input.status ?? 'active',
      hiredOn: input.hired_on,
      qualifications: input.qualifications ?? [],
    }).returning();
    return row!;
  } catch (error) {
    if (isUniqueViolation(error)) conflict('Employee number already exists');
    throw error;
  }
}

export async function updateStaff(id: string, scopes: Scope[], input: {
  user_id?: string | null;
  employee_no?: string;
  tsc_no?: string | null;
  first_name?: string;
  last_name?: string;
  gender?: string | null;
  phone?: string | null;
  email?: string | null;
  department_id?: string | null;
  employment_type?: 'permanent' | 'contract' | 'temporary' | 'intern';
  status?: 'active' | 'on_leave' | 'suspended' | 'terminated';
  hired_on?: string | null;
  qualifications?: unknown[];
}) {
  assertStaffScope(scopes);
  if (input.department_id) {
    const [department] = await db.select({ id: departments.id }).from(departments).where(eq(departments.id, input.department_id)).limit(1);
    if (!department) throw notFound('Department not found');
  }
  try {
    const [row] = await db.update(staff).set({
      userId: input.user_id,
      employeeNo: input.employee_no,
      tscNo: input.tsc_no,
      firstName: input.first_name,
      lastName: input.last_name,
      gender: input.gender,
      phone: input.phone,
      email: input.email,
      departmentId: input.department_id,
      employmentType: input.employment_type,
      status: input.status,
      hiredOn: input.hired_on,
      qualifications: input.qualifications,
      updatedAt: new Date(),
    }).where(and(eq(staff.id, id), isNull(staff.deletedAt))).returning();
    if (!row) throw notFound('Staff member not found');
    return row;
  } catch (error) {
    if (isUniqueViolation(error)) conflict('Employee number already exists');
    throw error;
  }
}

export async function archiveStaff(id: string, scopes: Scope[]) {
  assertStaffScope(scopes);
  const [row] = await db.update(staff).set({ deletedAt: new Date(), status: 'terminated', updatedAt: new Date() })
    .where(and(eq(staff.id, id), isNull(staff.deletedAt))).returning({ id: staff.id, employeeNo: staff.employeeNo });
  if (!row) throw notFound('Staff member not found');
  return row;
}

export async function setClassSubjects(classId: string, scopes: Scope[], assignments: {
  subject_id: string;
  teacher_id?: string | null;
}[]) {
  assertStaffScope(scopes);
  const [classRow] = await db.select({ id: classes.id }).from(classes).where(eq(classes.id, classId)).limit(1);
  if (!classRow) throw notFound('Class not found');
  return db.transaction(async (tx) => {
    for (const assignment of assignments) {
      const [subject] = await tx.select({ id: subjects.id }).from(subjects).where(eq(subjects.id, assignment.subject_id)).limit(1);
      if (!subject) throw notFound('Subject not found');
      if (assignment.teacher_id) {
        const [teacher] = await tx.select({ id: staff.id }).from(staff).where(and(eq(staff.id, assignment.teacher_id), isNull(staff.deletedAt))).limit(1);
        if (!teacher) throw notFound('Staff member not found');
      }
    }
    await tx.delete(classSubjects).where(eq(classSubjects.classId, classId));
    if (assignments.length === 0) return [];
    return tx.insert(classSubjects).values(assignments.map((a) => ({
      classId,
      subjectId: a.subject_id,
      teacherId: a.teacher_id ?? null,
    }))).returning();
  });
}

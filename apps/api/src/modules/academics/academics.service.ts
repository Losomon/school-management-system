import { and, asc, count, eq, ilike, or, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import {
  academicYears,
  classes,
  gradeLevels,
  schools,
  streams,
  subjects,
  terms,
} from '../../db/schema';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertSchoolScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC')) {
    throw forbidden('Academic changes require school or academic scope');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db
    .insert(schools)
    .values({ name: 'Default School' })
    .returning({ id: schools.id });
  return created!;
}

function conflict(message: string): never {
  throw new AppError(409, 'CONFLICT', message);
}

function hasDateRangeConflict(startDate: string, endDate: string) {
  if (startDate > endDate) {
    throw new AppError(400, 'BUSINESS_RULE', 'Start date must be on or before end date');
  }
}

function isUniqueViolation(error: unknown) {
  return (
    (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') ||
    (typeof error === 'object' &&
      error !== null &&
      'cause' in error &&
      typeof error.cause === 'object' &&
      error.cause !== null &&
      'code' in error.cause &&
      error.cause.code === '23505')
  );
}

export async function listAcademicYears(scopes: Scope[], q: {
  page: number;
  page_size: number;
  q?: string;
  status?: 'planned' | 'active' | 'closed' | 'archived';
}) {
  assertSchoolScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(academicYears.schoolId, school.id)];
  if (q.status) filters.push(eq(academicYears.status, q.status));
  if (q.q) filters.push(ilike(academicYears.name, `%${q.q}%`));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(academicYears).where(where).orderBy(asc(academicYears.startDate)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(academicYears).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createAcademicYear(scopes: Scope[], input: {
  name: string;
  start_date: string;
  end_date: string;
}) {
  assertSchoolScope(scopes);
  hasDateRangeConflict(input.start_date, input.end_date);
  const school = await getDefaultSchool();
  try {
    const [row] = await db.insert(academicYears).values({
      schoolId: school.id,
      name: input.name,
      startDate: input.start_date,
      endDate: input.end_date,
    }).returning();
    if (!row) throw new AppError(500, 'INTERNAL_ERROR', 'Could not create academic year');
    return row;
  } catch (error) {
    if (isUniqueViolation(error)) conflict('Academic year name already exists');
    throw error;
  }
}

export async function updateAcademicYear(id: string, scopes: Scope[], input: {
  name?: string;
  start_date?: string;
  end_date?: string;
}) {
  assertSchoolScope(scopes);
  const [current] = await db.select().from(academicYears).where(eq(academicYears.id, id)).limit(1);
  if (!current) throw notFound('Academic year not found');
  const startDate = input.start_date ?? current.startDate;
  const endDate = input.end_date ?? current.endDate;
  hasDateRangeConflict(startDate, endDate);
  try {
    const [row] = await db.update(academicYears).set({
      name: input.name,
      startDate: input.start_date,
      endDate: input.end_date,
    }).where(eq(academicYears.id, id)).returning();
    if (!row) throw notFound('Academic year not found');
    return { previous: current, row };
  } catch (error) {
    if (isUniqueViolation(error)) conflict('Academic year name already exists');
    throw error;
  }
}

async function transitionAcademicYear(id: string, scopes: Scope[], status: 'active' | 'closed' | 'archived') {
  assertSchoolScope(scopes);
  const school = await getDefaultSchool();
  return db.transaction(async (tx) => {
    if (status === 'active') {
      await tx.update(academicYears).set({ status: 'planned' }).where(and(eq(academicYears.schoolId, school.id), eq(academicYears.status, 'active')));
    }
    const [row] = await tx.update(academicYears).set({ status }).where(eq(academicYears.id, id)).returning();
    if (!row) throw notFound('Academic year not found');
    return row;
  });
}

export const activateAcademicYear = (id: string, scopes: Scope[]) => transitionAcademicYear(id, scopes, 'active');
export const closeAcademicYear = (id: string, scopes: Scope[]) => transitionAcademicYear(id, scopes, 'closed');
export const archiveAcademicYear = (id: string, scopes: Scope[]) => transitionAcademicYear(id, scopes, 'archived');

export async function listTerms(scopes: Scope[], q: {
  page: number;
  page_size: number;
  q?: string;
  academic_year_id?: string;
  status?: 'planned' | 'active' | 'closed';
}) {
  assertSchoolScope(scopes);
  const filters: SQL[] = [];
  if (q.academic_year_id) filters.push(eq(terms.academicYearId, q.academic_year_id));
  if (q.status) filters.push(eq(terms.status, q.status));
  if (q.q) filters.push(ilike(terms.name, `%${q.q}%`));
  const where = filters.length ? and(...filters) : undefined;
  const [data, total] = await Promise.all([
    db.select().from(terms).where(where).orderBy(asc(terms.sequence)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(terms).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createTerm(scopes: Scope[], input: {
  academic_year_id: string;
  name: string;
  sequence: number;
  start_date: string;
  end_date: string;
}) {
  assertSchoolScope(scopes);
  hasDateRangeConflict(input.start_date, input.end_date);
  const [year] = await db.select({ id: academicYears.id }).from(academicYears).where(eq(academicYears.id, input.academic_year_id)).limit(1);
  if (!year) throw notFound('Academic year not found');
  try {
    const [row] = await db.insert(terms).values({
      academicYearId: input.academic_year_id,
      name: input.name,
      sequence: input.sequence,
      startDate: input.start_date,
      endDate: input.end_date,
    }).returning();
    return row!;
  } catch (error) {
    if (isUniqueViolation(error)) conflict('Term sequence or name conflicts in this academic year');
    throw error;
  }
}

export async function updateTerm(id: string, scopes: Scope[], input: {
  academic_year_id?: string;
  name?: string;
  sequence?: number;
  start_date?: string;
  end_date?: string;
}) {
  assertSchoolScope(scopes);
  const [current] = await db.select().from(terms).where(eq(terms.id, id)).limit(1);
  if (!current) throw notFound('Term not found');
  if (input.academic_year_id) {
    const [year] = await db.select({ id: academicYears.id }).from(academicYears).where(eq(academicYears.id, input.academic_year_id)).limit(1);
    if (!year) throw notFound('Academic year not found');
  }
  hasDateRangeConflict(input.start_date ?? current.startDate, input.end_date ?? current.endDate);
  const [row] = await db.update(terms).set({
    academicYearId: input.academic_year_id,
    name: input.name,
    sequence: input.sequence,
    startDate: input.start_date,
    endDate: input.end_date,
  }).where(eq(terms.id, id)).returning();
  if (!row) throw notFound('Term not found');
  return { previous: current, row };
}

export async function activateTerm(id: string, scopes: Scope[]) {
  assertSchoolScope(scopes);
  const [current] = await db.select().from(terms).where(eq(terms.id, id)).limit(1);
  if (!current) throw notFound('Term not found');
  await db.update(terms).set({ status: 'planned' }).where(and(eq(terms.academicYearId, current.academicYearId), eq(terms.status, 'active')));
  const [row] = await db.update(terms).set({ status: 'active' }).where(eq(terms.id, id)).returning();
  return row!;
}

export async function listGradeLevels(scopes: Scope[], q: { page: number; page_size: number; q?: string }) {
  assertSchoolScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(gradeLevels.schoolId, school.id)];
  if (q.q) filters.push(ilike(gradeLevels.name, `%${q.q}%`));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(gradeLevels).where(where).orderBy(asc(gradeLevels.sequence)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(gradeLevels).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createGradeLevel(scopes: Scope[], input: { name: string; school_level?: string; sequence: number; is_legacy?: boolean }) {
  assertSchoolScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(gradeLevels).values({
    schoolId: school.id,
    name: input.name,
    schoolLevel: input.school_level,
    sequence: input.sequence,
    isLegacy: input.is_legacy ?? false,
  }).returning();
  return row!;
}

export async function updateGradeLevel(id: string, scopes: Scope[], input: { name?: string; school_level?: string | null; sequence?: number; is_legacy?: boolean }) {
  assertSchoolScope(scopes);
  const [row] = await db.update(gradeLevels).set({
    name: input.name,
    schoolLevel: input.school_level,
    sequence: input.sequence,
    isLegacy: input.is_legacy,
  }).where(eq(gradeLevels.id, id)).returning();
  if (!row) throw notFound('Grade level not found');
  return row;
}

export async function listStreams(scopes: Scope[], q: { page: number; page_size: number; q?: string; is_active?: boolean }) {
  assertSchoolScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(streams.schoolId, school.id)];
  if (q.q) filters.push(or(ilike(streams.name, `%${q.q}%`), ilike(streams.code, `%${q.q}%`))!);
  if (q.is_active !== undefined) filters.push(eq(streams.isActive, q.is_active));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(streams).where(where).orderBy(asc(streams.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(streams).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createStream(scopes: Scope[], input: { name: string; code?: string; is_active?: boolean }) {
  assertSchoolScope(scopes);
  const school = await getDefaultSchool();
  try {
    const [row] = await db.insert(streams).values({
      schoolId: school.id,
      name: input.name,
      code: input.code,
      isActive: input.is_active ?? true,
    }).returning();
    return row!;
  } catch (error) {
    if (isUniqueViolation(error)) conflict('Stream name already exists');
    throw error;
  }
}

export async function updateStream(id: string, scopes: Scope[], input: { name?: string; code?: string | null; is_active?: boolean }) {
  assertSchoolScope(scopes);
  const [row] = await db.update(streams).set({
    name: input.name,
    code: input.code,
    isActive: input.is_active,
  }).where(eq(streams.id, id)).returning();
  if (!row) throw notFound('Stream not found');
  return row;
}

export async function listSubjects(scopes: Scope[], q: { page: number; page_size: number; q?: string; is_active?: boolean }) {
  assertSchoolScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(subjects.schoolId, school.id)];
  if (q.q) filters.push(or(ilike(subjects.code, `%${q.q}%`), ilike(subjects.name, `%${q.q}%`))!);
  if (q.is_active !== undefined) filters.push(eq(subjects.isActive, q.is_active));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(subjects).where(where).orderBy(asc(subjects.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(subjects).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createSubject(scopes: Scope[], input: { code: string; name: string; category?: string; department_id?: string; is_compulsory?: boolean; is_active?: boolean }) {
  assertSchoolScope(scopes);
  const school = await getDefaultSchool();
  try {
    const [row] = await db.insert(subjects).values({
      schoolId: school.id,
      departmentId: input.department_id,
      code: input.code,
      name: input.name,
      category: input.category,
      isCompulsory: input.is_compulsory ?? false,
      isActive: input.is_active ?? true,
    }).returning();
    return row!;
  } catch (error) {
    if (isUniqueViolation(error)) conflict('Subject code already exists');
    throw error;
  }
}

export async function updateSubject(id: string, scopes: Scope[], input: { code?: string; name?: string; category?: string | null; department_id?: string | null; is_compulsory?: boolean; is_active?: boolean }) {
  assertSchoolScope(scopes);
  try {
    const [row] = await db.update(subjects).set({
      departmentId: input.department_id,
      code: input.code,
      name: input.name,
      category: input.category,
      isCompulsory: input.is_compulsory,
      isActive: input.is_active,
    }).where(eq(subjects.id, id)).returning();
    if (!row) throw notFound('Subject not found');
    return row;
  } catch (error) {
    if (isUniqueViolation(error)) conflict('Subject code already exists');
    throw error;
  }
}

export async function listClasses(scopes: Scope[], q: {
  page: number;
  page_size: number;
  q?: string;
  academic_year_id?: string;
  grade_level_id?: string;
  stream_id?: string;
}) {
  assertSchoolScope(scopes);
  const filters: SQL[] = [];
  if (q.academic_year_id) filters.push(eq(classes.academicYearId, q.academic_year_id));
  if (q.grade_level_id) filters.push(eq(classes.gradeLevelId, q.grade_level_id));
  if (q.stream_id) filters.push(eq(classes.streamId, q.stream_id));
  if (q.q) filters.push(ilike(classes.name, `%${q.q}%`));
  const where = filters.length ? and(...filters) : undefined;
  const [data, total] = await Promise.all([
    db.select().from(classes).where(where).orderBy(asc(classes.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(classes).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createClass(scopes: Scope[], input: {
  academic_year_id: string;
  grade_level_id: string;
  stream_id?: string;
  name: string;
  class_teacher_id?: string;
  room_id?: string;
  capacity?: number;
}) {
  assertSchoolScope(scopes);
  const [year] = await db.select({ id: academicYears.id }).from(academicYears).where(eq(academicYears.id, input.academic_year_id)).limit(1);
  if (!year) throw notFound('Academic year not found');
  const [grade] = await db.select({ id: gradeLevels.id }).from(gradeLevels).where(eq(gradeLevels.id, input.grade_level_id)).limit(1);
  if (!grade) throw notFound('Grade level not found');
  if (input.stream_id) {
    const [stream] = await db.select({ id: streams.id }).from(streams).where(eq(streams.id, input.stream_id)).limit(1);
    if (!stream) throw notFound('Stream not found');
  }
  try {
    const [row] = await db.insert(classes).values({
      academicYearId: input.academic_year_id,
      gradeLevelId: input.grade_level_id,
      streamId: input.stream_id,
      name: input.name,
      classTeacherId: input.class_teacher_id,
      roomId: input.room_id,
      capacity: input.capacity ?? 40,
    }).returning();
    return row!;
  } catch (error) {
    if (isUniqueViolation(error)) conflict('A class with this name already exists for the grade and academic year');
    throw error;
  }
}

export async function updateClass(id: string, scopes: Scope[], input: {
  academic_year_id?: string;
  grade_level_id?: string;
  stream_id?: string | null;
  name?: string;
  class_teacher_id?: string | null;
  room_id?: string | null;
  capacity?: number;
}) {
  assertSchoolScope(scopes);
  if (input.academic_year_id) {
    const [year] = await db.select({ id: academicYears.id }).from(academicYears).where(eq(academicYears.id, input.academic_year_id)).limit(1);
    if (!year) throw notFound('Academic year not found');
  }
  if (input.grade_level_id) {
    const [grade] = await db.select({ id: gradeLevels.id }).from(gradeLevels).where(eq(gradeLevels.id, input.grade_level_id)).limit(1);
    if (!grade) throw notFound('Grade level not found');
  }
  if (input.stream_id) {
    const [stream] = await db.select({ id: streams.id }).from(streams).where(eq(streams.id, input.stream_id)).limit(1);
    if (!stream) throw notFound('Stream not found');
  }
  try {
    const [row] = await db.update(classes).set({
      academicYearId: input.academic_year_id,
      gradeLevelId: input.grade_level_id,
      streamId: input.stream_id,
      name: input.name,
      classTeacherId: input.class_teacher_id,
      roomId: input.room_id,
      capacity: input.capacity,
    }).where(eq(classes.id, id)).returning();
    if (!row) throw notFound('Class not found');
    return row;
  } catch (error) {
    if (isUniqueViolation(error)) conflict('A class with this name already exists for the grade and academic year');
    throw error;
  }
}

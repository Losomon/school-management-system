import { and, asc, count, eq, gte, lte, sql, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { attendanceRecords, attendanceSessions, classes, students } from '../../db/schema';
import type { Principal } from '../../types';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertAttendanceScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC') && !scopes.includes('ASSIGNED_CLASSES') && !scopes.includes('CLASS')) {
    throw forbidden('Attendance access for this scope is not available');
  }
}

function assertAttendanceWriteScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC') && !scopes.includes('ASSIGNED_CLASSES') && !scopes.includes('CLASS')) {
    throw forbidden('Attendance changes require school, academic, or assigned-class scope');
  }
}

export async function createSession(principal: Principal, scopes: Scope[], input: {
  class_id: string;
  date: string;
  period_id?: string;
}) {
  assertAttendanceWriteScope(scopes);
  const [classRow] = await db.select({ id: classes.id }).from(classes).where(eq(classes.id, input.class_id)).limit(1);
  if (!classRow) throw notFound('Class not found');
  try {
    const [row] = await db.insert(attendanceSessions).values({
      classId: input.class_id,
      date: input.date,
      periodId: input.period_id,
      takenBy: principal.userId,
    }).returning();
    return row!;
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
      throw new AppError(409, 'CONFLICT', 'An attendance session already exists for this class, date, and period');
    }
    throw error;
  }
}

export async function submitSession(sessionId: string, principal: Principal, scopes: Scope[], records: {
  student_id: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  note?: string | null;
}[]) {
  assertAttendanceWriteScope(scopes);
  const [session] = await db.select().from(attendanceSessions).where(eq(attendanceSessions.id, sessionId)).limit(1);
  if (!session) throw notFound('Attendance session not found');
  return db.transaction(async (tx) => {
    for (const record of records) {
      const [student] = await tx.select({ id: students.id }).from(students).where(eq(students.id, record.student_id)).limit(1);
      if (!student) throw notFound('Learner not found');
    }
    await tx.delete(attendanceRecords).where(eq(attendanceRecords.sessionId, sessionId));
    const inserted = records.length
      ? await tx.insert(attendanceRecords).values(records.map((r) => ({
          sessionId,
          studentId: r.student_id,
          status: r.status,
          note: r.note ?? null,
        }))).returning()
      : [];
    await tx.update(attendanceSessions).set({ submittedAt: new Date(), takenBy: principal.userId })
      .where(eq(attendanceSessions.id, sessionId));
    return inserted;
  });
}

export async function getSession(sessionId: string, scopes: Scope[]) {
  assertAttendanceScope(scopes);
  const [session] = await db.select().from(attendanceSessions).where(eq(attendanceSessions.id, sessionId)).limit(1);
  if (!session) throw notFound('Attendance session not found');
  const records = await db.select().from(attendanceRecords).where(eq(attendanceRecords.sessionId, sessionId)).orderBy(asc(attendanceRecords.studentId));
  return { ...session, records };
}

export async function listSessions(scopes: Scope[], query: {
  page: number;
  page_size: number;
  class_id?: string;
  date?: string;
  from?: string;
  to?: string;
}) {
  assertAttendanceScope(scopes);
  const filters: SQL[] = [];
  if (query.class_id) filters.push(eq(attendanceSessions.classId, query.class_id));
  if (query.date) filters.push(eq(attendanceSessions.date, query.date));
  if (query.from) filters.push(gte(attendanceSessions.date, query.from));
  if (query.to) filters.push(lte(attendanceSessions.date, query.to));
  const where = filters.length ? and(...filters) : undefined;
  const [data, total] = await Promise.all([
    db.select().from(attendanceSessions).where(where).orderBy(asc(attendanceSessions.date))
      .limit(query.page_size).offset((query.page - 1) * query.page_size),
    db.select({ count: count() }).from(attendanceSessions).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function attendanceReport(scopes: Scope[], query: {
  class_id?: string;
  from: string;
  to: string;
}) {
  assertAttendanceScope(scopes);
  const filters: SQL[] = [
    gte(attendanceSessions.date, query.from),
    lte(attendanceSessions.date, query.to),
  ];
  if (query.class_id) filters.push(eq(attendanceSessions.classId, query.class_id));
  const rows = await db
    .select({
      studentId: attendanceRecords.studentId,
      present: count(sql`case when ${attendanceRecords.status} = 'present' then 1 end`),
      absent: count(sql`case when ${attendanceRecords.status} = 'absent' then 1 end`),
      late: count(sql`case when ${attendanceRecords.status} = 'late' then 1 end`),
      excused: count(sql`case when ${attendanceRecords.status} = 'excused' then 1 end`),
      total: count(),
    })
    .from(attendanceRecords)
    .innerJoin(attendanceSessions, eq(attendanceSessions.id, attendanceRecords.sessionId))
    .where(and(...filters))
    .groupBy(attendanceRecords.studentId);
  return rows;
}

import { and, asc, eq } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import {
  schools,
  timetableEntries,
  timetablePeriods,
  timetableRooms,
} from '../../db/schema';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertTimetableScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC') && !scopes.includes('ASSIGNED_CLASSES')) {
    throw forbidden('Timetable access for this scope is not available');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listPeriods(scopes: Scope[]) {
  assertTimetableScope(scopes);
  const school = await getDefaultSchool();
  return db.select().from(timetablePeriods).where(eq(timetablePeriods.schoolId, school.id)).orderBy(asc(timetablePeriods.sequence));
}

export async function createPeriod(scopes: Scope[], input: {
  name: string;
  start_time: string;
  end_time: string;
  is_break?: boolean;
  sequence?: number;
}) {
  assertTimetableScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(timetablePeriods).values({
    schoolId: school.id,
    name: input.name,
    startTime: input.start_time,
    endTime: input.end_time,
    isBreak: input.is_break ?? false,
    sequence: input.sequence ?? 0,
  }).returning();
  return row!;
}

export async function listRooms(scopes: Scope[]) {
  assertTimetableScope(scopes);
  const school = await getDefaultSchool();
  return db.select().from(timetableRooms).where(eq(timetableRooms.schoolId, school.id)).orderBy(asc(timetableRooms.name));
}

export async function createRoom(scopes: Scope[], input: { name: string; type?: string; capacity?: number }) {
  assertTimetableScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(timetableRooms).values({
    schoolId: school.id,
    name: input.name,
    type: input.type,
    capacity: input.capacity ?? 0,
  }).returning();
  return row!;
}

export async function listEntries(scopes: Scope[], termId?: string, classId?: string, teacherId?: string) {
  assertTimetableScope(scopes);
  const filters = [];
  if (termId) filters.push(eq(timetableEntries.termId, termId));
  if (classId) filters.push(eq(timetableEntries.classId, classId));
  if (teacherId) filters.push(eq(timetableEntries.teacherId, teacherId));
  const where = filters.length ? and(...filters) : undefined;
  return db.select().from(timetableEntries).where(where).orderBy(asc(timetableEntries.dayOfWeek), asc(timetableEntries.periodId));
}

export async function createEntry(scopes: Scope[], input: {
  term_id: string;
  class_id: string;
  subject_id?: string;
  teacher_id?: string;
  room_id?: string;
  day_of_week: number;
  period_id: string;
}) {
  assertTimetableScope(scopes);
  if (input.teacher_id) {
    const [teacherConflict] = await db.select({ id: timetableEntries.id }).from(timetableEntries).where(and(
      eq(timetableEntries.termId, input.term_id),
      eq(timetableEntries.teacherId, input.teacher_id),
      eq(timetableEntries.dayOfWeek, input.day_of_week),
      eq(timetableEntries.periodId, input.period_id),
    )).limit(1);
    if (teacherConflict) throw new AppError(409, 'CONFLICT', 'Teacher has another timetable entry in this period');
  }
  if (input.room_id) {
    const [roomConflict] = await db.select({ id: timetableEntries.id }).from(timetableEntries).where(and(
      eq(timetableEntries.termId, input.term_id),
      eq(timetableEntries.roomId, input.room_id),
      eq(timetableEntries.dayOfWeek, input.day_of_week),
      eq(timetableEntries.periodId, input.period_id),
    )).limit(1);
    if (roomConflict) throw new AppError(409, 'CONFLICT', 'Room is already booked in this period');
  }
  try {
    const [row] = await db.insert(timetableEntries).values({
      termId: input.term_id,
      classId: input.class_id,
      subjectId: input.subject_id,
      teacherId: input.teacher_id,
      roomId: input.room_id,
      dayOfWeek: input.day_of_week,
      periodId: input.period_id,
    }).returning();
    return row!;
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
      throw new AppError(409, 'CONFLICT', 'Class already has an entry in this period');
    }
    throw error;
  }
}

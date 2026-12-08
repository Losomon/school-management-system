import { and, asc, eq, ilike, count } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import {
  boardingAssignments,
  boardingAttendance,
  boardingBeds,
  boardingRooms,
  dormitories,
  schools,
  students,
} from '../../db/schema';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertBoardingScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('SYSTEM')) {
    throw forbidden('Boarding changes require school or system scope');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listDormitories(scopes: Scope[], q: { page: number; page_size: number; q?: string }) {
  assertBoardingScope(scopes);
  const school = await getDefaultSchool();
  const where = q.q
    ? and(eq(dormitories.schoolId, school.id), ilike(dormitories.name, `%${q.q}%`))
    : eq(dormitories.schoolId, school.id);
  const [data, total] = await Promise.all([
    db.select().from(dormitories).where(where).orderBy(asc(dormitories.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(dormitories).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createDormitory(scopes: Scope[], input: { name: string; gender?: string; is_active?: boolean }) {
  assertBoardingScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(dormitories).values({
    schoolId: school.id,
    name: input.name,
    gender: input.gender,
    isActive: input.is_active ?? true,
  }).returning();
  return row!;
}

export async function updateDormitory(id: string, scopes: Scope[], input: { name?: string; gender?: string | null; is_active?: boolean }) {
  assertBoardingScope(scopes);
  const [row] = await db.update(dormitories).set({
    name: input.name,
    gender: input.gender,
    isActive: input.is_active,
  }).where(eq(dormitories.id, id)).returning();
  if (!row) throw notFound('Dormitory not found');
  return row;
}

export async function createRoom(dormitoryId: string, scopes: Scope[], input: { name: string; capacity?: number }) {
  assertBoardingScope(scopes);
  const [dormitory] = await db.select({ id: dormitories.id }).from(dormitories).where(eq(dormitories.id, dormitoryId)).limit(1);
  if (!dormitory) throw notFound('Dormitory not found');
  const [row] = await db.insert(boardingRooms).values({
    dormitoryId,
    name: input.name,
    capacity: input.capacity ?? 0,
  }).returning();
  return row!;
}

export async function createBed(roomId: string, scopes: Scope[], input: { label: string; status?: 'available' | 'occupied' | 'maintenance' }) {
  assertBoardingScope(scopes);
  const [room] = await db.select({ id: boardingRooms.id }).from(boardingRooms).where(eq(boardingRooms.id, roomId)).limit(1);
  if (!room) throw notFound('Boarding room not found');
  try {
    const [row] = await db.insert(boardingBeds).values({
      roomId,
      label: input.label,
      status: input.status ?? 'available',
    }).returning();
    return row!;
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
      throw new AppError(409, 'CONFLICT', 'A bed with this label already exists in the room');
    }
    throw error;
  }
}

export async function assignBed(scopes: Scope[], input: {
  student_id: string;
  bed_id: string;
  term_id?: string;
  start_date: string;
}) {
  assertBoardingScope(scopes);
  const [student] = await db.select({ id: students.id }).from(students).where(eq(students.id, input.student_id)).limit(1);
  if (!student) throw notFound('Learner not found');
  const [bed] = await db.select().from(boardingBeds).where(eq(boardingBeds.id, input.bed_id)).limit(1);
  if (!bed) throw notFound('Bed not found');
  if (bed.status !== 'available') throw new AppError(422, 'BUSINESS_RULE', 'Bed is not available');
  const [activeAssignment] = await db.select({ id: boardingAssignments.id }).from(boardingAssignments)
    .where(and(eq(boardingAssignments.studentId, input.student_id), eq(boardingAssignments.status, 'active'))).limit(1);
  if (activeAssignment) throw new AppError(409, 'CONFLICT', 'Learner already has an active boarding assignment');
  return db.transaction(async (tx) => {
    const [row] = await tx.insert(boardingAssignments).values({
      studentId: input.student_id,
      bedId: input.bed_id,
      termId: input.term_id,
      startDate: input.start_date,
    }).returning();
    await tx.update(boardingBeds).set({ status: 'occupied' }).where(eq(boardingBeds.id, input.bed_id));
    return row!;
  });
}

export async function releaseBed(assignmentId: string, scopes: Scope[], endDate: string) {
  assertBoardingScope(scopes);
  const [assignment] = await db.select().from(boardingAssignments).where(eq(boardingAssignments.id, assignmentId)).limit(1);
  if (!assignment) throw notFound('Boarding assignment not found');
  if (assignment.status !== 'active') throw new AppError(409, 'CONFLICT', 'Boarding assignment is already completed');
  return db.transaction(async (tx) => {
    const [row] = await tx.update(boardingAssignments).set({ status: 'completed', endDate }).where(eq(boardingAssignments.id, assignmentId)).returning();
    await tx.update(boardingBeds).set({ status: 'available' }).where(eq(boardingBeds.id, assignment.bedId));
    return row!;
  });
}

export async function recordBoardingAttendance(scopes: Scope[], input: {
  student_id: string;
  date: string;
  status: 'present' | 'absent' | 'late' | 'excused';
  note?: string;
}) {
  assertBoardingScope(scopes);
  const [student] = await db.select({ id: students.id }).from(students).where(eq(students.id, input.student_id)).limit(1);
  if (!student) throw notFound('Learner not found');
  const [row] = await db.insert(boardingAttendance).values({
    studentId: input.student_id,
    date: input.date,
    status: input.status,
    note: input.note,
  }).onConflictDoUpdate({
    target: [boardingAttendance.studentId, boardingAttendance.date],
    set: { status: input.status, note: input.note },
  }).returning();
  return row!;
}

import { and, asc, count, eq, ilike } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import {
  drivers,
  routeStops,
  schools,
  staff,
  students,
  transportAssignments,
  transportRoutes,
  vehicles,
} from '../../db/schema';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertTransportScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('SYSTEM')) {
    throw forbidden('Transport changes require school or system scope');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listVehicles(scopes: Scope[], q: { page: number; page_size: number; q?: string }) {
  assertTransportScope(scopes);
  const school = await getDefaultSchool();
  const where = q.q
    ? and(eq(vehicles.schoolId, school.id), ilike(vehicles.registrationNo, `%${q.q}%`))
    : eq(vehicles.schoolId, school.id);
  const [data, total] = await Promise.all([
    db.select().from(vehicles).where(where).orderBy(asc(vehicles.registrationNo)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(vehicles).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createVehicle(scopes: Scope[], input: {
  registration_no: string;
  make?: string;
  model?: string;
  capacity?: number;
  status?: 'active' | 'maintenance' | 'inactive';
}) {
  assertTransportScope(scopes);
  const school = await getDefaultSchool();
  try {
    const [row] = await db.insert(vehicles).values({
      schoolId: school.id,
      registrationNo: input.registration_no,
      make: input.make,
      model: input.model,
      capacity: input.capacity ?? 0,
      status: input.status ?? 'active',
    }).returning();
    return row!;
  } catch (error) {
    if (typeof error === 'object' && error !== null && 'code' in error && error.code === '23505') {
      throw new AppError(409, 'CONFLICT', 'Vehicle registration number already exists');
    }
    throw error;
  }
}

export async function updateVehicle(id: string, scopes: Scope[], input: {
  registration_no?: string;
  make?: string | null;
  model?: string | null;
  capacity?: number;
  status?: 'active' | 'maintenance' | 'inactive';
}) {
  assertTransportScope(scopes);
  const [row] = await db.update(vehicles).set({
    registrationNo: input.registration_no,
    make: input.make,
    model: input.model,
    capacity: input.capacity,
    status: input.status,
  }).where(eq(vehicles.id, id)).returning();
  if (!row) throw notFound('Vehicle not found');
  return row;
}

export async function listDrivers(scopes: Scope[], q: { page: number; page_size: number; q?: string }) {
  assertTransportScope(scopes);
  const school = await getDefaultSchool();
  const where = q.q
    ? and(eq(drivers.schoolId, school.id), ilike(drivers.fullName, `%${q.q}%`))
    : eq(drivers.schoolId, school.id);
  const [data, total] = await Promise.all([
    db.select().from(drivers).where(where).orderBy(asc(drivers.fullName)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(drivers).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createDriver(scopes: Scope[], input: {
  staff_id?: string;
  full_name: string;
  phone?: string;
  license_no?: string;
  status?: 'active' | 'inactive';
}) {
  assertTransportScope(scopes);
  const school = await getDefaultSchool();
  if (input.staff_id) {
    const [member] = await db.select({ id: staff.id }).from(staff).where(eq(staff.id, input.staff_id)).limit(1);
    if (!member) throw notFound('Staff member not found');
  }
  const [row] = await db.insert(drivers).values({
    schoolId: school.id,
    staffId: input.staff_id,
    fullName: input.full_name,
    phone: input.phone,
    licenseNo: input.license_no,
    status: input.status ?? 'active',
  }).returning();
  return row!;
}

export async function listRoutes(scopes: Scope[], q: { page: number; page_size: number; q?: string }) {
  assertTransportScope(scopes);
  const school = await getDefaultSchool();
  const where = q.q
    ? and(eq(transportRoutes.schoolId, school.id), ilike(transportRoutes.name, `%${q.q}%`))
    : eq(transportRoutes.schoolId, school.id);
  const [data, total] = await Promise.all([
    db.select().from(transportRoutes).where(where).orderBy(asc(transportRoutes.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(transportRoutes).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createRoute(scopes: Scope[], input: {
  name: string;
  vehicle_id?: string;
  driver_id?: string;
  is_active?: boolean;
}) {
  assertTransportScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(transportRoutes).values({
    schoolId: school.id,
    name: input.name,
    vehicleId: input.vehicle_id,
    driverId: input.driver_id,
    isActive: input.is_active ?? true,
  }).returning();
  return row!;
}

export async function createStop(routeId: string, scopes: Scope[], input: {
  name: string;
  sequence?: number;
  fare_cents?: number;
}) {
  assertTransportScope(scopes);
  const [route] = await db.select({ id: transportRoutes.id }).from(transportRoutes).where(eq(transportRoutes.id, routeId)).limit(1);
  if (!route) throw notFound('Transport route not found');
  const [row] = await db.insert(routeStops).values({
    routeId,
    name: input.name,
    sequence: input.sequence ?? 0,
    fareCents: input.fare_cents ?? 0,
  }).returning();
  return row!;
}

export async function createAssignment(scopes: Scope[], input: {
  student_id?: string;
  staff_id?: string;
  route_id: string;
  stop_id?: string;
  vehicle_id?: string;
  term_id?: string;
}) {
  assertTransportScope(scopes);
  const [route] = await db.select().from(transportRoutes).where(eq(transportRoutes.id, input.route_id)).limit(1);
  if (!route) throw notFound('Transport route not found');
  if (input.student_id) {
    const [student] = await db.select({ id: students.id }).from(students).where(eq(students.id, input.student_id)).limit(1);
    if (!student) throw notFound('Learner not found');
  }
  if (input.staff_id) {
    const [member] = await db.select({ id: staff.id }).from(staff).where(eq(staff.id, input.staff_id)).limit(1);
    if (!member) throw notFound('Staff member not found');
  }
  const [row] = await db.insert(transportAssignments).values({
    studentId: input.student_id,
    staffId: input.staff_id,
    routeId: input.route_id,
    stopId: input.stop_id,
    vehicleId: input.vehicle_id,
    termId: input.term_id,
  }).returning();
  return row!;
}

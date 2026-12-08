import { and, asc, eq, gte, lte, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { calendarEvents, schools } from '../../db/schema';
import { AppError, forbidden } from '../../utils/errors';

function assertCalendarScope(scopes: Scope[]) {
  if (!scopes.some((scope) => ['SCHOOL', 'SYSTEM', 'ACADEMIC'].includes(scope))) {
    throw forbidden('Calendar access for this scope is not available');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listCalendarEvents(scopes: Scope[], query: {
  audience?: 'all' | 'staff' | 'parents' | 'students';
  from?: string;
  to?: string;
}) {
  assertCalendarScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(calendarEvents.schoolId, school.id)];
  if (query.audience) filters.push(eq(calendarEvents.audience, query.audience));
  if (query.from) filters.push(gte(calendarEvents.startsAt, new Date(query.from)));
  if (query.to) filters.push(lte(calendarEvents.startsAt, new Date(query.to)));
  return db.select().from(calendarEvents).where(and(...filters)).orderBy(asc(calendarEvents.startsAt));
}

export async function createCalendarEvent(scopes: Scope[], input: {
  title: string;
  description?: string;
  starts_at: string;
  ends_at?: string;
  audience?: 'all' | 'staff' | 'parents' | 'students';
}) {
  assertCalendarScope(scopes);
  const startsAt = new Date(input.starts_at);
  const endsAt = input.ends_at ? new Date(input.ends_at) : null;
  if (endsAt && endsAt < startsAt) {
    throw new AppError(422, 'BUSINESS_RULE', 'Calendar event end must be after its start');
  }
  const school = await getDefaultSchool();
  const [row] = await db.insert(calendarEvents).values({
    schoolId: school.id,
    title: input.title,
    description: input.description,
    startsAt,
    endsAt,
    audience: input.audience ?? 'all',
  }).returning();
  return row!;
}

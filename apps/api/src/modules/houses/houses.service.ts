import { asc, eq } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { houses, schools } from '../../db/schema';
import { AppError, forbidden } from '../../utils/errors';

function assertHouseScope(scopes: Scope[]) {
  if (!scopes.some((scope) => ['SCHOOL', 'SYSTEM', 'ACADEMIC'].includes(scope))) {
    throw forbidden('House access for this scope is not available');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listHouses(scopes: Scope[]) {
  assertHouseScope(scopes);
  const school = await getDefaultSchool();
  return db.select().from(houses).where(eq(houses.schoolId, school.id)).orderBy(asc(houses.name));
}

export async function createHouse(scopes: Scope[], input: { name: string; colour?: string }) {
  assertHouseScope(scopes);
  const school = await getDefaultSchool();
  try {
    const [row] = await db.insert(houses).values({
      schoolId: school.id,
      name: input.name,
      colour: input.colour,
    }).returning();
    return row!;
  } catch (error) {
    const cause = typeof error === 'object' && error !== null && 'cause' in error ? error.cause : error;
    if (typeof cause === 'object' && cause !== null && 'code' in cause && cause.code === '23505') {
      throw new AppError(409, 'CONFLICT', 'A house with this name already exists');
    }
    throw error;
  }
}

import { asc, eq } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { learningAreas, learningOutcomes, schools, strands, subStrands } from '../../db/schema';
import { forbidden, notFound } from '../../utils/errors';

function assertCurriculumScope(scopes: Scope[]) {
  if (!scopes.some((scope) => ['SCHOOL', 'SYSTEM', 'ACADEMIC'].includes(scope))) {
    throw forbidden('Curriculum access for this scope is not available');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listLearningAreas(scopes: Scope[]) {
  assertCurriculumScope(scopes);
  const school = await getDefaultSchool();
  return db.select().from(learningAreas).where(eq(learningAreas.schoolId, school.id))
    .orderBy(asc(learningAreas.name));
}

export async function listSubStrands(scopes: Scope[], strandId: string) {
  assertCurriculumScope(scopes);
  const [parent] = await db.select({ id: strands.id }).from(strands).where(eq(strands.id, strandId)).limit(1);
  if (!parent) throw notFound('Strand not found');
  return db.select().from(subStrands).where(eq(subStrands.strandId, strandId))
    .orderBy(asc(subStrands.sequence), asc(subStrands.name));
}

export async function listOutcomes(scopes: Scope[], subStrandId: string) {
  assertCurriculumScope(scopes);
  const [parent] = await db.select({ id: subStrands.id }).from(subStrands).where(eq(subStrands.id, subStrandId)).limit(1);
  if (!parent) throw notFound('Sub-strand not found');
  return db.select().from(learningOutcomes).where(eq(learningOutcomes.subStrandId, subStrandId))
    .orderBy(asc(learningOutcomes.code));
}

export async function createOutcome(scopes: Scope[], input: { sub_strand_id: string; code: string; description: string }) {
  assertCurriculumScope(scopes);
  const [parent] = await db.select({ id: subStrands.id }).from(subStrands)
    .where(eq(subStrands.id, input.sub_strand_id)).limit(1);
  if (!parent) throw notFound('Sub-strand not found');
  const [row] = await db.insert(learningOutcomes).values({
    subStrandId: input.sub_strand_id,
    code: input.code,
    description: input.description,
  }).returning();
  return row!;
}

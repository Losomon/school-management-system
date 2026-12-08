import { and, asc, count, eq, ilike, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import {
  assessmentReviews,
  assessmentResults,
  assessmentTargets,
  competencies,
  learningAreas,
  rubricCriteria,
  rubricResults,
  rubrics,
  schools,
  strands,
  students,
  subStrands,
} from '../../db/schema';
import type { Principal } from '../../types';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertCurriculumScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC')) {
    throw forbidden('CBC curriculum changes require school or academic scope');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listStrands(scopes: Scope[], learningAreaId?: string) {
  assertCurriculumScope(scopes);
  const [area] = learningAreaId
    ? await db.select({ id: learningAreas.id }).from(learningAreas).where(eq(learningAreas.id, learningAreaId)).limit(1)
    : [null];
  const data = learningAreaId
    ? await db.select().from(strands).where(eq(strands.learningAreaId, area?.id ?? learningAreaId)).orderBy(asc(strands.sequence), asc(strands.name))
    : await db.select().from(strands).orderBy(asc(strands.sequence), asc(strands.name));
  return data;
}

export async function createStrand(scopes: Scope[], input: {
  learning_area_id: string;
  grade_level_id?: string;
  name: string;
  sequence?: number;
}) {
  assertCurriculumScope(scopes);
  const [area] = await db.select({ id: learningAreas.id }).from(learningAreas).where(eq(learningAreas.id, input.learning_area_id)).limit(1);
  if (!area) throw notFound('Learning area not found');
  const [row] = await db.insert(strands).values({
    learningAreaId: input.learning_area_id,
    gradeLevelId: input.grade_level_id,
    name: input.name,
    sequence: input.sequence ?? 0,
  }).returning();
  return row!;
}

export async function updateStrand(id: string, scopes: Scope[], input: {
  learning_area_id?: string;
  grade_level_id?: string | null;
  name?: string;
  sequence?: number;
}) {
  assertCurriculumScope(scopes);
  const [row] = await db.update(strands).set({
    learningAreaId: input.learning_area_id,
    gradeLevelId: input.grade_level_id,
    name: input.name,
    sequence: input.sequence,
  }).where(eq(strands.id, id)).returning();
  if (!row) throw notFound('Strand not found');
  return row;
}

export async function listCompetencies(scopes: Scope[], q: { page: number; page_size: number; q?: string }) {
  assertCurriculumScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(competencies.schoolId, school.id)];
  if (q.q) filters.push(ilike(competencies.name, `%${q.q}%`));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(competencies).where(where).orderBy(asc(competencies.sequence), asc(competencies.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(competencies).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createCompetency(scopes: Scope[], input: { name: string; description?: string; sequence?: number }) {
  assertCurriculumScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(competencies).values({
    schoolId: school.id,
    name: input.name,
    description: input.description,
    sequence: input.sequence ?? 0,
  }).returning();
  return row!;
}

export async function updateCompetency(id: string, scopes: Scope[], input: { name?: string; description?: string | null; sequence?: number }) {
  assertCurriculumScope(scopes);
  const [row] = await db.update(competencies).set({
    name: input.name,
    description: input.description,
    sequence: input.sequence,
  }).where(eq(competencies.id, id)).returning();
  if (!row) throw notFound('Competency not found');
  return row;
}

export async function listRubrics(scopes: Scope[], q: { page: number; page_size: number; q?: string }) {
  assertCurriculumScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(rubrics.schoolId, school.id)];
  if (q.q) filters.push(ilike(rubrics.name, `%${q.q}%`));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(rubrics).where(where).orderBy(asc(rubrics.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(rubrics).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createRubric(scopes: Scope[], input: {
  name: string;
  learning_area_id?: string;
  scale_id?: string;
  derivation_rule?: 'avg_round' | 'lowest' | 'highest';
  criteria?: { name: string; sequence?: number }[];
}) {
  assertCurriculumScope(scopes);
  const school = await getDefaultSchool();
  return db.transaction(async (tx) => {
    const [row] = await tx.insert(rubrics).values({
      schoolId: school.id,
      learningAreaId: input.learning_area_id,
      name: input.name,
      scaleId: input.scale_id,
      derivationRule: input.derivation_rule ?? 'avg_round',
    }).returning();
    if (!row) throw new AppError(500, 'INTERNAL_ERROR', 'Could not create rubric');
    if (input.criteria?.length) {
      await tx.insert(rubricCriteria).values(input.criteria.map((c) => ({
        rubricId: row.id,
        name: c.name,
        sequence: c.sequence ?? 0,
      })));
    }
    return row;
  });
}

export async function updateRubric(id: string, scopes: Scope[], input: {
  name?: string;
  learning_area_id?: string | null;
  scale_id?: string | null;
  derivation_rule?: 'avg_round' | 'lowest' | 'highest';
}) {
  assertCurriculumScope(scopes);
  const [row] = await db.update(rubrics).set({
    name: input.name,
    learningAreaId: input.learning_area_id,
    scaleId: input.scale_id,
    derivationRule: input.derivation_rule,
  }).where(eq(rubrics.id, id)).returning();
  if (!row) throw notFound('Rubric not found');
  return row;
}

export async function setRubricCriteria(id: string, scopes: Scope[], criteria: { name: string; sequence?: number }[]) {
  assertCurriculumScope(scopes);
  const [rubric] = await db.select({ id: rubrics.id }).from(rubrics).where(eq(rubrics.id, id)).limit(1);
  if (!rubric) throw notFound('Rubric not found');
  return db.transaction(async (tx) => {
    await tx.delete(rubricCriteria).where(eq(rubricCriteria.rubricId, id));
    if (!criteria.length) return [];
    return tx.insert(rubricCriteria).values(criteria.map((c) => ({
      rubricId: id,
      name: c.name,
      sequence: c.sequence ?? 0,
    }))).returning();
  });
}

export async function createAssessmentTarget(scopes: Scope[], principal: Principal, input: {
  term_id: string;
  class_id: string;
  learning_area_id: string;
  strand_id?: string;
  sub_strand_id?: string;
  name: string;
  mode?: 'marks' | 'level' | 'rubric';
  max_marks?: number | null;
  teacher_id?: string;
}) {
  assertCurriculumScope(scopes);
  const [area] = await db.select({ id: learningAreas.id }).from(learningAreas).where(eq(learningAreas.id, input.learning_area_id)).limit(1);
  if (!area) throw notFound('Learning area not found');
  const [row] = await db.insert(assessmentTargets).values({
    termId: input.term_id,
    classId: input.class_id,
    learningAreaId: input.learning_area_id,
    strandId: input.strand_id,
    subStrandId: input.sub_strand_id,
    name: input.name,
    mode: input.mode ?? 'level',
    maxMarks: input.max_marks,
    teacherId: input.teacher_id,
  }).returning();
  return row!;
}

export async function submitAssessmentResults(targetId: string, scopes: Scope[], principal: Principal, results: {
  learner_id: string;
  score?: number | null;
  level?: string | null;
  status?: 'entered' | 'absent' | 'exempt';
  remark?: string | null;
  rubric?: { criterion_id: string; level: string }[];
}[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC') && !scopes.includes('ASSIGNED_SUBJECTS') && !scopes.includes('ASSIGNED_CLASSES')) {
    throw forbidden('Assessment results require school, academic, or assigned scope');
  }
  const [target] = await db.select().from(assessmentTargets).where(eq(assessmentTargets.id, targetId)).limit(1);
  if (!target) throw notFound('Assessment target not found');
  if (target.status === 'locked') throw new AppError(422, 'BUSINESS_RULE', 'Locked assessment targets reject writes');
  if (target.status === 'submitted' || target.status === 'approved') throw new AppError(422, 'BUSINESS_RULE', 'Assessment target is not accepting entries');
  return db.transaction(async (tx) => {
    const saved = [];
    for (const input of results) {
      if (input.status === 'entered' || !input.status) {
        if (target.mode === 'marks' && input.score === undefined) {
          throw new AppError(422, 'BUSINESS_RULE', 'Marks mode requires a score');
        }
        if (target.mode === 'level' && !input.level) {
          throw new AppError(422, 'BUSINESS_RULE', 'Level mode requires a level');
        }
        if (target.mode === 'marks' && target.maxMarks && input.score! > target.maxMarks) {
          throw new AppError(422, 'BUSINESS_RULE', 'Score exceeds maximum marks');
        }
      }
      const [student] = await tx.select({ id: students.id }).from(students).where(eq(students.id, input.learner_id)).limit(1);
      if (!student) throw notFound('Learner not found');
      const [row] = await tx.insert(assessmentResults).values({
        targetId,
        learnerId: input.learner_id,
        score: input.score,
        level: input.level,
        status: input.status ?? 'entered',
        remark: input.remark,
        enteredBy: principal.userId,
      }).onConflictDoUpdate({
        target: [assessmentResults.targetId, assessmentResults.learnerId],
        set: {
          score: input.score,
          level: input.level,
          status: input.status ?? 'entered',
          remark: input.remark,
          enteredBy: principal.userId,
        },
      }).returning();
      if (!row) throw new AppError(500, 'INTERNAL', 'Failed to save assessment result');
      if (input.rubric?.length) {
        await tx.delete(rubricResults).where(eq(rubricResults.resultId, row.id));
        await tx.insert(rubricResults).values(input.rubric.map((r) => ({
          resultId: row.id,
          criterionId: r.criterion_id,
          level: r.level,
        })));
      }
      saved.push(row);
    }
    return saved;
  });
}

export async function getAssessmentResults(targetId: string, scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC') && !scopes.includes('ASSIGNED_SUBJECTS') && !scopes.includes('ASSIGNED_CLASSES')) {
    throw forbidden('Assessment results require school, academic, or assigned scope');
  }
  const [target] = await db.select().from(assessmentTargets).where(eq(assessmentTargets.id, targetId)).limit(1);
  if (!target) throw notFound('Assessment target not found');
  const results = await db.select().from(assessmentResults).where(eq(assessmentResults.targetId, targetId));
  return { target, results };
}

export async function reviewAssessmentTarget(targetId: string, principal: Principal, scopes: Scope[], input: {
  decision: 'approved' | 'returned';
  comment?: string;
}) {
  assertCurriculumScope(scopes);
  const [target] = await db.select().from(assessmentTargets).where(eq(assessmentTargets.id, targetId)).limit(1);
  if (!target) throw notFound('Assessment target not found');
  if (input.decision === 'returned' && !input.comment) {
    throw new AppError(422, 'BUSINESS_RULE', 'A comment is required when returning a target');
  }
  return db.transaction(async (tx) => {
    const [review] = await tx.insert(assessmentReviews).values({
      targetId,
      reviewerId: principal.userId,
      decision: input.decision,
      comment: input.comment,
    }).returning();
    const status = input.decision === 'approved' ? 'approved' : 'returned';
    await tx.update(assessmentTargets).set({ status }).where(eq(assessmentTargets.id, targetId));
    return review;
  });
}

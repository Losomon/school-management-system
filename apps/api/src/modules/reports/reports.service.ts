import { and, asc, count, eq, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import {
  assessmentResults,
  assessmentTargets,
  enrolments,
  reportForms,
  reportTemplates,
  students,
} from '../../db/schema';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertReportScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('ACADEMIC') && !scopes.includes('CLASS')) {
    throw forbidden('Report access for this scope is not available');
  }
}

export async function listReportForms(scopes: Scope[], q: {
  page: number;
  page_size: number;
  term_id?: string;
  class_id?: string;
  status?: 'draft' | 'approved' | 'published';
}) {
  assertReportScope(scopes);
  const filters: SQL[] = [];
  if (q.term_id) filters.push(eq(reportForms.termId, q.term_id));
  if (q.class_id) filters.push(eq(reportForms.classId, q.class_id));
  if (q.status) filters.push(eq(reportForms.status, q.status));
  const where = filters.length ? and(...filters) : undefined;
  const [data, total] = await Promise.all([
    db.select().from(reportForms).where(where).orderBy(asc(reportForms.generatedAt))
      .limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(reportForms).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function generateReportForms(scopes: Scope[], input: {
  term_id: string;
  class_id: string;
  template_id?: string;
}) {
  assertReportScope(scopes);
  if (input.template_id) {
    const [template] = await db.select({ id: reportTemplates.id }).from(reportTemplates).where(eq(reportTemplates.id, input.template_id)).limit(1);
    if (!template) throw notFound('Report template not found');
  }
  const learners = await db
    .select({ learnerId: enrolments.studentId })
    .from(enrolments)
    .where(and(eq(enrolments.classId, input.class_id), eq(enrolments.status, 'active')));
  if (!learners.length) return [];
  return db.transaction(async (tx) => {
    const generated = [];
    for (const learner of learners) {
      const [row] = await tx.insert(reportForms).values({
        learnerId: learner.learnerId,
        termId: input.term_id,
        classId: input.class_id,
        templateId: input.template_id,
      }).onConflictDoUpdate({
        target: [reportForms.learnerId, reportForms.termId, reportForms.classId],
        set: {
          templateId: input.template_id,
          generatedAt: new Date(),
        },
      }).returning();
      generated.push(row);
    }
    return generated;
  });
}

export async function updateReportRemarks(id: string, scopes: Scope[], input: {
  class_teacher_remark?: string | null;
  principal_remark?: string | null;
}) {
  assertReportScope(scopes);
  const [row] = await db.update(reportForms).set({
    classTeacherRemark: input.class_teacher_remark,
    principalRemark: input.principal_remark,
  }).where(eq(reportForms.id, id)).returning();
  if (!row) throw notFound('Report form not found');
  return row;
}

export async function approveReport(id: string, scopes: Scope[]) {
  assertReportScope(scopes);
  const [row] = await db.update(reportForms).set({ status: 'approved' }).where(eq(reportForms.id, id)).returning();
  if (!row) throw notFound('Report form not found');
  return row;
}

export async function publishReports(scopes: Scope[], input: { term_id: string; class_id: string }) {
  assertReportScope(scopes);
  const rows = await db.update(reportForms).set({ status: 'published', publishedAt: new Date() })
    .where(and(
      eq(reportForms.termId, input.term_id),
      eq(reportForms.classId, input.class_id),
      eq(reportForms.status, 'approved'),
    ))
    .returning();
  return rows;
}

export async function getPrintReport(id: string, scopes: Scope[]) {
  assertReportScope(scopes);
  const [form] = await db.select().from(reportForms).where(eq(reportForms.id, id)).limit(1);
  if (!form) throw notFound('Report form not found');
  const [learner] = await db.select().from(students).where(eq(students.id, form.learnerId)).limit(1);
  if (!learner) throw notFound('Learner not found');
  const targetResults = await db
    .select({
      learningAreaId: assessmentTargets.learningAreaId,
      strandId: assessmentTargets.strandId,
      score: assessmentResults.score,
      level: assessmentResults.level,
      status: assessmentResults.status,
      remark: assessmentResults.remark,
    })
    .from(assessmentResults)
    .innerJoin(assessmentTargets, eq(assessmentTargets.id, assessmentResults.targetId))
    .where(and(eq(assessmentResults.learnerId, learner.id), eq(assessmentTargets.termId, form.termId)));
  return {
    report: form,
    learner: {
      id: learner.id,
      admission_no: learner.admissionNo,
      name: [learner.firstName, learner.middleName, learner.lastName].filter(Boolean).join(' '),
    },
    performance: targetResults,
  };
}

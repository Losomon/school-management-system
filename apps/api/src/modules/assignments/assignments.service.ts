import { and, asc, count, eq, ilike, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { assignmentSubmissions, assignments } from '../../db/schema';
import type { Principal } from '../../types';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertAssignmentScope(scopes: Scope[]) {
  if (!scopes.some((scope) => ['SCHOOL', 'SYSTEM', 'ACADEMIC'].includes(scope))) {
    throw forbidden('Assignment access for this scope is not available');
  }
}

export async function listAssignments(scopes: Scope[], query: { page: number; page_size: number; q?: string }) {
  assertAssignmentScope(scopes);
  const filters: SQL[] = [];
  if (query.q) filters.push(ilike(assignments.title, `%${query.q.replace(/[\\%_]/g, '\\$&')}%`));
  const where = filters.length ? and(...filters) : undefined;
  const [data, total] = await Promise.all([
    db.select().from(assignments).where(where).orderBy(asc(assignments.dueAt))
      .limit(query.page_size).offset((query.page - 1) * query.page_size),
    db.select({ count: count() }).from(assignments).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createAssignment(principal: Principal, scopes: Scope[], input: {
  class_id: string;
  subject_id?: string;
  title: string;
  description?: string;
  due_at?: string;
  max_marks?: number;
}) {
  assertAssignmentScope(scopes);
  const [row] = await db.insert(assignments).values({
    classId: input.class_id,
    subjectId: input.subject_id,
    title: input.title,
    description: input.description,
    dueAt: input.due_at ? new Date(input.due_at) : null,
    maxMarks: input.max_marks,
    createdBy: principal.userId,
  }).returning();
  return row!;
}

export async function submitAssignment(assignmentId: string, input: {
  file_url?: string;
  score?: number | null;
  feedback?: string | null;
}, studentId: string) {
  const [assignment] = await db.select({ id: assignments.id, maxMarks: assignments.maxMarks })
    .from(assignments).where(eq(assignments.id, assignmentId)).limit(1);
  if (!assignment) throw notFound('Assignment not found');
  if (input.score != null && assignment.maxMarks != null && input.score > assignment.maxMarks) {
    throw new AppError(422, 'BUSINESS_RULE', 'Submission score cannot exceed the assignment maximum marks');
  }
  const [row] = await db.insert(assignmentSubmissions).values({
    assignmentId,
    studentId,
    fileUrl: input.file_url,
    score: input.score,
    feedback: input.feedback,
  }).onConflictDoUpdate({
    target: [assignmentSubmissions.assignmentId, assignmentSubmissions.studentId],
    set: {
      fileUrl: input.file_url,
      score: input.score,
      feedback: input.feedback,
      submittedAt: new Date(),
    },
  }).returning();
  return row!;
}

import { and, count, eq, isNull, sql } from 'drizzle-orm';
import { db } from '../../db/client';
import {
  attendanceRecords,
  attendanceSessions,
  feeAccounts,
  guardians,
  reportForms,
  studentGuardians,
  students,
  assessmentResults,
  assessmentTargets,
  notifications,
} from '../../db/schema';
import type { Principal } from '../../types';
import { forbidden, notFound } from '../../utils/errors';

async function getLinkedChildren(principal: Principal) {
  return db
    .select({
      id: students.id,
      admissionNo: students.admissionNo,
      firstName: students.firstName,
      middleName: students.middleName,
      lastName: students.lastName,
      status: students.status,
      residence: students.residence,
    })
    .from(studentGuardians)
    .innerJoin(guardians, eq(guardians.id, studentGuardians.guardianId))
    .innerJoin(students, eq(students.id, studentGuardians.studentId))
    .where(eq(guardians.userId, principal.userId));
}

export async function listChildren(principal: Principal) {
  if (!principal.roles.includes('PARENT') && !principal.roles.includes('SUPER_ADMIN')) {
    throw forbidden('Parent portal access is required');
  }
  return getLinkedChildren(principal);
}

export async function getParentDashboard(principal: Principal, studentId?: string) {
  const children = await getLinkedChildren(principal);
  if (!children.length && !principal.roles.includes('SUPER_ADMIN')) {
    throw forbidden('No linked learners are available');
  }
  const learner = studentId ? children.find((child) => child.id === studentId) : children[0];
  if (!learner) throw notFound('Learner is not linked to this parent account');

  const [account] = await db.select().from(feeAccounts).where(eq(feeAccounts.studentId, learner.id)).limit(1);
  const feeBalance = Math.max(0, account?.balanceCents ?? 0);

  const report = await db.select().from(reportForms)
    .where(and(
      eq(reportForms.learnerId, learner.id),
      eq(reportForms.status, 'published'),
    ))
    .orderBy(sql`published_at desc`)
    .limit(1);

  const attendanceRows = await db
    .select({ status: attendanceRecords.status })
    .from(attendanceRecords)
    .innerJoin(attendanceSessions, eq(attendanceSessions.id, attendanceRecords.sessionId))
    .where(eq(attendanceRecords.studentId, learner.id));
  const present = attendanceRows.filter((row) => row.status === 'present').length;
  const attendanceRate = attendanceRows.length ? Math.round((present / attendanceRows.length) * 100) : null;

  return {
    selected_child: learner,
    children,
    fee_balance_cents: Math.max(0, feeBalance),
    attendance: {
      sessions: attendanceRows.length,
      present,
      rate_percent: attendanceRate,
    },
    latest_published_report: report[0] ?? null,
  };
}

export async function getParentResults(principal: Principal, studentId: string, termId?: string) {
  if (!principal.roles.includes('PARENT') && !principal.roles.includes('SUPER_ADMIN')) {
    throw forbidden('Parent portal access is required');
  }
  const children = await getLinkedChildren(principal);
  if (!principal.roles.includes('SUPER_ADMIN') && !children.some((child) => child.id === studentId)) {
    throw forbidden('This learner is not linked to your parent account');
  }

  const publishedFilters = [
    eq(reportForms.learnerId, studentId),
    eq(reportForms.status, 'published'),
  ];
  if (termId) publishedFilters.push(eq(reportForms.termId, termId));
  const [published] = await db.select().from(reportForms).where(and(...publishedFilters)).limit(1);
  if (!published) return { learner_id: studentId, term_id: termId ?? null, published: false, results: [] };

  const filters = [
    eq(assessmentResults.learnerId, studentId),
    eq(assessmentTargets.termId, published.termId),
  ];
  if (termId) filters.push(eq(assessmentTargets.termId, termId));
  const results = await db
    .select({
      targetId: assessmentResults.targetId,
      learningAreaId: assessmentTargets.learningAreaId,
      strandId: assessmentTargets.strandId,
      subStrandId: assessmentTargets.subStrandId,
      score: assessmentResults.score,
      level: assessmentResults.level,
      status: assessmentResults.status,
      remark: assessmentResults.remark,
    })
    .from(assessmentResults)
    .innerJoin(assessmentTargets, eq(assessmentTargets.id, assessmentResults.targetId))
    .where(and(...filters));
  return {
    learner_id: studentId,
    term_id: published.termId,
    published: true,
    report_form_id: published.id,
    results,
  };
}

export async function listParentNotifications(principal: Principal, q: { page: number; page_size: number; unread_only?: boolean }) {
  const filters = [eq(notifications.userId, principal.userId)];
  if (q.unread_only) filters.push(isNull(notifications.readAt));
  const where = and(...filters);
  const [data, total, unread] = await Promise.all([
    db.select().from(notifications).where(where).orderBy(sql`${notifications.createdAt} desc`)
      .limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(notifications).where(where),
    db.select({ count: count() }).from(notifications)
      .where(and(eq(notifications.userId, principal.userId), isNull(notifications.readAt))),
  ]);
  return { data, unread_count: unread[0]?.count ?? 0, total: total[0]?.count ?? 0 };
}

export async function markParentNotificationRead(principal: Principal, notificationId: string) {
  const [row] = await db.update(notifications).set({ readAt: new Date() })
    .where(and(eq(notifications.id, notificationId), eq(notifications.userId, principal.userId)))
    .returning();
  if (!row) throw notFound('Notification not found');
  return row;
}

export async function markAllParentNotificationsRead(principal: Principal) {
  const rows = await db.update(notifications).set({ readAt: new Date() })
    .where(and(eq(notifications.userId, principal.userId), isNull(notifications.readAt)))
    .returning({ id: notifications.id });
  return { updated: rows.length };
}

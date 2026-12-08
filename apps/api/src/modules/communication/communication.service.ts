import { and, asc, count, eq, ilike, or, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import {
  announcements,
  messages,
  messageThreads,
  schools,
} from '../../db/schema';
import type { Principal } from '../../types';
import { AppError, forbidden, notFound } from '../../utils/errors';

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listAnnouncements(principal: Principal, scopes: Scope[], q: {
  page: number;
  page_size: number;
  q?: string;
  status?: 'draft' | 'published' | 'archived';
  audience?: 'all' | 'staff' | 'parents' | 'students';
}) {
  if (!scopes.length) throw forbidden('Announcement access is not available');
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(announcements.schoolId, school.id)];
  const isPublisher = scopes.includes('SCHOOL') && principal.roles.some((role) =>
    ['SUPER_ADMIN', 'PRINCIPAL', 'SCHOOL_ADMIN', 'ACADEMIC_ADMIN'].includes(role),
  );
  if (!isPublisher) {
    filters.push(eq(announcements.status, 'published'));
  }
  if (q.status) filters.push(eq(announcements.status, q.status));
  if (q.audience) filters.push(eq(announcements.audience, q.audience));
  if (principal.roles.includes('PARENT')) {
    filters.push(
      or(eq(announcements.audience, 'all'), eq(announcements.audience, 'parents'))!,
    );
  }
  if (q.q) filters.push(ilike(announcements.title, `%${q.q}%`));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(announcements).where(where).orderBy(asc(announcements.createdAt)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(announcements).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createAnnouncement(principal: Principal, scopes: Scope[], input: {
  title: string;
  body: string;
  audience?: 'all' | 'staff' | 'parents' | 'students';
  status?: 'draft' | 'published';
}) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('SYSTEM')) {
    throw forbidden('Announcement creation requires school or system scope');
  }
  const school = await getDefaultSchool();
  const [row] = await db.insert(announcements).values({
    schoolId: school.id,
    title: input.title,
    body: input.body,
    audience: input.audience ?? 'all',
    status: input.status ?? 'draft',
    publishedAt: input.status === 'published' ? new Date() : null,
    createdBy: principal.userId,
  }).returning();
  return row!;
}

export async function updateAnnouncement(id: string, scopes: Scope[], input: {
  title?: string;
  body?: string;
  audience?: 'all' | 'staff' | 'parents' | 'students';
  status?: 'draft' | 'published' | 'archived';
}) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('SYSTEM')) {
    throw forbidden('Announcement changes require school or system scope');
  }
  const [current] = await db.select().from(announcements).where(eq(announcements.id, id)).limit(1);
  if (!current) throw notFound('Announcement not found');
  const publishedAt = input.status === 'published'
    ? (current.publishedAt ?? new Date())
    : input.status ? null : current.publishedAt;
  const [row] = await db.update(announcements).set({
    title: input.title,
    body: input.body,
    audience: input.audience,
    status: input.status,
    publishedAt,
  }).where(eq(announcements.id, id)).returning();
  return row!;
}

export async function listThreads(principal: Principal) {
  const rows = await db.select().from(messageThreads)
    .where(eq(messageThreads.createdBy, principal.userId))
    .orderBy(asc(messageThreads.createdAt));
  return rows;
}

export async function createThread(principal: Principal, input: { subject: string; student_id?: string; message: string }) {
  return db.transaction(async (tx) => {
    const [thread] = await tx.insert(messageThreads).values({
      subject: input.subject,
      createdBy: principal.userId,
      studentId: input.student_id,
    }).returning();
    if (!thread) throw new AppError(500, 'INTERNAL_ERROR', 'Failed to create message thread');
    await tx.insert(messages).values({
      threadId: thread.id,
      senderId: principal.userId,
      body: input.message,
    });
    return thread;
  });
}

export async function getThread(principal: Principal, threadId: string) {
  const [thread] = await db.select().from(messageThreads)
    .where(and(eq(messageThreads.id, threadId), eq(messageThreads.createdBy, principal.userId))).limit(1);
  if (!thread) throw notFound('Message thread not found');
  const threadMessages = await db.select().from(messages).where(eq(messages.threadId, threadId)).orderBy(asc(messages.createdAt));
  return { ...thread, messages: threadMessages };
}

export async function replyThread(principal: Principal, threadId: string, body: string) {
  const [thread] = await db.select({ id: messageThreads.id }).from(messageThreads)
    .where(and(eq(messageThreads.id, threadId), eq(messageThreads.createdBy, principal.userId))).limit(1);
  if (!thread) throw notFound('Message thread not found');
  const [row] = await db.insert(messages).values({
    threadId,
    senderId: principal.userId,
    body,
  }).returning();
  return row!;
}

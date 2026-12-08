import { Router } from 'express';
import { and, count, desc, eq, gte, lte } from 'drizzle-orm';
import { auditQuery, type AuditEntry } from '@hsms/shared';
import { db } from '../../db/client';
import { auditLogs, users } from '../../db/schema';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';

export const auditLogsRouter = Router();

type Q = {
  page: number;
  page_size: number;
  user_id?: string;
  action?: string;
  resource?: string;
  from?: Date;
  to?: Date;
};

auditLogsRouter.get(
  '/',
  requirePermission('audit_logs.view'),
  validate(auditQuery, 'query'),
  async (req, res, next) => {
    try {
      const q = req.query as unknown as Q;
      const where = and(
        q.user_id ? eq(auditLogs.userId, q.user_id) : undefined,
        q.action ? eq(auditLogs.action, q.action) : undefined,
        q.resource ? eq(auditLogs.resource, q.resource) : undefined,
        q.from ? gte(auditLogs.createdAt, q.from) : undefined,
        q.to ? lte(auditLogs.createdAt, q.to) : undefined,
      );
      const [{ total } = { total: 0 }] = await db
        .select({ total: count() })
        .from(auditLogs)
        .where(where);
      const rows = await db
        .select({
          id: auditLogs.id,
          userId: auditLogs.userId,
          userName: users.fullName,
          action: auditLogs.action,
          resource: auditLogs.resource,
          resourceId: auditLogs.resourceId,
          oldValues: auditLogs.oldValues,
          newValues: auditLogs.newValues,
          ip: auditLogs.ip,
          createdAt: auditLogs.createdAt,
        })
        .from(auditLogs)
        .leftJoin(users, eq(users.id, auditLogs.userId))
        .where(where)
        .orderBy(desc(auditLogs.createdAt))
        .limit(q.page_size)
        .offset((q.page - 1) * q.page_size);

      const data: AuditEntry[] = rows.map((r) => ({
        id: r.id,
        user_id: r.userId,
        user_name: r.userName,
        action: r.action,
        resource: r.resource,
        resource_id: r.resourceId,
        old_values: r.oldValues,
        new_values: r.newValues,
        ip: r.ip,
        created_at: r.createdAt.toISOString(),
      }));
      res.json({
        data,
        meta: {
          request_id: req.requestId,
          page: q.page,
          page_size: q.page_size,
          total: Number(total),
          total_pages: Math.ceil(Number(total) / q.page_size),
        },
      });
    } catch (e) {
      next(e);
    }
  },
);

import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { and, count, desc, eq } from 'drizzle-orm';
import { z } from 'zod';
import { idParam, listQuery } from '@hsms/shared';
import { env } from '../../config/env';
import { db } from '../../db/client';
import { publicEnquiries } from '../../db/schema';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import { notFound } from '../../utils/errors';
import { logger } from '../../utils/logger';
import { sendMail } from '../../utils/mailer';
import { enquirySchema, type EnquiryInput } from './enquiries.schema';

const publicLimiter = rateLimit({
  windowMs: 60_000,
  limit: env.NODE_ENV === 'test' ? 1000 : 5,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) =>
    res
      .status(429)
      .json({
        error: {
          code: 'RATE_LIMITED',
          message: 'Too many messages. Please wait a minute and try again.',
        },
      }),
});

/** PUBLIC (no login): POST /public/enquiries. Read-only list for staff lives on the router below. */
export const publicEnquiriesRouter = Router();

publicEnquiriesRouter.post('/', publicLimiter, validate(enquirySchema), async (req, res, next) => {
  try {
    const v = req.body as EnquiryInput;
    // Bots fill the hidden field. Acknowledge without storing anything.
    if (v.website)
      return void res
        .status(202)
        .json({ data: { reference: 'ENQ-IGNORED' }, meta: { request_id: req.requestId } });

    const [row] = await db
      .insert(publicEnquiries)
      .values({
        kind: v.kind,
        parentName: v.parent_name,
        phone: v.phone ?? null,
        email: v.email ?? null,
        learnerName: v.learner_name ?? null,
        intendedClass: v.intended_class ?? null,
        message: v.message ?? null,
        consentAt: new Date(),
        ip: req.ip,
        userAgent: req.headers['user-agent']?.slice(0, 300),
      })
      .returning({ id: publicEnquiries.id });
    const reference = `ENQ-${row!.id.slice(0, 8).toUpperCase()}`;

    // Notify the school. A failure here must not lose the enquiry: it is already stored.
    if (env.ENQUIRY_NOTIFY_EMAIL) {
      sendMail({
        to: env.ENQUIRY_NOTIFY_EMAIL,
        subject: `New ${v.kind} enquiry ${reference}`,
        text: `${v.parent_name} (${v.phone ?? v.email}) sent a ${v.kind} enquiry. Open the staff portal to read and reply.`,
      }).catch((err) => logger.error({ err }, 'enquiry notification failed'));
    }
    res.status(201).json({ data: { reference }, meta: { request_id: req.requestId } });
  } catch (e) {
    next(e);
  }
});

/** STAFF: read and triage enquiries (permission contact_messages.view / update). */
export const enquiriesRouter = Router();
const statusBody = z.object({ status: z.enum(['new', 'read', 'replied', 'spam']) });
const staffQuery = listQuery.extend({
  kind: z.enum(['contact', 'admission']).optional(),
  status: z.enum(['new', 'read', 'replied', 'spam']).optional(),
});

enquiriesRouter.get(
  '/',
  requirePermission('contact_messages.view'),
  validate(staffQuery, 'query'),
  async (req, res, next) => {
    try {
      const q = req.query as unknown as z.infer<typeof staffQuery>;
      const where = and(
        q.kind ? eq(publicEnquiries.kind, q.kind) : undefined,
        q.status ? eq(publicEnquiries.status, q.status) : undefined,
      );
      const [{ total } = { total: 0 }] = await db
        .select({ total: count() })
        .from(publicEnquiries)
        .where(where);
      const rows = await db
        .select()
        .from(publicEnquiries)
        .where(where)
        .orderBy(desc(publicEnquiries.createdAt))
        .limit(q.page_size)
        .offset((q.page - 1) * q.page_size);
      res.json({
        data: rows.map((r) => ({
          id: r.id,
          reference: `ENQ-${r.id.slice(0, 8).toUpperCase()}`,
          kind: r.kind,
          parent_name: r.parentName,
          phone: r.phone,
          email: r.email,
          learner_name: r.learnerName,
          intended_class: r.intendedClass,
          message: r.message,
          status: r.status,
          created_at: r.createdAt.toISOString(),
        })),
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

enquiriesRouter.patch(
  '/:id',
  requirePermission('contact_messages.update'),
  validate(idParam, 'params'),
  validate(statusBody),
  async (req, res, next) => {
    try {
      const { status } = req.body as z.infer<typeof statusBody>;
      const [row] = await db
        .update(publicEnquiries)
        .set({ status })
        .where(eq(publicEnquiries.id, req.params.id!))
        .returning({ id: publicEnquiries.id });
      if (!row) throw notFound('Enquiry not found');
      await audit(req, {
        action: 'enquiry.set_status',
        resource: 'enquiry',
        resourceId: row.id,
        newValues: { status },
      });
      res.json({ data: { id: row.id, status }, meta: { request_id: req.requestId } });
    } catch (e) {
      next(e);
    }
  },
);

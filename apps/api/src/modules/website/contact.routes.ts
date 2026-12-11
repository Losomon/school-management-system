import { Router } from 'express';
import { sql } from 'drizzle-orm';
import { contactMessageSchema, type ContactMessageInput } from '@hsms/shared';
import { validate } from '../../middleware/validate';
import { db } from '../../db/client';
import { contactMessages } from '../../db/schema';

export const websiteRouter = Router();

// Simple in-memory rate limit: 5 submissions per rolling 10 minutes per IP.
const rateLimit = new Map<string, { count: number; first: number }>();
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimit.get(ip);
  if (!entry || now - entry.first > 10 * 60 * 1000) {
    rateLimit.set(ip, { count: 1, first: now });
    return true;
  }
  if (entry.count >= 5) return false;
  entry.count += 1;
  return true;
}

websiteRouter.post(
  '/contact',
  validate(contactMessageSchema, 'body'),
  async (req, res, next) => {
    try {
      const ip = req.ip ?? req.socket.remoteAddress ?? 'unknown';
      if (!checkRateLimit(ip)) {
        return res.status(429).json({
          error: { code: 'RATE_LIMITED', message: 'Too many enquiries. Please try again shortly.' },
        });
      }

      const input = req.body as ContactMessageInput;
      const referenceNo = `GVA-${Date.now().toString(36).toUpperCase()}-${Math.floor(Math.random() * 10000)
        .toString()
        .padStart(4, '0')}`;

      const [row] = await db
        .insert(contactMessages)
        .values({
          name: input.name,
          email: input.email,
          phone: input.phone,
          subject: input.subject,
          message: input.message,
          consent: input.consent,
        })
        .returning({ id: contactMessages.id, reference: sql`${referenceNo}` });

      // Note: email delivery is handled by the school's mailer adapter (console mailer in development).
      // This endpoint persists the enquiry and returns a reference; it never echoes the full message back.

      res.status(201).json({
        data: {
          referenceNo: row?.reference ?? referenceNo,
          status: 'received',
        },
        meta: { request_id: req.requestId },
      });
    } catch (error) {
      next(error);
    }
  },
);

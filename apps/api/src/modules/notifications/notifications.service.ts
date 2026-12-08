import { desc, eq } from 'drizzle-orm';
import { db } from '../../db/client';
import { notificationDeliveries } from '../../db/schema';
import { env } from '../../config/env';
import { sendMail } from '../../utils/mailer';
import { AppError } from '../../utils/errors';

export async function sendNotification(input: {
  channel: 'email' | 'sms';
  recipient: string;
  subject?: string;
  body: string;
}) {
  const [delivery] = await db.insert(notificationDeliveries).values({
    channel: input.channel,
    recipient: input.recipient,
    subject: input.subject,
    body: input.body,
    status: 'queued',
  }).returning();
  if (!delivery) throw new AppError(500, 'INTERNAL_ERROR', 'Could not queue notification');

  try {
    if (input.channel === 'email') {
      await sendMail({
        to: input.recipient,
        subject: input.subject ?? 'School notification',
        text: input.body,
      });
    } else {
      if (!env.SMS_WEBHOOK_URL) {
        return db.update(notificationDeliveries).set({
          status: 'queued',
          errorMessage: 'SMS provider is not configured',
        }).where(eq(notificationDeliveries.id, delivery.id)).returning().then((rows) => rows[0]!);
      }
      const response = await fetch(env.SMS_WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(env.SMS_WEBHOOK_TOKEN ? { Authorization: `Bearer ${env.SMS_WEBHOOK_TOKEN}` } : {}),
        },
        body: JSON.stringify({
          to: input.recipient,
          message: input.body,
        }),
      });
      if (!response.ok) throw new Error(`SMS provider returned ${response.status}`);
      const provider = await response.json().catch(() => ({}));
      await db.update(notificationDeliveries).set({
        status: 'sent',
        providerReference: typeof provider === 'object' && provider && 'id' in provider ? String(provider.id) : undefined,
      }).where(eq(notificationDeliveries.id, delivery.id));
    }
    const [sent] = await db.update(notificationDeliveries).set({
      status: 'sent',
      errorMessage: null,
    }).where(eq(notificationDeliveries.id, delivery.id)).returning();
    return sent!;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Delivery failed';
    await db.update(notificationDeliveries).set({
      status: 'failed',
      errorMessage: message,
    }).where(eq(notificationDeliveries.id, delivery.id));
    throw new AppError(502, 'INTERNAL_ERROR', 'Notification delivery failed');
  }
}

export async function listDeliveries(q: { page: number; page_size: number }) {
  const [data, total] = await Promise.all([
    db.select().from(notificationDeliveries).orderBy(desc(notificationDeliveries.createdAt))
      .limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select().from(notificationDeliveries),
  ]);
  return { data, total: total.length };
}

import { and, asc, eq } from 'drizzle-orm';
import { db } from '../../db/client';
import {
  feeAccounts,
  invoices,
  paymentAllocations,
  payments,
  students,
  unallocatedPayments,
} from '../../db/schema';
import { AppError, notFound } from '../../utils/errors';

interface MpesaNormalized {
  reference: string;
  amountCents: number;
  billRef?: string;
  phone?: string;
}

export function normalizeMpesaPayload(payload: Record<string, unknown>): MpesaNormalized | null {
  if (typeof payload.TransID === 'string') {
    const amount = Number(payload.TransAmount);
    if (!payload.TransID || !Number.isFinite(amount) || amount <= 0) return null;
    return {
      reference: payload.TransID,
      amountCents: Math.round(amount * 100),
      billRef: typeof payload.BillRefNumber === 'string' ? payload.BillRefNumber : undefined,
      phone: typeof payload.MSISDN === 'string' ? payload.MSISDN : undefined,
    };
  }
  const body = payload.Body as Record<string, unknown> | undefined;
  const callback = body?.stkCallback as Record<string, unknown> | undefined;
  if (!callback || callback.ResultCode !== 0) return null;
  const metadata = callback.CallbackMetadata as { Item?: { Name: string; Value: unknown }[] } | undefined;
  const items = new Map((metadata?.Item ?? []).map((item) => [item.Name, item.Value]));
  const reference = items.get('MpesaReceiptNumber');
  const amount = Number(items.get('Amount'));
  if (typeof reference !== 'string' || !Number.isFinite(amount) || amount <= 0) return null;
  return {
    reference,
    amountCents: Math.round(amount * 100),
    billRef: typeof items.get('AccountReference') === 'string' ? String(items.get('AccountReference')) : undefined,
    phone: items.get('PhoneNumber') ? String(items.get('PhoneNumber')) : undefined,
  };
}

export async function receiveMpesaCallback(payload: Record<string, unknown>) {
  const normalized = normalizeMpesaPayload(payload);
  if (!normalized) {
    return { ResultCode: 1, ResultDesc: 'Invalid or failed M-Pesa callback' };
  }
  const [existing] = await db.select().from(payments).where(and(eq(payments.method, 'mpesa'), eq(payments.reference, normalized.reference))).limit(1);
  if (existing) return { ResultCode: 0, ResultDesc: 'Accepted', duplicate: true };
  const [existingUnallocated] = await db.select().from(unallocatedPayments).where(eq(unallocatedPayments.reference, normalized.reference)).limit(1);
  if (existingUnallocated) return { ResultCode: 0, ResultDesc: 'Accepted', duplicate: true };

  let studentId: string | undefined;
  if (normalized.billRef) {
    const [student] = await db.select({ id: students.id }).from(students)
      .where(eq(students.admissionNo, normalized.billRef)).limit(1);
    studentId = student?.id;
  }
  if (!studentId) {
    await db.insert(unallocatedPayments).values({
      source: 'mpesa',
      rawPayload: payload,
      reference: normalized.reference,
      amountCents: normalized.amountCents,
    });
    return { ResultCode: 0, ResultDesc: 'Accepted for reconciliation' };
  }
  const [account] = await db.select().from(feeAccounts).where(eq(feeAccounts.studentId, studentId)).limit(1);
  if (!account) {
    await db.insert(unallocatedPayments).values({
      source: 'mpesa',
      rawPayload: payload,
      reference: normalized.reference,
      amountCents: normalized.amountCents,
    });
    return { ResultCode: 0, ResultDesc: 'Accepted for reconciliation' };
  }
  await reconcileMpesaPayment(account.id, normalized);
  return { ResultCode: 0, ResultDesc: 'Accepted' };
}

async function reconcileMpesaPayment(accountId: string, normalized: MpesaNormalized) {
  await db.transaction(async (tx) => {
    const [payment] = await tx.insert(payments).values({
      receiptNo: `RCPT-${normalized.reference}`,
      feeAccountId: accountId,
      amountCents: normalized.amountCents,
      method: 'mpesa',
      reference: normalized.reference,
      receivedOn: new Date().toISOString().slice(0, 10),
      status: 'posted',
    }).returning();
    if (!payment) throw new AppError(500, 'INTERNAL_ERROR', 'Failed to create mpesa payment');
    let remaining = normalized.amountCents;
    const openInvoices = await tx.select().from(invoices)
      .where(and(eq(invoices.feeAccountId, accountId), eq(invoices.status, 'open')))
      .orderBy(asc(invoices.issuedOn));
    for (const invoice of openInvoices) {
      if (remaining <= 0) break;
      const amount = Math.min(remaining, invoice.totalCents);
      await tx.insert(paymentAllocations).values({
        paymentId: payment.id,
        invoiceId: invoice.id,
        amountCents: amount,
      });
      await tx.update(invoices).set({ status: amount >= invoice.totalCents ? 'paid' : 'part_paid' })
        .where(eq(invoices.id, invoice.id));
      remaining -= amount;
    }
    const [account] = await tx.select().from(feeAccounts).where(eq(feeAccounts.id, accountId)).limit(1);
    if (!account) throw new AppError(500, 'INTERNAL_ERROR', 'Fee account not found');
    await tx.update(feeAccounts).set({
      balanceCents: account.balanceCents - (normalized.amountCents - remaining),
      creditCents: account.creditCents + remaining,
    }).where(eq(feeAccounts.id, accountId));
  });
}

export async function listUnallocated(q: { page: number; page_size: number }) {
  const [data, total] = await Promise.all([
    db.select().from(unallocatedPayments).where(eq(unallocatedPayments.status, 'pending'))
      .limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select().from(unallocatedPayments).where(eq(unallocatedPayments.status, 'pending')),
  ]);
  return { data, total: total.length };
}

export async function allocateUnallocated(id: string, studentId: string) {
  const [item] = await db.select().from(unallocatedPayments).where(eq(unallocatedPayments.id, id)).limit(1);
  if (!item) throw notFound('Unallocated payment not found');
  if (item.status !== 'pending') throw new AppError(409, 'CONFLICT', 'Unallocated payment is no longer pending');
  const [account] = await db.select().from(feeAccounts).where(eq(feeAccounts.studentId, studentId)).limit(1);
  if (!account) throw notFound('Learner fee account not found');
  await reconcileMpesaPayment(account.id, {
    reference: item.reference,
    amountCents: item.amountCents,
  });
  await db.update(unallocatedPayments).set({ status: 'allocated' }).where(eq(unallocatedPayments.id, id));
  return { id: item.id, status: 'allocated', student_id: studentId };
}

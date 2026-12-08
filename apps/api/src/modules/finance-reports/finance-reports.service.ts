import { and, eq, gte, lte, or, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import {
  expenses,
  feeAccounts,
  invoices,
  payments,
  students,
} from '../../db/schema';
import { forbidden } from '../../utils/errors';

function assertReportScope(scopes: Scope[]) {
  if (!scopes.includes('FINANCE') && !scopes.includes('SCHOOL') && !scopes.includes('SYSTEM')) {
    throw forbidden('Financial reports require finance, school, or system scope');
  }
}

export async function summary(scopes: Scope[], q: { from?: string; to?: string; term_id?: string }) {
  assertReportScope(scopes);
  const paymentFilters: SQL[] = [eq(payments.status, 'posted')];
  const expenseFilters: SQL[] = [eq(expenses.status, 'approved')];
  const invoiceFilters: SQL[] = [];
  if (q.from) {
    paymentFilters.push(gte(payments.receivedOn, q.from));
    expenseFilters.push(gte(expenses.expenseDate, q.from));
  }
  if (q.to) {
    paymentFilters.push(lte(payments.receivedOn, q.to));
    expenseFilters.push(lte(expenses.expenseDate, q.to));
  }
  if (q.term_id) invoiceFilters.push(eq(invoices.termId, q.term_id));
  const [postedPayments, postedExpenses, openInvoices] = await Promise.all([
    db.select().from(payments).where(and(...paymentFilters)),
    db.select().from(expenses).where(and(...expenseFilters)),
    db.select().from(invoices).where(invoiceFilters.length ? and(...invoiceFilters) : undefined),
  ]);
  const collectionsCents = postedPayments.reduce((sum, p) => sum + p.amountCents, 0);
  const expensesCents = postedExpenses.reduce((sum, e) => sum + e.amountCents, 0);
  const invoicedCents = openInvoices
    .filter((i) => i.status !== 'void')
    .reduce((sum, i) => sum + i.totalCents, 0);
  const outstandingCents = openInvoices
    .filter((i) => i.status === 'open' || i.status === 'part_paid')
    .reduce((sum, i) => sum + i.totalCents, 0);
  return {
    collections_cents: collectionsCents,
    expenses_cents: expensesCents,
    net_cents: collectionsCents - expensesCents,
    invoiced_cents: invoicedCents,
    outstanding_cents: outstandingCents,
  };
}

export async function collections(scopes: Scope[], q: { from?: string; to?: string }) {
  assertReportScope(scopes);
  const filters: SQL[] = [eq(payments.status, 'posted')];
  if (q.from) filters.push(gte(payments.receivedOn, q.from));
  if (q.to) filters.push(lte(payments.receivedOn, q.to));
  const rows = await db.select().from(payments).where(and(...filters));
  const byMethod = new Map<string, number>();
  for (const payment of rows) {
    byMethod.set(payment.method, (byMethod.get(payment.method) ?? 0) + payment.amountCents);
  }
  return Array.from(byMethod.entries()).map(([method, amount_cents]) => ({ method, amount_cents }));
}

export async function defaulters(scopes: Scope[], q: { term_id?: string }) {
  assertReportScope(scopes);
  const filters: SQL[] = [or(eq(invoices.status, 'open'), eq(invoices.status, 'part_paid'))!];
  if (q.term_id) filters.push(eq(invoices.termId, q.term_id));
  const rows = await db
    .select({
      studentId: feeAccounts.studentId,
      accountId: feeAccounts.id,
      invoiceId: invoices.id,
      invoiceNo: invoices.invoiceNo,
      dueOn: invoices.dueOn,
      totalCents: invoices.totalCents,
      admissionNo: students.admissionNo,
      firstName: students.firstName,
      lastName: students.lastName,
    })
    .from(invoices)
    .innerJoin(feeAccounts, eq(feeAccounts.id, invoices.feeAccountId))
    .innerJoin(students, eq(students.id, feeAccounts.studentId))
    .where(and(...filters));
  return rows;
}

import { and, asc, count, eq, gte, ilike, lte, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { expenseCategories, expenses, schools } from '../../db/schema';
import type { Principal } from '../../types';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertExpenseScope(scopes: Scope[]) {
  if (!scopes.includes('FINANCE') && !scopes.includes('SCHOOL') && !scopes.includes('SYSTEM')) {
    throw forbidden('Expense changes require finance, school, or system scope');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listExpenseCategories(scopes: Scope[], q: { page: number; page_size: number; q?: string }) {
  assertExpenseScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(expenseCategories.schoolId, school.id)];
  if (q.q) filters.push(ilike(expenseCategories.name, `%${q.q}%`));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(expenseCategories).where(where).orderBy(asc(expenseCategories.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(expenseCategories).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createExpenseCategory(scopes: Scope[], input: { name: string; code?: string; is_active?: boolean }) {
  assertExpenseScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(expenseCategories).values({
    schoolId: school.id,
    name: input.name,
    code: input.code,
    isActive: input.is_active ?? true,
  }).returning();
  return row!;
}

export async function updateExpenseCategory(id: string, scopes: Scope[], input: { name?: string; code?: string | null; is_active?: boolean }) {
  assertExpenseScope(scopes);
  const [row] = await db.update(expenseCategories).set({
    name: input.name,
    code: input.code,
    isActive: input.is_active,
  }).where(eq(expenseCategories.id, id)).returning();
  if (!row) throw notFound('Expense category not found');
  return row;
}

export async function listExpenses(scopes: Scope[], q: {
  page: number;
  page_size: number;
  q?: string;
  term_id?: string;
  category_id?: string;
  status?: 'draft' | 'pending' | 'approved' | 'rejected' | 'paid';
  from?: string;
  to?: string;
}) {
  assertExpenseScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(expenses.schoolId, school.id)];
  if (q.term_id) filters.push(eq(expenses.termId, q.term_id));
  if (q.category_id) filters.push(eq(expenses.categoryId, q.category_id));
  if (q.status) filters.push(eq(expenses.status, q.status));
  if (q.from) filters.push(gte(expenses.expenseDate, q.from));
  if (q.to) filters.push(lte(expenses.expenseDate, q.to));
  if (q.q) filters.push(ilike(expenses.description, `%${q.q}%`));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(expenses).where(where).orderBy(asc(expenses.expenseDate)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(expenses).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createExpense(principal: Principal, scopes: Scope[], input: {
  category_id: string;
  term_id?: string;
  vendor?: string;
  description: string;
  amount_cents: number;
  expense_date: string;
  attachment_url?: string;
  status?: 'draft' | 'pending';
}) {
  assertExpenseScope(scopes);
  const school = await getDefaultSchool();
  const [category] = await db.select({ id: expenseCategories.id }).from(expenseCategories)
    .where(eq(expenseCategories.id, input.category_id)).limit(1);
  if (!category) throw notFound('Expense category not found');
  const [row] = await db.insert(expenses).values({
    schoolId: school.id,
    categoryId: input.category_id,
    termId: input.term_id,
    vendor: input.vendor,
    description: input.description,
    amountCents: input.amount_cents,
    expenseDate: input.expense_date,
    attachmentUrl: input.attachment_url,
    requestedBy: principal.userId,
    status: input.status ?? 'pending',
  }).returning();
  return row!;
}

export async function updateExpense(id: string, scopes: Scope[], input: {
  category_id?: string;
  term_id?: string | null;
  vendor?: string | null;
  description?: string;
  amount_cents?: number;
  expense_date?: string;
  attachment_url?: string | null;
}) {
  assertExpenseScope(scopes);
  const [current] = await db.select().from(expenses).where(eq(expenses.id, id)).limit(1);
  if (!current) throw notFound('Expense not found');
  if (current.status === 'approved' || current.status === 'paid') {
    throw new AppError(422, 'BUSINESS_RULE', 'Approved or paid expenses cannot be edited');
  }
  const [row] = await db.update(expenses).set({
    categoryId: input.category_id,
    termId: input.term_id,
    vendor: input.vendor,
    description: input.description,
    amountCents: input.amount_cents,
    expenseDate: input.expense_date,
    attachmentUrl: input.attachment_url,
  }).where(eq(expenses.id, id)).returning();
  return row!;
}

export async function approveExpense(id: string, principal: Principal, scopes: Scope[]) {
  assertExpenseScope(scopes);
  const [row] = await db.update(expenses).set({
    status: 'approved',
    approvedBy: principal.userId,
    rejectedReason: null,
  }).where(eq(expenses.id, id)).returning();
  if (!row) throw notFound('Expense not found');
  return row;
}

export async function rejectExpense(id: string, principal: Principal, scopes: Scope[], reason?: string) {
  assertExpenseScope(scopes);
  const [row] = await db.update(expenses).set({
    status: 'rejected',
    approvedBy: principal.userId,
    rejectedReason: reason,
  }).where(eq(expenses.id, id)).returning();
  if (!row) throw notFound('Expense not found');
  return row;
}

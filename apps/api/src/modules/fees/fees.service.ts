import { and, asc, count, eq, ilike, sql, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import {
  academicYears,
  feeCategories,
  feeStructureItems,
  feeStructures,
  feeAccounts,
  invoices,
  invoiceItems,
  students,
  guardians,
  studentGuardians,
  enrolments,
  classes,
  paymentAllocations,
  payments,
  gradeLevels,
  schools,
  terms,
} from '../../db/schema';
import { AppError, forbidden, notFound } from '../../utils/errors';
import type { Principal } from '../../types';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];

function assertFeeScope(scopes: Scope[]) {
  if (!scopes.includes('FINANCE') && !scopes.includes('SCHOOL') && !scopes.includes('SYSTEM')) {
    throw forbidden('Fee changes require finance, school, or system scope');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listFeeCategories(scopes: Scope[], q: { page: number; page_size: number; q?: string; is_active?: boolean }) {
  assertFeeScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(feeCategories.schoolId, school.id)];
  if (q.q) filters.push(ilike(feeCategories.name, `%${q.q}%`));
  if (q.is_active !== undefined) filters.push(eq(feeCategories.isActive, q.is_active));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(feeCategories).where(where).orderBy(asc(feeCategories.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(feeCategories).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createFeeCategory(scopes: Scope[], input: { name: string; code?: string; is_active?: boolean }) {
  assertFeeScope(scopes);
  const school = await getDefaultSchool();
  const [row] = await db.insert(feeCategories).values({
    schoolId: school.id,
    name: input.name,
    code: input.code,
    isActive: input.is_active ?? true,
  }).returning();
  return row!;
}

export async function updateFeeCategory(id: string, scopes: Scope[], input: { name?: string; code?: string | null; is_active?: boolean }) {
  assertFeeScope(scopes);
  const [row] = await db.update(feeCategories).set({
    name: input.name,
    code: input.code,
    isActive: input.is_active,
  }).where(eq(feeCategories.id, id)).returning();
  if (!row) throw notFound('Fee category not found');
  return row;
}

export async function listFeeStructures(scopes: Scope[], q: {
  page: number;
  page_size: number;
  q?: string;
  academic_year_id?: string;
  term_id?: string;
  grade_level_id?: string;
  residence?: 'day' | 'boarder' | 'all';
  is_active?: boolean;
}) {
  assertFeeScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(feeStructures.schoolId, school.id)];
  if (q.q) filters.push(ilike(feeStructures.name, `%${q.q}%`));
  if (q.academic_year_id) filters.push(eq(feeStructures.academicYearId, q.academic_year_id));
  if (q.term_id) filters.push(eq(feeStructures.termId, q.term_id));
  if (q.grade_level_id) filters.push(eq(feeStructures.gradeLevelId, q.grade_level_id));
  if (q.residence) filters.push(eq(feeStructures.residence, q.residence));
  if (q.is_active !== undefined) filters.push(eq(feeStructures.isActive, q.is_active));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(feeStructures).where(where).orderBy(asc(feeStructures.name)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(feeStructures).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function getFeeStructure(id: string, scopes: Scope[]) {
  assertFeeScope(scopes);
  const [structure] = await db.select().from(feeStructures).where(eq(feeStructures.id, id)).limit(1);
  if (!structure) throw notFound('Fee structure not found');
  const items = await db.select().from(feeStructureItems).where(eq(feeStructureItems.structureId, id));
  return { ...structure, items };
}

export async function createFeeStructure(scopes: Scope[], input: {
  academic_year_id: string;
  term_id?: string;
  grade_level_id?: string;
  residence?: 'day' | 'boarder' | 'all';
  name: string;
  is_active?: boolean;
  items?: { category_id: string; amount_cents: number }[];
}) {
  assertFeeScope(scopes);
  const school = await getDefaultSchool();
  const [year] = await db.select({ id: academicYears.id }).from(academicYears).where(eq(academicYears.id, input.academic_year_id)).limit(1);
  if (!year) throw notFound('Academic year not found');
  if (input.term_id) {
    const [term] = await db.select({ id: terms.id }).from(terms).where(eq(terms.id, input.term_id)).limit(1);
    if (!term) throw notFound('Term not found');
  }
  if (input.grade_level_id) {
    const [grade] = await db.select({ id: gradeLevels.id }).from(gradeLevels).where(eq(gradeLevels.id, input.grade_level_id)).limit(1);
    if (!grade) throw notFound('Grade level not found');
  }
  return db.transaction(async (tx) => {
    if (input.items?.length) {
      for (const item of input.items) {
        const [category] = await tx.select({ id: feeCategories.id }).from(feeCategories).where(eq(feeCategories.id, item.category_id)).limit(1);
        if (!category) throw notFound('Fee category not found');
      }
    }
    const [structure] = await tx.insert(feeStructures).values({
      schoolId: school.id,
      academicYearId: input.academic_year_id,
      termId: input.term_id,
      gradeLevelId: input.grade_level_id,
      residence: input.residence ?? 'all',
      name: input.name,
      isActive: input.is_active ?? true,
    }).returning();
    if (!structure) throw new Error('Could not create fee structure');
    if (input.items?.length) {
      await tx.insert(feeStructureItems).values(input.items.map((item) => ({
        structureId: structure.id,
        categoryId: item.category_id,
        amountCents: item.amount_cents,
      })));
    }
    return getFeeStructureFromTx(tx, structure.id);
  });
}

async function getFeeStructureFromTx(tx: Tx, id: string) {
  const [structure] = await tx.select().from(feeStructures).where(eq(feeStructures.id, id)).limit(1);
  const items = await tx.select().from(feeStructureItems).where(eq(feeStructureItems.structureId, id));
  return { ...structure, items };
}

export async function updateFeeStructure(id: string, scopes: Scope[], input: {
  academic_year_id?: string;
  term_id?: string | null;
  grade_level_id?: string | null;
  residence?: 'day' | 'boarder' | 'all';
  name?: string;
  is_active?: boolean;
  items?: { category_id: string; amount_cents: number }[];
}) {
  assertFeeScope(scopes);
  if (input.academic_year_id) {
    const [year] = await db.select({ id: academicYears.id }).from(academicYears).where(eq(academicYears.id, input.academic_year_id)).limit(1);
    if (!year) throw notFound('Academic year not found');
  }
  return db.transaction(async (tx) => {
    if (input.items?.length) {
      for (const item of input.items) {
        const [category] = await tx.select({ id: feeCategories.id }).from(feeCategories).where(eq(feeCategories.id, item.category_id)).limit(1);
        if (!category) throw notFound('Fee category not found');
      }
    }
    const [structure] = await tx.update(feeStructures).set({
      academicYearId: input.academic_year_id,
      termId: input.term_id,
      gradeLevelId: input.grade_level_id,
      residence: input.residence,
      name: input.name,
      isActive: input.is_active,
    }).where(eq(feeStructures.id, id)).returning();
    if (!structure) throw notFound('Fee structure not found');
    if (input.items) {
      await tx.delete(feeStructureItems).where(eq(feeStructureItems.structureId, id));
      if (input.items.length) {
        await tx.insert(feeStructureItems).values(input.items.map((item) => ({
          structureId: id,
          categoryId: item.category_id,
          amountCents: item.amount_cents,
        })));
      }
    }
    return getFeeStructureFromTx(tx, id);
  });
}

async function assertStudentFeeAccess(studentId: string, principal: Principal, scopes: Scope[]) {
  if (scopes.includes('FINANCE') || scopes.includes('SCHOOL') || scopes.includes('SYSTEM')) return;
  if (scopes.includes('SELF')) {
    const [row] = await db.select({ id: students.id }).from(students)
      .where(and(eq(students.id, studentId), eq(students.userId, principal.userId))).limit(1);
    if (row) return;
  }
  if (scopes.includes('OWN_CHILDREN')) {
    const [row] = await db.select({ studentId: studentGuardians.studentId })
      .from(studentGuardians).innerJoin(guardians, eq(guardians.id, studentGuardians.guardianId))
      .where(and(eq(studentGuardians.studentId, studentId), eq(guardians.userId, principal.userId))).limit(1);
    if (row) return;
  }
  throw forbidden('Fee account access is not available for this learner');
}

export async function ensureStudentFeeAccount(studentId: string, principal: Principal, scopes: Scope[]) {
  assertFeeScope(scopes);
  const [student] = await db.select({ id: students.id }).from(students).where(eq(students.id, studentId)).limit(1);
  if (!student) throw notFound('Learner not found');
  const [existing] = await db.select().from(feeAccounts).where(eq(feeAccounts.studentId, studentId)).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(feeAccounts).values({ studentId }).returning();
  return created!;
}

export async function getStudentFeeAccount(studentId: string, principal: Principal, scopes: Scope[]) {
  await assertStudentFeeAccess(studentId, principal, scopes);
  let account = await db.select().from(feeAccounts).where(eq(feeAccounts.studentId, studentId)).limit(1);
  if (!account.length) {
    const [created] = await db.insert(feeAccounts).values({ studentId }).returning();
    account = [created!];
  }
  const accountRow = account[0]!;
  const ledgerInvoices = await db.select().from(invoices).where(eq(invoices.feeAccountId, accountRow.id)).orderBy(asc(invoices.issuedOn));
  const totalInvoiced = ledgerInvoices.reduce((sum, invoice) => invoice.status === 'void' ? sum : sum + invoice.totalCents, 0);
  return {
    account: accountRow,
    balance_cents: totalInvoiced,
    credit_cents: accountRow.creditCents,
    invoices: ledgerInvoices,
  };
}

export async function getStudentFeeStatement(studentId: string, principal: Principal, scopes: Scope[], termId?: string) {
  await assertStudentFeeAccess(studentId, principal, scopes);
  const [account] = await db.select().from(feeAccounts).where(eq(feeAccounts.studentId, studentId)).limit(1);
  if (!account) {
    const [created] = await db.insert(feeAccounts).values({ studentId }).returning();
    const row = created!;
    return { account: row, entries: [] };
  }
  const filters: SQL[] = [eq(invoices.feeAccountId, account.id)];
  if (termId) filters.push(eq(invoices.termId, termId));
  const ledgerInvoices = await db.select().from(invoices).where(and(...filters)).orderBy(asc(invoices.issuedOn));
  const entries = await Promise.all(ledgerInvoices.map(async (invoice) => ({
    invoice,
    items: await db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, invoice.id)),
  })));
  return { account, entries };
}

export async function generateInvoices(scopes: Scope[], input: {
  term_id: string;
  grade_level_id?: string;
  dry_run?: boolean;
}) {
  assertFeeScope(scopes);
  const enrolmentFilters: SQL[] = [eq(enrolments.status, 'active')];
  if (input.grade_level_id) enrolmentFilters.push(eq(classes.gradeLevelId, input.grade_level_id));
  const rows = await db.select({
    studentId: enrolments.studentId,
    residence: students.residence,
    gradeLevelId: classes.gradeLevelId,
  }).from(enrolments)
    .innerJoin(students, eq(students.id, enrolments.studentId))
    .innerJoin(classes, eq(classes.id, enrolments.classId))
    .where(and(...enrolmentFilters));

  const structures = await db.select().from(feeStructures)
    .where(and(eq(feeStructures.termId, input.term_id), eq(feeStructures.isActive, true)));
  const preview: { student_id: string; term_id: string; structure_id: string; total_cents: number; items: unknown[] }[] = [];
  for (const learner of rows) {
    const matching = structures.filter((structure) =>
      (!structure.gradeLevelId || structure.gradeLevelId === learner.gradeLevelId) &&
      (structure.residence === 'all' || structure.residence === learner.residence),
    );
    for (const structure of matching) {
      const items = await db.select().from(feeStructureItems).where(eq(feeStructureItems.structureId, structure.id));
      preview.push({
        student_id: learner.studentId,
        term_id: input.term_id,
        structure_id: structure.id,
        total_cents: items.reduce((sum, item) => sum + (item as { amountCents: number }).amountCents, 0),
        items,
      });
    }
  }
  if (input.dry_run) return preview;

  return db.transaction(async (tx) => {
    const generated: { id: string; invoiceNo: string }[] = [];
    for (const entry of preview) {
      let [account] = await tx.select().from(feeAccounts).where(eq(feeAccounts.studentId, entry.student_id)).limit(1);
      if (!account) [account] = await tx.insert(feeAccounts).values({ studentId: entry.student_id }).returning();
      if (!account) throw new AppError(500, 'INTERNAL_ERROR', 'Fee account not found');
      const invoiceNo = `INV-${Date.now()}-${generated.length + 1}`;
      const [invoice] = await tx.insert(invoices).values({
        invoiceNo,
        feeAccountId: account.id,
        termId: input.term_id,
        totalCents: entry.total_cents,
        issuedOn: new Date().toISOString().slice(0, 10),
      }).returning();
      if (!invoice) throw new AppError(500, 'INTERNAL_ERROR', 'Failed to create invoice');
      if (entry.items.length) {
      await tx.insert(invoiceItems).values(entry.items.map((item) => ({
        invoiceId: invoice.id,
        categoryId: (item as { categoryId: string }).categoryId,
        amountCents: (item as { amountCents: number }).amountCents,
      })));
      }
      await tx.update(feeAccounts).set({
        balanceCents: account.balanceCents + entry.total_cents,
      }).where(eq(feeAccounts.id, account.id));
      generated.push(invoice);
    }
    return generated;
  });
}

export async function listInvoices(scopes: Scope[], q: {
  page: number;
  page_size: number;
  term_id?: string;
  student_id?: string;
  status?: 'open' | 'part_paid' | 'paid' | 'void';
}) {
  assertFeeScope(scopes);
  const filters: SQL[] = [];
  if (q.term_id) filters.push(eq(invoices.termId, q.term_id));
  if (q.status) filters.push(eq(invoices.status, q.status));
  if (q.student_id) {
    const [account] = await db.select({ id: feeAccounts.id }).from(feeAccounts).where(eq(feeAccounts.studentId, q.student_id)).limit(1);
    if (!account) return { data: [], total: 0 };
    filters.push(eq(invoices.feeAccountId, account.id));
  }
  const where = filters.length ? and(...filters) : undefined;
  const [data, total] = await Promise.all([
    db.select().from(invoices).where(where).orderBy(asc(invoices.issuedOn)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(invoices).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function getInvoice(id: string, scopes: Scope[]) {
  assertFeeScope(scopes);
  const [invoice] = await db.select().from(invoices).where(eq(invoices.id, id)).limit(1);
  if (!invoice) throw notFound('Invoice not found');
  const items = await db.select().from(invoiceItems).where(eq(invoiceItems.invoiceId, id));
  return { ...invoice, items };
}

export async function voidInvoice(id: string, scopes: Scope[]) {
  assertFeeScope(scopes);
  const [invoice] = await db.update(invoices).set({ status: 'void' }).where(eq(invoices.id, id)).returning();
  if (!invoice) throw notFound('Invoice not found');
  await db.update(feeAccounts).set({ balanceCents: sql`${feeAccounts.balanceCents} - ${invoice.totalCents}` })
    .where(eq(feeAccounts.id, invoice.feeAccountId));
  return invoice;
}

export async function createPayment(principal: Principal, scopes: Scope[], input: {
  student_id: string;
  amount_cents: number;
  method: 'mpesa' | 'bank' | 'cash' | 'card' | 'other';
  reference?: string;
  received_on?: string;
  allocation_invoice_id?: string;
}, idempotencyKey?: string) {
  assertFeeScope(scopes);
  const [account] = await db.select().from(feeAccounts).where(eq(feeAccounts.studentId, input.student_id)).limit(1);
  if (!account) throw notFound('Learner fee account not found');
  if (idempotencyKey) {
    const [existing] = await db.select().from(payments).where(eq(payments.idempotencyKey, idempotencyKey)).limit(1);
    if (existing) {
      const allocations = await db.select().from(paymentAllocations).where(eq(paymentAllocations.paymentId, existing.id));
      return { ...existing, allocations, idempotent: true };
    }
  }
  if (input.reference) {
    const [existing] = await db.select().from(payments)
      .where(and(eq(payments.method, input.method), eq(payments.reference, input.reference))).limit(1);
    if (existing) throw new AppError(409, 'CONFLICT', 'Payment reference already exists for this method');
  }
  return db.transaction(async (tx) => {
    const receiptNo = `RCPT-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
    const [payment] = await tx.insert(payments).values({
      receiptNo,
      feeAccountId: account.id,
      amountCents: input.amount_cents,
      method: input.method,
      reference: input.reference,
      receivedOn: input.received_on ?? new Date().toISOString().slice(0, 10),
      recordedBy: principal.userId,
      idempotencyKey,
    }).returning();
    if (!payment) throw new AppError(500, 'INTERNAL_ERROR', 'Failed to create payment');
    let remaining = input.amount_cents;
    const allocations = [];
    if (input.allocation_invoice_id) {
      const [invoice] = await tx.select().from(invoices).where(eq(invoices.id, input.allocation_invoice_id)).limit(1);
      if (invoice && invoice.status !== 'void') {
        const amount = Math.min(remaining, invoice.totalCents);
        if (amount > 0) {
          const [allocation] = await tx.insert(paymentAllocations).values({
            paymentId: payment.id,
            invoiceId: invoice.id,
            amountCents: amount,
          }).returning();
          allocations.push(allocation);
          remaining -= amount;
          await tx.update(invoices).set({ status: amount >= invoice.totalCents ? 'paid' : 'part_paid' }).where(eq(invoices.id, invoice.id));
        }
      }
    } else {
      const openInvoices = await tx.select().from(invoices)
        .where(and(eq(invoices.feeAccountId, account.id), eq(invoices.status, 'open')))
        .orderBy(asc(invoices.issuedOn));
      for (const invoice of openInvoices) {
        if (remaining <= 0) break;
        const amount = Math.min(remaining, invoice.totalCents);
        const [allocation] = await tx.insert(paymentAllocations).values({
          paymentId: payment.id,
          invoiceId: invoice.id,
          amountCents: amount,
        }).returning();
        allocations.push(allocation);
        remaining -= amount;
        await tx.update(invoices).set({ status: amount >= invoice.totalCents ? 'paid' : 'part_paid' }).where(eq(invoices.id, invoice.id));
      }
    }
    const allocated = input.amount_cents - remaining;
    await tx.update(feeAccounts).set({
      balanceCents: account.balanceCents - allocated,
      creditCents: account.creditCents + remaining,
    }).where(eq(feeAccounts.id, account.id));
    return { ...payment, allocations };
  });
}

export async function listPayments(scopes: Scope[], q: {
  page: number;
  page_size: number;
  student_id?: string;
  status?: 'posted' | 'reversed';
  method?: 'mpesa' | 'bank' | 'cash' | 'card' | 'other';
}) {
  assertFeeScope(scopes);
  const filters: SQL[] = [];
  if (q.status) filters.push(eq(payments.status, q.status));
  if (q.method) filters.push(eq(payments.method, q.method));
  if (q.student_id) {
    const [account] = await db.select({ id: feeAccounts.id }).from(feeAccounts).where(eq(feeAccounts.studentId, q.student_id)).limit(1);
    if (!account) return { data: [], total: 0 };
    filters.push(eq(payments.feeAccountId, account.id));
  }
  const where = filters.length ? and(...filters) : undefined;
  const [data, total] = await Promise.all([
    db.select().from(payments).where(where).orderBy(asc(payments.receivedOn)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(payments).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function getPayment(id: string, scopes: Scope[]) {
  assertFeeScope(scopes);
  const [payment] = await db.select().from(payments).where(eq(payments.id, id)).limit(1);
  if (!payment) throw notFound('Payment not found');
  const allocations = await db.select().from(paymentAllocations).where(eq(paymentAllocations.paymentId, id));
  return { ...payment, allocations };
}

export async function reversePayment(id: string, scopes: Scope[], reason: string) {
  assertFeeScope(scopes);
  const [current] = await db.select().from(payments).where(eq(payments.id, id)).limit(1);
  if (!current) throw notFound('Payment not found');
  if (current.status === 'reversed') throw new AppError(409, 'CONFLICT', 'Payment is already reversed');
  return db.transaction(async (tx) => {
    await tx.update(payments).set({ status: 'reversed', reversalReason: reason }).where(eq(payments.id, id));
    const allocations = await tx.select().from(paymentAllocations).where(eq(paymentAllocations.paymentId, id));
    let allocated = 0;
    for (const allocation of allocations) {
      allocated += allocation.amountCents;
      await tx.update(invoices).set({ status: 'open' }).where(eq(invoices.id, allocation.invoiceId));
    }
    const overpayment = Math.max(0, current.amountCents - allocated);
    await tx.update(feeAccounts).set({
      balanceCents: sql`${feeAccounts.balanceCents} + ${allocated}`,
      creditCents: sql`${feeAccounts.creditCents} - ${overpayment}`,
    }).where(eq(feeAccounts.id, current.feeAccountId));
    return { ...current, status: 'reversed', reversalReason: reason };
  });
}

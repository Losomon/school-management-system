import { and, asc, count, eq, ilike, type SQL } from 'drizzle-orm';
import type { Scope } from '@hsms/shared';
import { db } from '../../db/client';
import { books, libraryFines, libraryLoans, schools, staff, students } from '../../db/schema';
import { AppError, forbidden, notFound } from '../../utils/errors';

function assertLibraryScope(scopes: Scope[]) {
  if (!scopes.includes('SCHOOL') && !scopes.includes('SYSTEM')) {
    throw forbidden('Library changes require school or system scope');
  }
}

async function getDefaultSchool() {
  const [existing] = await db.select({ id: schools.id }).from(schools).limit(1);
  if (existing) return existing;
  const [created] = await db.insert(schools).values({ name: 'Default School' }).returning({ id: schools.id });
  return created!;
}

export async function listBooks(scopes: Scope[], q: { page: number; page_size: number; q?: string; category?: string }) {
  assertLibraryScope(scopes);
  const school = await getDefaultSchool();
  const filters: SQL[] = [eq(books.schoolId, school.id)];
  if (q.q) filters.push(ilike(books.title, `%${q.q}%`));
  if (q.category) filters.push(eq(books.category, q.category));
  const where = and(...filters);
  const [data, total] = await Promise.all([
    db.select().from(books).where(where).orderBy(asc(books.title)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(books).where(where),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function createBook(scopes: Scope[], input: {
  isbn?: string;
  title: string;
  author?: string;
  category?: string;
  publisher?: string;
  publication_year?: number;
  total_copies?: number;
}) {
  assertLibraryScope(scopes);
  const school = await getDefaultSchool();
  const total = input.total_copies ?? 1;
  const [row] = await db.insert(books).values({
    schoolId: school.id,
    isbn: input.isbn,
    title: input.title,
    author: input.author,
    category: input.category,
    publisher: input.publisher,
    publicationYear: input.publication_year,
    totalCopies: total,
    availableCopies: total,
  }).returning();
  return row!;
}

export async function updateBook(id: string, scopes: Scope[], input: {
  isbn?: string | null;
  title?: string;
  author?: string | null;
  category?: string | null;
  publisher?: string | null;
  publication_year?: number | null;
  total_copies?: number;
}) {
  assertLibraryScope(scopes);
  const [current] = await db.select().from(books).where(eq(books.id, id)).limit(1);
  if (!current) throw notFound('Book not found');
  let availableCopies = current.availableCopies;
  if (input.total_copies !== undefined) {
    const activeLoans = current.totalCopies - current.availableCopies;
    availableCopies = Math.max(0, input.total_copies - activeLoans);
  }
  const [row] = await db.update(books).set({
    isbn: input.isbn,
    title: input.title,
    author: input.author,
    category: input.category,
    publisher: input.publisher,
    publicationYear: input.publication_year,
    totalCopies: input.total_copies,
    availableCopies,
  }).where(eq(books.id, id)).returning();
  return row!;
}

export async function loanBook(scopes: Scope[], input: {
  book_id: string;
  student_id?: string;
  staff_id?: string;
  due_at: string;
}) {
  assertLibraryScope(scopes);
  if (!input.student_id && !input.staff_id) throw new AppError(422, 'BUSINESS_RULE', 'A student or staff borrower is required');
  const [book] = await db.select().from(books).where(eq(books.id, input.book_id)).limit(1);
  if (!book) throw notFound('Book not found');
  if (book.availableCopies <= 0) throw new AppError(422, 'BUSINESS_RULE', 'No copies are available');
  if (input.student_id) {
    const [student] = await db.select({ id: students.id }).from(students).where(eq(students.id, input.student_id)).limit(1);
    if (!student) throw notFound('Learner not found');
  }
  if (input.staff_id) {
    const [member] = await db.select({ id: staff.id }).from(staff).where(eq(staff.id, input.staff_id)).limit(1);
    if (!member) throw notFound('Staff member not found');
  }
  return db.transaction(async (tx) => {
    const [loan] = await tx.insert(libraryLoans).values({
      bookId: input.book_id,
      studentId: input.student_id,
      staffId: input.staff_id,
      dueAt: input.due_at,
    }).returning();
    await tx.update(books).set({ availableCopies: book.availableCopies - 1 }).where(eq(books.id, input.book_id));
    return loan!;
  });
}

export async function listLoans(scopes: Scope[], q: { page: number; page_size: number }) {
  assertLibraryScope(scopes);
  const [data, total] = await Promise.all([
    db.select().from(libraryLoans).orderBy(asc(libraryLoans.loanedAt)).limit(q.page_size).offset((q.page - 1) * q.page_size),
    db.select({ count: count() }).from(libraryLoans),
  ]);
  return { data, total: total[0]?.count ?? 0 };
}

export async function returnLoan(id: string, scopes: Scope[], lost = false) {
  assertLibraryScope(scopes);
  const [loan] = await db.select().from(libraryLoans).where(eq(libraryLoans.id, id)).limit(1);
  if (!loan) throw notFound('Loan not found');
  if (loan.status === 'returned') throw new AppError(409, 'CONFLICT', 'Loan is already returned');
  return db.transaction(async (tx) => {
    const [row] = await tx.update(libraryLoans).set({
      returnedAt: new Date(),
      status: lost ? 'lost' : 'returned',
    }).where(eq(libraryLoans.id, id)).returning();
    if (!lost) {
      const [book] = await tx.select().from(books).where(eq(books.id, loan.bookId)).limit(1);
      if (!book) throw new AppError(500, 'INTERNAL_ERROR', 'Book not found');
      await tx.update(books).set({ availableCopies: book.availableCopies + 1 }).where(eq(books.id, loan.bookId));
    }
    return row!;
  });
}

export async function createFine(id: string, scopes: Scope[], input: { amount_cents: number; reason: string }) {
  assertLibraryScope(scopes);
  const [loan] = await db.select({ id: libraryLoans.id }).from(libraryLoans).where(eq(libraryLoans.id, id)).limit(1);
  if (!loan) throw notFound('Loan not found');
  const [row] = await db.insert(libraryFines).values({
    loanId: id,
    amountCents: input.amount_cents,
    reason: input.reason,
  }).returning();
  return row!;
}

import { Router } from 'express';
import {
  bookListQuery,
  createBookSchema,
  idParam,
  libraryFineSchema,
  listQuery,
  loanBookSchema,
  returnLoanSchema,
  updateBookSchema,
  type ListQuery,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './library.service';

export const libraryRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

libraryRouter.get('/books', requirePermission('books.view'), validate(bookListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listBooks(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
libraryRouter.post('/books', requirePermission('books.create'), validate(createBookSchema), async (req, res, next) => {
  try {
    const row = await service.createBook(req.scopes!, req.body);
    await audit(req, { action: 'book.create', resource: 'book', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
libraryRouter.patch('/books/:id', requirePermission('books.update'), validate(idParam, 'params'), validate(updateBookSchema), async (req, res, next) => {
  try {
    const row = await service.updateBook(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'book.update', resource: 'book', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

libraryRouter.get('/loans', requirePermission('loans.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listLoans(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
libraryRouter.post('/loans', requirePermission('loans.create'), validate(loanBookSchema), async (req, res, next) => {
  try {
    const row = await service.loanBook(req.scopes!, req.body);
    await audit(req, { action: 'library.loan.create', resource: 'library_loan', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
libraryRouter.post('/loans/:id/return', requirePermission('loans.update'), validate(idParam, 'params'), validate(returnLoanSchema), async (req, res, next) => {
  try {
    const body = req.body as { lost?: boolean };
    const row = await service.returnLoan(req.params.id!, req.scopes!, body.lost);
    await audit(req, { action: 'library.loan.return', resource: 'library_loan', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
libraryRouter.post('/loans/:id/fines', requirePermission('fines.create'), validate(idParam, 'params'), validate(libraryFineSchema), async (req, res, next) => {
  try {
    const row = await service.createFine(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'library.fine.create', resource: 'library_fine', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

import { Router } from 'express';
import {
  expenseCategorySchema,
  expenseDecisionSchema,
  expenseListQuery,
  idParam,
  listQuery,
  createExpenseSchema,
  updateExpenseCategorySchema,
  updateExpenseSchema,
  type ListQuery,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './expenses.service';

export const expensesRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

expensesRouter.get('/expense-categories', requirePermission('expenses.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listExpenseCategories(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
expensesRouter.post('/expense-categories', requirePermission('expenses.create'), validate(expenseCategorySchema), async (req, res, next) => {
  try {
    const row = await service.createExpenseCategory(req.scopes!, req.body);
    await audit(req, { action: 'expense_category.create', resource: 'expense_category', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
expensesRouter.patch('/expense-categories/:id', requirePermission('expenses.update'), validate(idParam, 'params'), validate(updateExpenseCategorySchema), async (req, res, next) => {
  try {
    const row = await service.updateExpenseCategory(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'expense_category.update', resource: 'expense_category', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

expensesRouter.get('/expenses', requirePermission('expenses.view'), validate(expenseListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listExpenses(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
expensesRouter.post('/expenses', requirePermission('expenses.create'), validate(createExpenseSchema), async (req, res, next) => {
  try {
    const row = await service.createExpense(req.principal!, req.scopes!, req.body);
    await audit(req, { action: 'expense.create', resource: 'expense', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
expensesRouter.patch('/expenses/:id', requirePermission('expenses.update'), validate(idParam, 'params'), validate(updateExpenseSchema), async (req, res, next) => {
  try {
    const row = await service.updateExpense(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'expense.update', resource: 'expense', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
expensesRouter.post('/expenses/:id/approve', requirePermission('expenses.approve'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    const row = await service.approveExpense(req.params.id!, req.principal!, req.scopes!);
    await audit(req, { action: 'expense.approve', resource: 'expense', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
expensesRouter.post('/expenses/:id/reject', requirePermission('expenses.approve'), validate(idParam, 'params'), validate(expenseDecisionSchema), async (req, res, next) => {
  try {
    const body = req.body as { reason?: string };
    const row = await service.rejectExpense(req.params.id!, req.principal!, req.scopes!, body.reason);
    await audit(req, { action: 'expense.reject', resource: 'expense', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

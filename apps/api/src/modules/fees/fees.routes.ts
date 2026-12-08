import { Router } from 'express';
import {
  createFeeCategorySchema,
  createFeeStructureSchema,
  feeCategoryListQuery,
  feeStructureListQuery,
  idParam,
  updateFeeCategorySchema,
  updateFeeStructureSchema,
  generateInvoicesSchema,
  invoiceListQuery,
  voidInvoiceSchema,
  createPaymentSchema,
  reversePaymentSchema,
  paymentListQuery,
  listQuery,
  allocateUnallocatedPaymentSchema,
  type ListQuery,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './fees.service';
import * as mpesa from './mpesa.service';

export const feesRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

feesRouter.get('/students/:id/fee-account', requirePermission('fees.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getStudentFeeAccount(req.params.id!, req.principal!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
feesRouter.post('/students/:id/fee-account', requirePermission('fees.create'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    const account = await service.ensureStudentFeeAccount(req.params.id!, req.principal!, req.scopes!);
    await audit(req, { action: 'fee_account.create', resource: 'fee_account', resourceId: account.id, newValues: account });
    res.status(201).json({ data: account, meta: meta(req) });
  } catch (e) { next(e); }
});
feesRouter.get('/students/:id/statement', requirePermission('fees.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    const termId = typeof req.query.term_id === 'string' ? req.query.term_id : undefined;
    res.json({ data: await service.getStudentFeeStatement(req.params.id!, req.principal!, req.scopes!, termId), meta: meta(req) });
  } catch (e) { next(e); }
});

feesRouter.get('/fee-categories', requirePermission('fees.view'), validate(feeCategoryListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listFeeCategories(req.scopes!, q);
    res.json({
      data: result.data,
      meta: {
        request_id: req.requestId,
        page: q.page,
        page_size: q.page_size,
        total: result.total,
        total_pages: Math.ceil(result.total / q.page_size),
      },
    });
  } catch (e) { next(e); }
});
feesRouter.post('/fee-categories', requirePermission('fees.create'), validate(createFeeCategorySchema), async (req, res, next) => {
  try {
    const row = await service.createFeeCategory(req.scopes!, req.body);
    await audit(req, { action: 'fee_category.create', resource: 'fee_category', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
feesRouter.patch('/fee-categories/:id', requirePermission('fees.update'), validate(idParam, 'params'), validate(updateFeeCategorySchema), async (req, res, next) => {
  try {
    const row = await service.updateFeeCategory(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'fee_category.update', resource: 'fee_category', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

feesRouter.get('/fee-structures', requirePermission('fees.view'), validate(feeStructureListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listFeeStructures(req.scopes!, q);
    res.json({
      data: result.data,
      meta: {
        request_id: req.requestId,
        page: q.page,
        page_size: q.page_size,
        total: result.total,
        total_pages: Math.ceil(result.total / q.page_size),
      },
    });
  } catch (e) { next(e); }
});
feesRouter.get('/fee-structures/:id', requirePermission('fees.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getFeeStructure(req.params.id!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
feesRouter.post('/fee-structures', requirePermission('fees.create'), validate(createFeeStructureSchema), async (req, res, next) => {
  try {
    const row = await service.createFeeStructure(req.scopes!, req.body);
    await audit(req, { action: 'fee_structure.create', resource: 'fee_structure', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
feesRouter.patch('/fee-structures/:id', requirePermission('fees.update'), validate(idParam, 'params'), validate(updateFeeStructureSchema), async (req, res, next) => {
  try {
    const row = await service.updateFeeStructure(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'fee_structure.update', resource: 'fee_structure', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

feesRouter.post('/invoices/generate', requirePermission('fees.create'), validate(generateInvoicesSchema), async (req, res, next) => {
  try {
    const data = await service.generateInvoices(req.scopes!, req.body);
    await audit(req, { action: 'invoices.generate', resource: 'invoice', newValues: data });
    res.status(201).json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});
feesRouter.get('/invoices', requirePermission('fees.view'), validate(invoiceListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listInvoices(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
feesRouter.get('/invoices/:id', requirePermission('fees.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getInvoice(req.params.id!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
feesRouter.post('/invoices/:id/void', requirePermission('fees.create'), validate(idParam, 'params'), validate(voidInvoiceSchema), async (req, res, next) => {
  try {
    const row = await service.voidInvoice(req.params.id!, req.scopes!);
    await audit(req, { action: 'invoice.void', resource: 'invoice', resourceId: row.id, newValues: { ...row, reason: (req.body as { reason: string }).reason } });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

feesRouter.post('/payments', requirePermission('payments.create'), validate(createPaymentSchema), async (req, res, next) => {
  try {
    const header = req.get('Idempotency-Key');
    const idempotencyKey = header?.trim() || undefined;
    const row = await service.createPayment(req.principal!, req.scopes!, req.body, idempotencyKey);
    await audit(req, { action: 'payment.create', resource: 'payment', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
feesRouter.get('/payments', requirePermission('payments.view'), validate(paymentListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listPayments(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
feesRouter.get('/payments/:id', requirePermission('payments.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getPayment(req.params.id!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
feesRouter.get('/payments/:id/receipt', requirePermission('receipts.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getPayment(req.params.id!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
feesRouter.post('/payments/:id/reverse', requirePermission('payments.reverse'), validate(idParam, 'params'), validate(reversePaymentSchema), async (req, res, next) => {
  try {
    const row = await service.reversePayment(req.params.id!, req.scopes!, (req.body as { reason: string }).reason);
    await audit(req, { action: 'payment.reverse', resource: 'payment', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

feesRouter.get('/payments/unallocated', requirePermission('payments.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await mpesa.listUnallocated(q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
feesRouter.post('/payments/unallocated/:id/allocate', requirePermission('payments.create'), validate(idParam, 'params'), validate(allocateUnallocatedPaymentSchema), async (req, res, next) => {
  try {
    const body = req.body as { student_id: string };
    const row = await mpesa.allocateUnallocated(req.params.id!, body.student_id);
    await audit(req, { action: 'mpesa_payment.allocate', resource: 'unallocated_payment', resourceId: req.params.id!, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

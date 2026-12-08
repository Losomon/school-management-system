import { Router } from 'express';
import {
  generateReportFormsSchema,
  idParam,
  publishReportFormsSchema,
  reportFormListQuery,
  updateReportRemarksSchema,
  type ListQuery,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './reports.service';

export const reportsRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

reportsRouter.get('/', requirePermission('report_forms.view'), validate(reportFormListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listReportForms(req.scopes!, q);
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
reportsRouter.post('/generate', requirePermission('report_forms.create'), validate(generateReportFormsSchema), async (req, res, next) => {
  try {
    const data = await service.generateReportForms(req.scopes!, req.body);
    await audit(req, { action: 'report_forms.generate', resource: 'report_forms', newValues: data });
    res.status(201).json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});
reportsRouter.patch('/:id/remarks', requirePermission('report_forms.create'), validate(idParam, 'params'), validate(updateReportRemarksSchema), async (req, res, next) => {
  try {
    const row = await service.updateReportRemarks(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'report_form.remarks.update', resource: 'report_form', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
reportsRouter.post('/:id/approve', requirePermission('report_forms.approve'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    const row = await service.approveReport(req.params.id!, req.scopes!);
    await audit(req, { action: 'report_form.approve', resource: 'report_form', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
reportsRouter.post('/publish', requirePermission('report_forms.publish'), validate(publishReportFormsSchema), async (req, res, next) => {
  try {
    const data = await service.publishReports(req.scopes!, req.body);
    await audit(req, { action: 'report_forms.publish', resource: 'report_forms', newValues: data });
    res.json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});
reportsRouter.get('/:id/print', requirePermission('report_forms.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getPrintReport(req.params.id!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});

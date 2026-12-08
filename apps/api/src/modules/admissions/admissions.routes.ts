import { Router } from 'express';
import { createApplicationSchema, idParam, listQuery, updateApplicationSchema } from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './admissions.service';

export const admissionsRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

admissionsRouter.get('/applications', requirePermission('applications.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const query = listQuery.parse(req.query);
    const result = await service.listApplications(req.scopes!, query);
    res.json({
      data: result.data,
      meta: {
        request_id: req.requestId,
        page: query.page,
        page_size: query.page_size,
        total: result.total,
        total_pages: Math.ceil(result.total / query.page_size),
      },
    });
  } catch (error) { next(error); }
});

admissionsRouter.post('/applications', requirePermission('applications.review'), validate(createApplicationSchema), async (req, res, next) => {
  try {
    const row = await service.createApplication(req.scopes!, req.body);
    await audit(req, { action: 'application.create', resource: 'application', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (error) { next(error); }
});

admissionsRouter.patch('/applications/:id', requirePermission('applications.review'), validate(idParam, 'params'), validate(updateApplicationSchema), async (req, res, next) => {
  try {
    const row = await service.updateApplication(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'application.update', resource: 'application', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (error) { next(error); }
});

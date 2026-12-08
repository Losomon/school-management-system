import { Router } from 'express';
import {
  createDisciplineActionSchema,
  createDisciplineCategorySchema,
  createDisciplineIncidentSchema,
  disciplineIncidentListQuery,
  idParam,
  updateDisciplineIncidentSchema,
  type ListQuery,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './discipline.service';

export const disciplineRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

disciplineRouter.get('/categories', requirePermission('discipline.view'), async (req, res, next) => {
  try {
    res.json({ data: await service.listCategories(req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
disciplineRouter.post('/categories', requirePermission('discipline.create'), validate(createDisciplineCategorySchema), async (req, res, next) => {
  try {
    const row = await service.createCategory(req.scopes!, req.body);
    await audit(req, { action: 'discipline_category.create', resource: 'discipline_category', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

disciplineRouter.get('/incidents', requirePermission('discipline.view'), validate(disciplineIncidentListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listIncidents(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
disciplineRouter.post('/incidents', requirePermission('discipline.create'), validate(createDisciplineIncidentSchema), async (req, res, next) => {
  try {
    const row = await service.createIncident(req.principal!, req.scopes!, req.body);
    await audit(req, { action: 'discipline_incident.create', resource: 'discipline_incident', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
disciplineRouter.patch('/incidents/:id', requirePermission('discipline.update'), validate(idParam, 'params'), validate(updateDisciplineIncidentSchema), async (req, res, next) => {
  try {
    const row = await service.updateIncident(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'discipline_incident.update', resource: 'discipline_incident', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
disciplineRouter.get('/incidents/:id/actions', requirePermission('discipline.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.listActions(req.scopes!, req.params.id!), meta: meta(req) });
  } catch (e) { next(e); }
});
disciplineRouter.post('/incidents/:id/actions', requirePermission('discipline.update'), validate(idParam, 'params'), validate(createDisciplineActionSchema), async (req, res, next) => {
  try {
    const row = await service.createAction(req.principal!, req.scopes!, req.params.id!, req.body);
    await audit(req, { action: 'discipline_action.create', resource: 'discipline_action', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

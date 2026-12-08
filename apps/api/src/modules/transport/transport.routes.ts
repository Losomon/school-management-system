import { Router } from 'express';
import {
  createDriverSchema,
  createRouteStopSchema,
  createTransportAssignmentSchema,
  createTransportRouteSchema,
  createVehicleSchema,
  idParam,
  listQuery,
  updateVehicleSchema,
  type ListQuery,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './transport.service';

export const transportRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

transportRouter.get('/vehicles', requirePermission('vehicles.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listVehicles(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
transportRouter.post('/vehicles', requirePermission('vehicles.create'), validate(createVehicleSchema), async (req, res, next) => {
  try {
    const row = await service.createVehicle(req.scopes!, req.body);
    await audit(req, { action: 'vehicle.create', resource: 'vehicle', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
transportRouter.patch('/vehicles/:id', requirePermission('vehicles.update'), validate(idParam, 'params'), validate(updateVehicleSchema), async (req, res, next) => {
  try {
    const row = await service.updateVehicle(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'vehicle.update', resource: 'vehicle', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

transportRouter.get('/drivers', requirePermission('drivers.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listDrivers(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
transportRouter.post('/drivers', requirePermission('drivers.view'), validate(createDriverSchema), async (req, res, next) => {
  try {
    const row = await service.createDriver(req.scopes!, req.body);
    await audit(req, { action: 'driver.create', resource: 'driver', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

transportRouter.get('/routes', requirePermission('routes.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listRoutes(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
transportRouter.post('/routes', requirePermission('routes.create'), validate(createTransportRouteSchema), async (req, res, next) => {
  try {
    const row = await service.createRoute(req.scopes!, req.body);
    await audit(req, { action: 'transport_route.create', resource: 'transport_route', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
transportRouter.post('/routes/:id/stops', requirePermission('routes.update'), validate(idParam, 'params'), validate(createRouteStopSchema), async (req, res, next) => {
  try {
    const row = await service.createStop(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'route_stop.create', resource: 'route_stop', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
transportRouter.post('/assignments', requirePermission('vehicles.update'), validate(createTransportAssignmentSchema), async (req, res, next) => {
  try {
    const row = await service.createAssignment(req.scopes!, req.body);
    await audit(req, { action: 'transport_assignment.create', resource: 'transport_assignment', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

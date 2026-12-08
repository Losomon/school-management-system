import { Router } from 'express';
import {
  createInventoryItemSchema,
  idParam,
  inventoryListQuery,
  inventoryMovementSchema,
  updateInventoryItemSchema,
  type ListQuery,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './inventory.service';

export const inventoryRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

inventoryRouter.get('/items', requirePermission('inventory.view'), validate(inventoryListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listInventory(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
inventoryRouter.post('/items', requirePermission('inventory.create'), validate(createInventoryItemSchema), async (req, res, next) => {
  try {
    const row = await service.createInventoryItem(req.scopes!, req.body);
    await audit(req, { action: 'inventory_item.create', resource: 'inventory_item', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
inventoryRouter.patch('/items/:id', requirePermission('inventory.update'), validate(idParam, 'params'), validate(updateInventoryItemSchema), async (req, res, next) => {
  try {
    const row = await service.updateInventoryItem(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'inventory_item.update', resource: 'inventory_item', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
inventoryRouter.post('/items/:id/movements', requirePermission('inventory.update'), validate(idParam, 'params'), validate(inventoryMovementSchema), async (req, res, next) => {
  try {
    const row = await service.addInventoryMovement(req.principal!, req.scopes!, req.params.id!, req.body);
    await audit(req, { action: 'inventory_movement.create', resource: 'inventory_movement', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
inventoryRouter.get('/items/:id/movements', requirePermission('inventory.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.listInventoryMovements(req.scopes!, req.params.id!), meta: meta(req) });
  } catch (e) { next(e); }
});

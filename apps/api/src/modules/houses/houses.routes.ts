import { Router } from 'express';
import { createHouseSchema } from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './houses.service';

export const housesRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

housesRouter.get('/houses', requirePermission('houses.award'), async (req, res, next) => {
  try {
    res.json({ data: await service.listHouses(req.scopes!), meta: meta(req) });
  } catch (error) { next(error); }
});

housesRouter.post('/houses', requirePermission('houses.award'), validate(createHouseSchema), async (req, res, next) => {
  try {
    const row = await service.createHouse(req.scopes!, req.body);
    await audit(req, { action: 'house.create', resource: 'house', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (error) { next(error); }
});

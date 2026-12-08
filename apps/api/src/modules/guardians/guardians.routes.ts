import { Router } from 'express';
import { createGuardianSchema, guardianListQuery, idParam, updateGuardianSchema } from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './guardians.service';

export const guardiansRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

guardiansRouter.get('/', requirePermission('guardians.view'), validate(guardianListQuery, 'query'), async (req, res, next) => {
  try {
    const query = guardianListQuery.parse(req.query);
    const result = await service.listGuardians(req.scopes!, query);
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

guardiansRouter.post('/', requirePermission('guardians.create'), validate(createGuardianSchema), async (req, res, next) => {
  try {
    const row = await service.createGuardian(req.scopes!, req.body);
    await audit(req, { action: 'guardian.create', resource: 'guardian', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (error) { next(error); }
});

guardiansRouter.get('/:id', requirePermission('guardians.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getGuardian(req.params.id!, req.scopes!), meta: meta(req) });
  } catch (error) { next(error); }
});

guardiansRouter.patch('/:id', requirePermission('guardians.update'), validate(idParam, 'params'), validate(updateGuardianSchema), async (req, res, next) => {
  try {
    const row = await service.updateGuardian(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'guardian.update', resource: 'guardian', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (error) { next(error); }
});

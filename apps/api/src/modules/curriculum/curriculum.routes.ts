import { Router } from 'express';
import { createLearningOutcomeSchema, idParam } from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './curriculum.service';

export const curriculumRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

curriculumRouter.get('/learning-areas', requirePermission('curriculum.view'), async (req, res, next) => {
  try {
    res.json({ data: await service.listLearningAreas(req.scopes!), meta: meta(req) });
  } catch (error) { next(error); }
});

curriculumRouter.get('/strands/:id/sub-strands', requirePermission('curriculum.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.listSubStrands(req.scopes!, req.params.id!), meta: meta(req) });
  } catch (error) { next(error); }
});

curriculumRouter.get('/sub-strands/:id/outcomes', requirePermission('curriculum.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.listOutcomes(req.scopes!, req.params.id!), meta: meta(req) });
  } catch (error) { next(error); }
});

curriculumRouter.post('/sub-strands/:id/outcomes', requirePermission('curriculum.create'), validate(idParam, 'params'), validate(createLearningOutcomeSchema), async (req, res, next) => {
  try {
    const row = await service.createOutcome(req.scopes!, { ...req.body, sub_strand_id: req.params.id! });
    await audit(req, { action: 'learning_outcome.create', resource: 'learning_outcome', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (error) { next(error); }
});

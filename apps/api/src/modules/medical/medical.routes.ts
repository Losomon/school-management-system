import { Router } from 'express';
import {
  createMedicalEventSchema,
  idParam,
  medicalBreakGlassSchema,
  updateMedicalProfileSchema,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './medical.service';

export const medicalRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

medicalRouter.get('/students/:id/medical/profile', requirePermission('medical.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getMedicalProfile(req.params.id!, req.principal!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
medicalRouter.put('/students/:id/medical/profile', requirePermission('medical.update'), validate(idParam, 'params'), validate(updateMedicalProfileSchema), async (req, res, next) => {
  try {
    const row = await service.updateMedicalProfile(req.params.id!, req.principal!, req.scopes!, req.body);
    await audit(req, { action: 'medical_profile.update', resource: 'student_medical_profile', resourceId: req.params.id!, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
medicalRouter.get('/students/:id/medical/events', requirePermission('medical.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.listMedicalEvents(req.params.id!, req.principal!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
medicalRouter.post('/students/:id/medical/events', requirePermission('medical.create'), validate(idParam, 'params'), validate(createMedicalEventSchema), async (req, res, next) => {
  try {
    const row = await service.createMedicalEvent(req.params.id!, req.principal!, req.scopes!, req.body);
    await audit(req, { action: 'medical_event.create', resource: 'medical_event', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
medicalRouter.post('/students/:id/medical/breakglass', requirePermission('medical.breakglass'), validate(idParam, 'params'), validate(medicalBreakGlassSchema), async (req, res, next) => {
  try {
    const profile = await service.getMedicalProfile(req.params.id!, req.principal!, req.scopes!);
    const events = await service.listMedicalEvents(req.params.id!, req.principal!, req.scopes!);
    await audit(req, {
      action: 'medical.breakglass',
      resource: 'student',
      resourceId: req.params.id!,
      newValues: { reason: (req.body as { reason: string }).reason, profile_accessed: true, event_count: events.length },
    });
    res.json({ data: { profile, events }, meta: meta(req) });
  } catch (e) { next(e); }
});

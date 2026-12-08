import { Router } from 'express';
import { createDocumentSchema, idParam } from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './documents.service';

export const documentsRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

documentsRouter.get('/documents', requirePermission('documents.view'), async (req, res, next) => {
  try {
    const ownerType = typeof req.query.owner_type === 'string' ? req.query.owner_type : undefined;
    const ownerId = typeof req.query.owner_id === 'string' ? req.query.owner_id : undefined;
    res.json({ data: await service.listDocuments(req.scopes!, ownerType, ownerId), meta: meta(req) });
  } catch (error) { next(error); }
});

documentsRouter.post('/documents', requirePermission('documents.create'), validate(createDocumentSchema), async (req, res, next) => {
  try {
    const row = await service.createDocument(req.scopes!, req.body);
    await audit(req, { action: 'document.create', resource: 'document', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (error) { next(error); }
});

documentsRouter.delete('/documents/:id', requirePermission('documents.delete'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    const row = await service.deleteDocument(req.params.id!, req.scopes!);
    await audit(req, { action: 'document.delete', resource: 'document', resourceId: row.id, oldValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (error) { next(error); }
});

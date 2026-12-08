import { Router } from 'express';
import {
  createApplicationSchema,
  createAssignmentSchema,
  createCalendarEventSchema,
  createDocumentSchema,
  createHouseSchema,
  createLearningOutcomeSchema,
  idParam,
  listQuery,
  submitAssignmentSchema,
  updateApplicationSchema,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './phase3.service';

export const phase3Router = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

phase3Router.get('/applications', requirePermission('applications.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listApplications(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
phase3Router.post('/applications', requirePermission('applications.review'), validate(createApplicationSchema), async (req, res, next) => {
  try {
    const row = await service.createApplication(req.scopes!, req.body);
    await audit(req, { action: 'application.create', resource: 'application', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
phase3Router.patch('/applications/:id', requirePermission('applications.review'), validate(idParam, 'params'), validate(updateApplicationSchema), async (req, res, next) => {
  try {
    const row = await service.updateApplication(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'application.update', resource: 'application', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

phase3Router.get('/assignments', requirePermission('assignments.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listAssignments(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
phase3Router.post('/assignments', requirePermission('assignments.create'), validate(createAssignmentSchema), async (req, res, next) => {
  try {
    const row = await service.createAssignment(req.principal!, req.scopes!, req.body);
    await audit(req, { action: 'assignment.create', resource: 'assignment', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
phase3Router.put('/assignments/:id/submissions', requirePermission('assignments.submit'), validate(idParam, 'params'), validate(submitAssignmentSchema), async (req, res, next) => {
  try {
    const body = req.body as { student_id?: string; file_url?: string; score?: number | null; feedback?: string | null };
    const studentId = body.student_id ?? req.principal!.userId;
    const row = await service.submitAssignment(req.principal!, req.params.id!, body, studentId);
    await audit(req, { action: 'assignment_submission.submit', resource: 'assignment', resourceId: req.params.id!, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

phase3Router.get('/calendar-events', requirePermission('calendar.view'), async (req, res, next) => {
  try {
    const audience = typeof req.query.audience === 'string' ? req.query.audience as 'all' | 'staff' | 'parents' | 'students' : undefined;
    res.json({ data: await service.listCalendarEvents(req.scopes!, audience), meta: meta(req) });
  } catch (e) { next(e); }
});
phase3Router.post('/calendar-events', requirePermission('calendar.create'), validate(createCalendarEventSchema), async (req, res, next) => {
  try {
    const row = await service.createCalendarEvent(req.scopes!, req.body);
    await audit(req, { action: 'calendar_event.create', resource: 'calendar_event', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

phase3Router.get('/documents', requirePermission('documents.view'), async (req, res, next) => {
  try {
    const ownerType = typeof req.query.owner_type === 'string' ? req.query.owner_type : undefined;
    const ownerId = typeof req.query.owner_id === 'string' ? req.query.owner_id : undefined;
    res.json({ data: await service.listDocuments(req.scopes!, ownerType, ownerId), meta: meta(req) });
  } catch (e) { next(e); }
});
phase3Router.post('/documents', requirePermission('documents.create'), validate(createDocumentSchema), async (req, res, next) => {
  try {
    const row = await service.createDocument(req.scopes!, req.body);
    await audit(req, { action: 'document.create', resource: 'document', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
phase3Router.delete('/documents/:id', requirePermission('documents.delete'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    const row = await service.deleteDocument(req.params.id!, req.scopes!);
    await audit(req, { action: 'document.delete', resource: 'document', resourceId: row.id, oldValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

phase3Router.get('/houses', requirePermission('houses.award'), async (req, res, next) => {
  try {
    res.json({ data: await service.listHouses(req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
phase3Router.post('/houses', requirePermission('houses.award'), validate(createHouseSchema), async (req, res, next) => {
  try {
    const row = await service.createHouse(req.scopes!, req.body);
    await audit(req, { action: 'house.create', resource: 'house', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

phase3Router.get('/sub-strands/:id/outcomes', requirePermission('curriculum.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.listOutcomes(req.scopes!, req.params.id!), meta: meta(req) });
  } catch (e) { next(e); }
});
phase3Router.post('/sub-strands/:id/outcomes', requirePermission('curriculum.create'), validate(idParam, 'params'), validate(createLearningOutcomeSchema), async (req, res, next) => {
  try {
    const body = { ...(req.body as object), sub_strand_id: req.params.id! };
    const row = await service.createOutcome(req.scopes!, body as never);
    await audit(req, { action: 'learning_outcome.create', resource: 'learning_outcome', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

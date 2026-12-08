import { Router } from 'express';
import { createAssignmentSchema, idParam, listQuery, submitAssignmentSchema } from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './assignments.service';

export const assignmentsRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

assignmentsRouter.get('/assignments', requirePermission('assignments.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const query = listQuery.parse(req.query);
    const result = await service.listAssignments(req.scopes!, query);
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

assignmentsRouter.post('/assignments', requirePermission('assignments.create'), validate(createAssignmentSchema), async (req, res, next) => {
  try {
    const row = await service.createAssignment(req.principal!, req.scopes!, req.body);
    await audit(req, { action: 'assignment.create', resource: 'assignment', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (error) { next(error); }
});

assignmentsRouter.put('/assignments/:id/submissions', requirePermission('assignments.submit'), validate(idParam, 'params'), validate(submitAssignmentSchema), async (req, res, next) => {
  try {
    const body = req.body as { student_id?: string; file_url?: string; score?: number | null; feedback?: string | null };
    const row = await service.submitAssignment(req.params.id!, body, body.student_id ?? req.principal!.userId);
    await audit(req, { action: 'assignment_submission.submit', resource: 'assignment', resourceId: req.params.id!, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (error) { next(error); }
});

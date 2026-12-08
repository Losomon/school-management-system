import { Router } from 'express';
import {
  createDepartmentSchema,
  createStaffSchema,
  idParam,
  listQuery,
  setClassSubjectAssignmentsSchema,
  staffListQuery,
  updateDepartmentSchema,
  updateStaffSchema,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './staff.service';

export const staffRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });
const pageMeta = (req: { requestId?: string }, q: { page: number; page_size: number }, total: number) => ({
  request_id: req.requestId,
  page: q.page,
  page_size: q.page_size,
  total,
  total_pages: Math.ceil(total / q.page_size),
});

staffRouter.get('/departments', requirePermission('staff.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listDepartments(req.scopes!, q);
    res.json({ data: result.data, meta: pageMeta(req, q, result.total) });
  } catch (e) { next(e); }
});
staffRouter.post('/departments', requirePermission('staff.create'), validate(createDepartmentSchema), async (req, res, next) => {
  try {
    const row = await service.createDepartment(req.scopes!, req.body);
    await audit(req, { action: 'department.create', resource: 'department', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
staffRouter.patch('/departments/:id', requirePermission('staff.update'), validate(idParam, 'params'), validate(updateDepartmentSchema), async (req, res, next) => {
  try {
    const row = await service.updateDepartment(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'department.update', resource: 'department', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

staffRouter.get('/staff', requirePermission('staff.view'), validate(staffListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listStaff(req.scopes!, q);
    res.json({ data: result.data, meta: pageMeta(req, q, result.total) });
  } catch (e) { next(e); }
});
staffRouter.post('/staff', requirePermission('staff.create'), validate(createStaffSchema), async (req, res, next) => {
  try {
    const row = await service.createStaff(req.scopes!, req.body);
    await audit(req, { action: 'staff.create', resource: 'staff', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
staffRouter.get('/staff/:id', requirePermission('staff.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getStaff(req.params.id!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
staffRouter.patch('/staff/:id', requirePermission('staff.update'), validate(idParam, 'params'), validate(updateStaffSchema), async (req, res, next) => {
  try {
    const row = await service.updateStaff(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'staff.update', resource: 'staff', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
staffRouter.delete('/staff/:id', requirePermission('staff.delete'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    const row = await service.archiveStaff(req.params.id!, req.scopes!);
    await audit(req, { action: 'staff.archive', resource: 'staff', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

staffRouter.put('/classes/:id/subjects', requirePermission('academic.update'), validate(idParam, 'params'), validate(setClassSubjectAssignmentsSchema), async (req, res, next) => {
  try {
    const body = req.body as { assignments: { subject_id: string; teacher_id?: string | null }[] };
    const data = await service.setClassSubjects(req.params.id!, req.scopes!, body.assignments);
    await audit(req, { action: 'class.subjects.update', resource: 'class', resourceId: req.params.id!, newValues: data });
    res.json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});

import { Router } from 'express';
import {
  createGuardianSchema,
  createStudentSchema,
  enrolStudentSchema,
  guardianListQuery,
  idParam,
  linkStudentGuardianSchema,
  studentListQuery,
  updateStudentSchema,
  updateGuardianSchema,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './students.service';

export const studentsRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });
const pageMeta = (req: { requestId?: string }, q: { page: number; page_size: number }, total: number) => ({
  request_id: req.requestId,
  page: q.page,
  page_size: q.page_size,
  total,
  total_pages: Math.ceil(total / q.page_size),
});

studentsRouter.get('/guardians', requirePermission('guardians.view'), validate(guardianListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listGuardians(req.scopes!, q);
    res.json({ data: result.data, meta: pageMeta(req, q, result.total) });
  } catch (e) { next(e); }
});
studentsRouter.get('/guardians/:id', requirePermission('guardians.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getGuardian(req.params.id!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
studentsRouter.patch('/guardians/:id', requirePermission('guardians.update'), validate(idParam, 'params'), validate(updateGuardianSchema), async (req, res, next) => {
  try {
    const row = await service.updateGuardian(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'guardian.update', resource: 'guardian', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

studentsRouter.get('/', requirePermission('students.view'), validate(studentListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listStudents(req.principal!, req.scopes!, q);
    res.json({ data: result.data, meta: pageMeta(req, q, result.total) });
  } catch (e) { next(e); }
});
studentsRouter.post('/', requirePermission('students.create'), validate(createStudentSchema), async (req, res, next) => {
  try {
    const row = await service.createStudent(req.body, req.scopes!);
    await audit(req, { action: 'student.create', resource: 'student', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
studentsRouter.get('/:id', requirePermission('students.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getStudent(req.params.id!, req.principal!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
studentsRouter.patch('/:id', requirePermission('students.update'), validate(idParam, 'params'), validate(updateStudentSchema), async (req, res, next) => {
  try {
    const result = await service.updateStudent(req.params.id!, req.principal!, req.scopes!, req.body);
    await audit(req, { action: 'student.update', resource: 'student', resourceId: req.params.id!, oldValues: result.previous, newValues: result.student });
    res.json({ data: result.student, meta: meta(req) });
  } catch (e) { next(e); }
});
studentsRouter.delete('/:id', requirePermission('students.delete'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    const row = await service.archiveStudent(req.params.id!, req.scopes!);
    await audit(req, { action: 'student.archive', resource: 'student', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

studentsRouter.post('/guardians', requirePermission('guardians.create'), validate(createGuardianSchema), async (req, res, next) => {
  try {
    const row = await service.createGuardian(req.scopes!, req.body);
    await audit(req, { action: 'guardian.create', resource: 'guardian', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
studentsRouter.put('/:id/guardians', requirePermission('guardians.update'), validate(idParam, 'params'), validate(linkStudentGuardianSchema), async (req, res, next) => {
  try {
    const row = await service.linkGuardian(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'student.guardian.link', resource: 'student', resourceId: req.params.id!, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
studentsRouter.delete('/:id/guardians/:guardianId', requirePermission('guardians.update'), async (req, res, next) => {
  try {
    const row = await service.unlinkGuardian(req.params.id!, req.params.guardianId!, req.scopes!);
    await audit(req, { action: 'student.guardian.unlink', resource: 'student', resourceId: req.params.id!, oldValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
studentsRouter.post('/:id/enrol', requirePermission('students.update'), validate(idParam, 'params'), validate(enrolStudentSchema), async (req, res, next) => {
  try {
    const row = await service.enrolStudent(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'student.enrol', resource: 'student', resourceId: req.params.id!, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

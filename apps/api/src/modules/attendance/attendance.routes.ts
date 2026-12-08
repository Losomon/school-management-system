import { Router } from 'express';
import {
  attendanceReportQuery,
  attendanceSessionListQuery,
  createAttendanceSessionSchema,
  idParam,
  submitAttendanceSchema,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './attendance.service';

export const attendanceRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });
const pageMeta = (req: { requestId?: string }, q: { page: number; page_size: number }, total: number) => ({
  request_id: req.requestId,
  page: q.page,
  page_size: q.page_size,
  total,
  total_pages: Math.ceil(total / q.page_size),
});

attendanceRouter.get('/sessions', requirePermission('attendance.view'), validate(attendanceSessionListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as never;
    const result = await service.listSessions(req.scopes!, q);
    res.json({ data: result.data, meta: pageMeta(req, q, result.total) });
  } catch (e) { next(e); }
});
attendanceRouter.post('/sessions', requirePermission('attendance.create'), validate(createAttendanceSessionSchema), async (req, res, next) => {
  try {
    const row = await service.createSession(req.principal!, req.scopes!, req.body);
    await audit(req, { action: 'attendance.session.create', resource: 'attendance_session', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
attendanceRouter.get('/sessions/:id', requirePermission('attendance.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getSession(req.params.id!, req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
attendanceRouter.put('/sessions/:id/records', requirePermission('attendance.update'), validate(idParam, 'params'), validate(submitAttendanceSchema), async (req, res, next) => {
  try {
    const body = req.body as { records: { student_id: string; status: 'present' | 'absent' | 'late' | 'excused'; note?: string | null }[] };
    const data = await service.submitSession(req.params.id!, req.principal!, req.scopes!, body.records);
    await audit(req, { action: 'attendance.records.submit', resource: 'attendance_session', resourceId: req.params.id!, newValues: data });
    res.json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});
attendanceRouter.get('/reports/summary', requirePermission('attendance.view'), validate(attendanceReportQuery, 'query'), async (req, res, next) => {
  try {
    const data = await service.attendanceReport(req.scopes!, req.query as never);
    res.json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});

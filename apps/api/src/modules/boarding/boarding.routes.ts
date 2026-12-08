import { Router } from 'express';
import {
  assignBoardingBedSchema,
  boardingAttendanceSchema,
  createBoardingBedSchema,
  createBoardingRoomSchema,
  createDormitorySchema,
  idParam,
  listQuery,
  updateDormitorySchema,
  type ListQuery,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './boarding.service';

export const boardingRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

boardingRouter.get('/dormitories', requirePermission('dormitories.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listDormitories(req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
boardingRouter.post('/dormitories', requirePermission('dormitories.create'), validate(createDormitorySchema), async (req, res, next) => {
  try {
    const row = await service.createDormitory(req.scopes!, req.body);
    await audit(req, { action: 'dormitory.create', resource: 'dormitory', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
boardingRouter.patch('/dormitories/:id', requirePermission('dormitories.update'), validate(idParam, 'params'), validate(updateDormitorySchema), async (req, res, next) => {
  try {
    const row = await service.updateDormitory(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'dormitory.update', resource: 'dormitory', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
boardingRouter.post('/dormitories/:id/rooms', requirePermission('rooms.create'), validate(idParam, 'params'), validate(createBoardingRoomSchema), async (req, res, next) => {
  try {
    const row = await service.createRoom(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'boarding_room.create', resource: 'boarding_room', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
boardingRouter.post('/rooms/:id/beds', requirePermission('beds.create'), validate(idParam, 'params'), validate(createBoardingBedSchema), async (req, res, next) => {
  try {
    const row = await service.createBed(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'boarding_bed.create', resource: 'boarding_bed', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
boardingRouter.post('/assignments', requirePermission('beds.update'), validate(assignBoardingBedSchema), async (req, res, next) => {
  try {
    const row = await service.assignBed(req.scopes!, req.body);
    await audit(req, { action: 'boarding_assignment.create', resource: 'boarding_assignment', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
boardingRouter.post('/assignments/:id/release', requirePermission('beds.update'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    const endDate = typeof req.body?.end_date === 'string' ? req.body.end_date : new Date().toISOString().slice(0, 10);
    const row = await service.releaseBed(req.params.id!, req.scopes!, endDate);
    await audit(req, { action: 'boarding_assignment.release', resource: 'boarding_assignment', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
boardingRouter.post('/attendance', requirePermission('boarding_attendance.create'), validate(boardingAttendanceSchema), async (req, res, next) => {
  try {
    const row = await service.recordBoardingAttendance(req.scopes!, req.body);
    await audit(req, { action: 'boarding_attendance.record', resource: 'boarding_attendance', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

import { Router } from 'express';
import {
  createTimetableEntrySchema,
  createTimetablePeriodSchema,
  createTimetableRoomSchema,
  idParam,
  listQuery,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './timetable.service';

export const timetableRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

timetableRouter.get('/periods', requirePermission('timetable.view'), async (req, res, next) => {
  try {
    res.json({ data: await service.listPeriods(req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
timetableRouter.post('/periods', requirePermission('timetable.create'), validate(createTimetablePeriodSchema), async (req, res, next) => {
  try {
    const row = await service.createPeriod(req.scopes!, req.body);
    await audit(req, { action: 'timetable_period.create', resource: 'timetable_period', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
timetableRouter.get('/rooms', requirePermission('timetable.view'), async (req, res, next) => {
  try {
    res.json({ data: await service.listRooms(req.scopes!), meta: meta(req) });
  } catch (e) { next(e); }
});
timetableRouter.post('/rooms', requirePermission('timetable.create'), validate(createTimetableRoomSchema), async (req, res, next) => {
  try {
    const row = await service.createRoom(req.scopes!, req.body);
    await audit(req, { action: 'timetable_room.create', resource: 'timetable_room', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
timetableRouter.get('/entries', requirePermission('timetable.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const termId = typeof req.query.term_id === 'string' ? req.query.term_id : undefined;
    const classId = typeof req.query.class_id === 'string' ? req.query.class_id : undefined;
    const teacherId = typeof req.query.teacher_id === 'string' ? req.query.teacher_id : undefined;
    res.json({ data: await service.listEntries(req.scopes!, termId, classId, teacherId), meta: meta(req) });
  } catch (e) { next(e); }
});
timetableRouter.post('/entries', requirePermission('timetable.create'), validate(createTimetableEntrySchema), async (req, res, next) => {
  try {
    const row = await service.createEntry(req.scopes!, req.body);
    await audit(req, { action: 'timetable_entry.create', resource: 'timetable_entry', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

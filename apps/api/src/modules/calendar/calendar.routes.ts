import { Router } from 'express';
import { calendarEventListQuery, createCalendarEventSchema } from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './calendar.service';

export const calendarRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

calendarRouter.get('/calendar-events', requirePermission('calendar.view'), validate(calendarEventListQuery, 'query'), async (req, res, next) => {
  try {
    res.json({ data: await service.listCalendarEvents(req.scopes!, req.query as never), meta: meta(req) });
  } catch (error) { next(error); }
});

calendarRouter.post('/calendar-events', requirePermission('calendar.create'), validate(createCalendarEventSchema), async (req, res, next) => {
  try {
    const row = await service.createCalendarEvent(req.scopes!, req.body);
    await audit(req, { action: 'calendar_event.create', resource: 'calendar_event', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (error) { next(error); }
});

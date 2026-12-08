import { Router } from 'express';
import {
  announcementListQuery,
  createAnnouncementSchema,
  createMessageSchema,
  createMessageThreadSchema,
  idParam,
  updateAnnouncementSchema,
  sendNotificationSchema,
  listQuery,
  type ListQuery,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './communication.service';
import * as notificationService from '../notifications/notifications.service';

export const communicationRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

communicationRouter.get('/announcements', requirePermission('announcements.view'), validate(announcementListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listAnnouncements(req.principal!, req.scopes!, q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});
communicationRouter.post('/announcements', requirePermission('announcements.create'), validate(createAnnouncementSchema), async (req, res, next) => {
  try {
    const row = await service.createAnnouncement(req.principal!, req.scopes!, req.body);
    await audit(req, { action: 'announcement.create', resource: 'announcement', resourceId: row.id, newValues: row });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
communicationRouter.patch('/announcements/:id', requirePermission('announcements.update'), validate(idParam, 'params'), validate(updateAnnouncementSchema), async (req, res, next) => {
  try {
    const row = await service.updateAnnouncement(req.params.id!, req.scopes!, req.body);
    await audit(req, { action: 'announcement.update', resource: 'announcement', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
communicationRouter.post('/announcements/:id/publish', requirePermission('announcements.publish'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    const row = await service.updateAnnouncement(req.params.id!, req.scopes!, { status: 'published' });
    await audit(req, { action: 'announcement.publish', resource: 'announcement', resourceId: row.id, newValues: row });
    res.json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

communicationRouter.get('/messages', requirePermission('messages.view'), async (req, res, next) => {
  try {
    res.json({ data: await service.listThreads(req.principal!), meta: meta(req) });
  } catch (e) { next(e); }
});
communicationRouter.post('/messages', requirePermission('messages.create'), validate(createMessageThreadSchema), async (req, res, next) => {
  try {
    const row = await service.createThread(req.principal!, req.body);
    await audit(req, { action: 'message_thread.create', resource: 'message_thread', resourceId: row.id, newValues: { subject: row.subject } });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
communicationRouter.get('/messages/:id', requirePermission('messages.view'), validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.getThread(req.principal!, req.params.id!), meta: meta(req) });
  } catch (e) { next(e); }
});
communicationRouter.post('/messages/:id/replies', requirePermission('messages.create'), validate(idParam, 'params'), validate(createMessageSchema), async (req, res, next) => {
  try {
    const body = req.body as { body: string };
    const row = await service.replyThread(req.principal!, req.params.id!, body.body);
    await audit(req, { action: 'message.reply', resource: 'message_thread', resourceId: req.params.id!, newValues: { body: body.body } });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});

communicationRouter.post('/notifications/send', requirePermission('notifications.send'), validate(sendNotificationSchema), async (req, res, next) => {
  try {
    const row = await notificationService.sendNotification(req.body);
    await audit(req, { action: 'notification.send', resource: 'notification', resourceId: row.id, newValues: { channel: row.channel, recipient: row.recipient, status: row.status } });
    res.status(201).json({ data: row, meta: meta(req) });
  } catch (e) { next(e); }
});
communicationRouter.get('/notifications/deliveries', requirePermission('notifications.view'), validate(listQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await notificationService.listDeliveries(q);
    res.json({ data: result.data, meta: { request_id: req.requestId, page: q.page, page_size: q.page_size, total: result.total, total_pages: Math.ceil(result.total / q.page_size) } });
  } catch (e) { next(e); }
});

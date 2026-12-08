import { Router } from 'express';
import { idParam, notificationListQuery, type ListQuery } from '@hsms/shared';
import { validate } from '../../middleware/validate';
import * as service from './parent.service';
import { getStudentFeeAccount, getStudentFeeStatement } from '../fees/fees.service';

export const parentRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

parentRouter.get('/children', async (req, res, next) => {
  try {
    res.json({ data: await service.listChildren(req.principal!), meta: meta(req) });
  } catch (e) { next(e); }
});

parentRouter.get('/dashboard', async (req, res, next) => {
  try {
    const studentId = typeof req.query.student_id === 'string' ? req.query.student_id : undefined;
    res.json({ data: await service.getParentDashboard(req.principal!, studentId), meta: meta(req) });
  } catch (e) { next(e); }
});

parentRouter.get('/results', async (req, res, next) => {
  try {
    const studentId = typeof req.query.student_id === 'string' ? req.query.student_id : '';
    if (!studentId) {
      res.status(400).json({ error: { code: 'VALIDATION_ERROR', message: 'student_id is required' } });
      return;
    }
    const termId = typeof req.query.term_id === 'string' ? req.query.term_id : undefined;
    res.json({ data: await service.getParentResults(req.principal!, studentId, termId), meta: meta(req) });
  } catch (e) { next(e); }
});

parentRouter.get('/children/:id/results', validate(idParam, 'params'), async (req, res, next) => {
  try {
    const termId = typeof req.query.term_id === 'string' ? req.query.term_id : undefined;
    res.json({ data: await service.getParentResults(req.principal!, req.params.id!, termId), meta: meta(req) });
  } catch (e) { next(e); }
});

parentRouter.get('/children/:id/fees', validate(idParam, 'params'), async (req, res, next) => {
  try {
    const data = await getStudentFeeAccount(req.params.id!, req.principal!, ['OWN_CHILDREN']);
    res.json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});

parentRouter.get('/children/:id/statement', validate(idParam, 'params'), async (req, res, next) => {
  try {
    const termId = typeof req.query.term_id === 'string' ? req.query.term_id : undefined;
    const data = await getStudentFeeStatement(req.params.id!, req.principal!, ['OWN_CHILDREN'], termId);
    res.json({ data, meta: meta(req) });
  } catch (e) { next(e); }
});

parentRouter.get('/notifications', validate(notificationListQuery, 'query'), async (req, res, next) => {
  try {
    const q = req.query as unknown as ListQuery;
    const result = await service.listParentNotifications(req.principal!, q);
    res.json({
      data: result.data,
      meta: {
        request_id: req.requestId,
        page: q.page,
        page_size: q.page_size,
        total: result.total,
        total_pages: Math.ceil(result.total / q.page_size),
        unread_count: result.unread_count,
      },
    });
  } catch (e) { next(e); }
});
parentRouter.post('/notifications/read-all', async (req, res, next) => {
  try {
    res.json({ data: await service.markAllParentNotificationsRead(req.principal!), meta: meta(req) });
  } catch (e) { next(e); }
});
parentRouter.patch('/notifications/:id/read', validate(idParam, 'params'), async (req, res, next) => {
  try {
    res.json({ data: await service.markParentNotificationRead(req.principal!, req.params.id!), meta: meta(req) });
  } catch (e) { next(e); }
});

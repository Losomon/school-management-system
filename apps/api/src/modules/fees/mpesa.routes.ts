import { Router } from 'express';
import { env } from '../../config/env';
import { mpesaCallbackSchema } from '@hsms/shared';
import { validate } from '../../middleware/validate';
import { receiveMpesaCallback } from './mpesa.service';

export const mpesaRouter = Router();

mpesaRouter.post('/callback', validate(mpesaCallbackSchema), async (req, res, next) => {
  try {
    if (env.MPESA_CALLBACK_SECRET && req.get('x-mpesa-secret') !== env.MPESA_CALLBACK_SECRET) {
      res.status(401).json({ data: null, error: { code: 'UNAUTHENTICATED', message: 'Invalid M-Pesa callback secret' } });
      return;
    }
    res.json(await receiveMpesaCallback(req.body));
  } catch (e) { next(e); }
});

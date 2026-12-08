import { Router, type Request, type RequestHandler, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
} from '@hsms/shared';
import { env } from '../../config/env';
import { audit } from '../../middleware/audit';
import { validate } from '../../middleware/validate';
import { AppError, unauthenticated } from '../../utils/errors';
import * as service from './auth.service';

const COOKIE = 'hsms_refresh';
const COOKIE_PATH = '/api/v1/auth';

const setRefreshCookie = (res: Response, token: string, expires: Date) =>
  res.cookie(COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: COOKIE_PATH,
    expires,
  });

/** Basic CSRF defence for cookie-authenticated endpoints: require a custom header (SameSite=Strict is the first layer). */
const requireXhr = (req: Request) => {
  if (req.headers['x-requested-with'] !== 'hsms') {
    throw new AppError(403, 'FORBIDDEN', 'Missing request header');
  }
};

const limiter = (limit: number) =>
  rateLimit({
    windowMs: 60_000,
    limit: env.NODE_ENV === 'test' ? 1000 : limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) =>
      res
        .status(429)
        .json({ error: { code: 'RATE_LIMITED', message: 'Too many attempts. Try again soon.' } }),
  });
const loginLimiter = limiter(5);
const resetLimiter = limiter(5);

const ctxOf = (req: Request) => ({ ip: req.ip, userAgent: req.headers['user-agent'] });

/** `authed` = authenticate(loadPrincipal), injected so tests can swap the loader. */
export function createAuthRouter(authed: RequestHandler) {
  const router = Router();

  router.post('/login', loginLimiter, validate(loginSchema), async (req, res, next) => {
    try {
      const { identifier, password } = req.body as { identifier: string; password: string };
      try {
        const { user, tokens } = await service.login(identifier, password, ctxOf(req));
        setRefreshCookie(res, tokens.refreshToken, tokens.refreshExpiresAt);
        await audit(req, {
          userId: user.id,
          action: 'auth.login',
          resource: 'user',
          resourceId: user.id,
        });
        res.json({
          data: {
            access_token: tokens.accessToken,
            expires_in: tokens.expiresIn,
            must_change_password: user.mustChangePassword,
          },
          meta: { request_id: req.requestId },
        });
      } catch (e) {
        await audit(req, {
          action: 'auth.login_failed',
          resource: 'user',
          newValues: { identifier },
        });
        throw e;
      }
    } catch (e) {
      next(e);
    }
  });

  router.post('/refresh', async (req, res, next) => {
    try {
      requireXhr(req);
      const raw = req.cookies?.[COOKIE] as string | undefined;
      if (!raw) throw unauthenticated('No session');
      const tokens = await service.refresh(raw, ctxOf(req));
      setRefreshCookie(res, tokens.refreshToken, tokens.refreshExpiresAt);
      res.json({
        data: { access_token: tokens.accessToken, expires_in: tokens.expiresIn },
        meta: { request_id: req.requestId },
      });
    } catch (e) {
      next(e);
    }
  });

  router.post('/logout', async (req, res, next) => {
    try {
      requireXhr(req);
      await service.logout(req.cookies?.[COOKIE] as string | undefined);
      res.clearCookie(COOKIE, { path: COOKIE_PATH });
      res.status(204).end();
    } catch (e) {
      next(e);
    }
  });

  // Allowed even while must_change_password is set (it is how the flag is cleared)
  router.post(
    '/change-password',
    authed,
    validate(changePasswordSchema),
    async (req, res, next) => {
      try {
        const { current_password, new_password } = req.body as {
          current_password: string;
          new_password: string;
        };
        const tokens = await service.changePassword(
          req.principal!.userId,
          current_password,
          new_password,
          ctxOf(req),
        );
        setRefreshCookie(res, tokens.refreshToken, tokens.refreshExpiresAt);
        await audit(req, {
          action: 'auth.password_changed',
          resource: 'user',
          resourceId: req.principal!.userId,
        });
        res.json({
          data: { access_token: tokens.accessToken, expires_in: tokens.expiresIn },
          meta: { request_id: req.requestId },
        });
      } catch (e) {
        next(e);
      }
    },
  );

  router.post(
    '/forgot-password',
    resetLimiter,
    validate(forgotPasswordSchema),
    async (req, res, next) => {
      try {
        const { identifier } = req.body as { identifier: string };
        const result = await service.forgotPassword(identifier);
        await audit(req, {
          userId: result.userId ?? null,
          action: 'auth.password_reset_requested',
          resource: 'user',
          resourceId: result.userId,
          newValues: { email_sent: result.sent },
        });
        // identical response whether or not the account exists
        res.json({
          data: { message: 'If an account with that email exists, a reset link has been sent.' },
          meta: { request_id: req.requestId },
        });
      } catch (e) {
        next(e);
      }
    },
  );

  router.post(
    '/reset-password',
    resetLimiter,
    validate(resetPasswordSchema),
    async (req, res, next) => {
      try {
        const { token, new_password } = req.body as { token: string; new_password: string };
        const userId = await service.resetPassword(token, new_password);
        await audit(req, {
          userId,
          action: 'auth.password_reset',
          resource: 'user',
          resourceId: userId,
        });
        res.json({
          data: { message: 'Password updated. You can now sign in.' },
          meta: { request_id: req.requestId },
        });
      } catch (e) {
        next(e);
      }
    },
  );

  // TODO: /auth/2fa/enroll, /auth/2fa/verify (SECURITY.md §4)
  return router;
}

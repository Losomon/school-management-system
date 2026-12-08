import { Router } from 'express';
import {
  createUserSchema,
  idParam,
  listQuery,
  setUserRolesSchema,
  updateUserSchema,
  type CreateUserInput,
  type ListQuery,
  type UpdateUserInput,
} from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './users.service';

export const usersRouter = Router();
const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

usersRouter.get(
  '/',
  requirePermission('users.view'),
  validate(listQuery, 'query'),
  async (req, res, next) => {
    try {
      const q = req.query as unknown as ListQuery;
      const { data, total } = await service.list(q);
      res.json({
        data,
        meta: {
          ...meta(req),
          page: q.page,
          page_size: q.page_size,
          total,
          total_pages: Math.ceil(total / q.page_size),
        },
      });
    } catch (e) {
      next(e);
    }
  },
);

usersRouter.post(
  '/',
  requirePermission('users.create'),
  validate(createUserSchema),
  async (req, res, next) => {
    try {
      const { user, temporaryPassword } = await service.create(
        req.principal!,
        req.body as CreateUserInput,
      );
      await audit(req, {
        action: 'user.create',
        resource: 'user',
        resourceId: user.id,
        newValues: {
          full_name: user.full_name,
          email: user.email,
          phone: user.phone,
          roles: user.roles,
        },
      });
      // The temporary password is shown ONCE; it is never stored in plain text or logged.
      res
        .status(201)
        .json({ data: { user, temporary_password: temporaryPassword }, meta: meta(req) });
    } catch (e) {
      next(e);
    }
  },
);

usersRouter.get(
  '/:id',
  requirePermission('users.view'),
  validate(idParam, 'params'),
  async (req, res, next) => {
    try {
      res.json({ data: await service.get(req.params.id!), meta: meta(req) });
    } catch (e) {
      next(e);
    }
  },
);

usersRouter.patch(
  '/:id',
  requirePermission('users.update'),
  validate(idParam, 'params'),
  validate(updateUserSchema),
  async (req, res, next) => {
    try {
      const { before, after } = await service.update(req.params.id!, req.body as UpdateUserInput);
      await audit(req, {
        action: 'user.update',
        resource: 'user',
        resourceId: after.id,
        oldValues: before,
        newValues: after,
      });
      res.json({ data: after, meta: meta(req) });
    } catch (e) {
      next(e);
    }
  },
);

for (const [path, status] of [
  ['deactivate', 'inactive'],
  ['activate', 'active'],
] as const) {
  usersRouter.post(
    `/:id/${path}`,
    requirePermission('users.update'),
    validate(idParam, 'params'),
    async (req, res, next) => {
      try {
        const { before, after } = await service.setStatus(req.principal!, req.params.id!, status);
        await audit(req, {
          action: `user.${path}`,
          resource: 'user',
          resourceId: after.id,
          oldValues: { status: before.status },
          newValues: { status: after.status },
        });
        res.json({ data: after, meta: meta(req) });
      } catch (e) {
        next(e);
      }
    },
  );
}

usersRouter.post(
  '/:id/reset-password',
  requirePermission('users.update'),
  validate(idParam, 'params'),
  async (req, res, next) => {
    try {
      const temporaryPassword = await service.resetPassword(req.params.id!);
      await audit(req, {
        action: 'user.reset_password',
        resource: 'user',
        resourceId: req.params.id!,
      });
      res.json({ data: { temporary_password: temporaryPassword }, meta: meta(req) });
    } catch (e) {
      next(e);
    }
  },
);

usersRouter.put(
  '/:id/roles',
  requirePermission('roles.update'),
  validate(idParam, 'params'),
  validate(setUserRolesSchema),
  async (req, res, next) => {
    try {
      const { before, after } = await service.setRoles(
        req.principal!,
        req.params.id!,
        (req.body as { roles: string[] }).roles,
      );
      await audit(req, {
        action: 'user.set_roles',
        resource: 'user',
        resourceId: after.id,
        oldValues: { roles: before.roles },
        newValues: { roles: after.roles },
      });
      res.json({ data: after, meta: meta(req) });
    } catch (e) {
      next(e);
    }
  },
);

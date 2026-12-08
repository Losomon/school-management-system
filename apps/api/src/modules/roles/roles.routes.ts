import { Router } from 'express';
import { SCOPES, createRoleSchema, idParam, setRolePermissionsSchema } from '@hsms/shared';
import { audit } from '../../middleware/audit';
import { requirePermission } from '../../middleware/permissions';
import { validate } from '../../middleware/validate';
import * as service from './roles.service';

const meta = (req: { requestId?: string }) => ({ request_id: req.requestId });

export const rolesRouter = Router();

rolesRouter.get('/', requirePermission('roles.view'), async (req, res, next) => {
  try {
    res.json({ data: await service.list(), meta: meta(req) });
  } catch (e) {
    next(e);
  }
});

rolesRouter.post(
  '/',
  requirePermission('roles.create'),
  validate(createRoleSchema),
  async (req, res, next) => {
    try {
      const { name, description } = req.body as { name: string; description?: string };
      const role = await service.create(name, description);
      await audit(req, {
        action: 'role.create',
        resource: 'role',
        resourceId: role.id,
        newValues: { name, description },
      });
      res.status(201).json({ data: service.toRole(role), meta: meta(req) });
    } catch (e) {
      next(e);
    }
  },
);

rolesRouter.get(
  '/:id',
  requirePermission('roles.view'),
  validate(idParam, 'params'),
  async (req, res, next) => {
    try {
      const { role, grants } = await service.get(req.params.id!);
      res.json({ data: { ...service.toRole(role), grants }, meta: meta(req) });
    } catch (e) {
      next(e);
    }
  },
);

rolesRouter.put(
  '/:id/permissions',
  requirePermission('roles.update'),
  validate(idParam, 'params'),
  validate(setRolePermissionsSchema),
  async (req, res, next) => {
    try {
      const body = req.body as { grants: service.Grant[] };
      const { role, before, after } = await service.setGrants(req.params.id!, body.grants);
      await audit(req, {
        action: 'role.set_permissions',
        resource: 'role',
        resourceId: role.id,
        oldValues: { role: role.name, grants: before },
        newValues: { role: role.name, grants: after },
      });
      res.json({ data: { ...service.toRole(role), grants: after }, meta: meta(req) });
    } catch (e) {
      next(e);
    }
  },
);

/** GET /permissions: the catalogue (for the role editor) plus the valid scopes. */
export const permissionsRouter = Router();
permissionsRouter.get('/', requirePermission('permissions.view'), (req, res) => {
  res.json({
    data: { permissions: service.permissionCatalogue(), scopes: SCOPES },
    meta: meta(req),
  });
});

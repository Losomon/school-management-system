import { Router } from 'express';
import { authenticate, enforcePasswordCurrent } from './middleware/authenticate';
import { auditLogsRouter } from './modules/audit-logs/audit-logs.routes';
import { createAuthRouter } from './modules/auth/auth.routes';
import { loadPrincipal as defaultLoader } from './modules/auth/principal';
import { enquiriesRouter, publicEnquiriesRouter } from './modules/enquiries/enquiries.routes';
import { healthRouter } from './modules/health/health.routes';
import { meRouter } from './modules/me/me.routes';
import { permissionsRouter, rolesRouter } from './modules/roles/roles.routes';
import { studentsRouter } from './modules/students/students.routes';
import { usersRouter } from './modules/users/users.routes';
import type { PrincipalLoader } from './types';

export interface RouterDeps {
  loadPrincipal?: PrincipalLoader; // injectable for tests
}

export function createRouter({ loadPrincipal = defaultLoader }: RouterDeps = {}) {
  const router = Router();
  const authed = authenticate(loadPrincipal);
  // Everything except /me, change-password and logout requires a current (non-temporary) password
  const guarded = [authed, enforcePasswordCurrent];

  // public
  router.use('/health', healthRouter);
  router.use('/auth', createAuthRouter(authed));
  router.use('/public/enquiries', publicEnquiriesRouter); // website contact and admissions forms

  // authenticated
  router.use('/me', authed, meRouter);
  router.use('/users', ...guarded, usersRouter);
  router.use('/roles', ...guarded, rolesRouter);
  router.use('/permissions', ...guarded, permissionsRouter);
  router.use('/audit-logs', ...guarded, auditLogsRouter);
  router.use('/students', ...guarded, studentsRouter);
  router.use('/enquiries', ...guarded, enquiriesRouter);
  // TODO: mount each new module here as it is built (see docs/BUILD-GUIDE.md "Add a module")

  return router;
}

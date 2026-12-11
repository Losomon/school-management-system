import { Router } from 'express';
import { authenticate, enforcePasswordCurrent } from './middleware/authenticate';
import { auditLogsRouter } from './modules/audit-logs/audit-logs.routes';
import { academicsRouter } from './modules/academics/academics.routes';
import { createAuthRouter } from './modules/auth/auth.routes';
import { loadPrincipal as defaultLoader } from './modules/auth/principal';
import { healthRouter } from './modules/health/health.routes';
import { meRouter } from './modules/me/me.routes';
import { permissionsRouter, rolesRouter } from './modules/roles/roles.routes';
import { studentsRouter } from './modules/students/students.routes';
import { staffRouter } from './modules/staff/staff.routes';
import { attendanceRouter } from './modules/attendance/attendance.routes';
import { assessmentsRouter } from './modules/assessments/assessments.routes';
import { reportFormsRouter } from './modules/report-forms/report-forms.routes';
import { feesRouter } from './modules/fees/fees.routes';
import { mpesaRouter } from './modules/fees/mpesa.routes';
import { expensesRouter } from './modules/expenses/expenses.routes';
import { financeReportsRouter } from './modules/finance-reports/finance-reports.routes';
import { parentRouter } from './modules/parent/parent.routes';
import { libraryRouter } from './modules/library/library.routes';
import { inventoryRouter } from './modules/inventory/inventory.routes';
import { boardingRouter } from './modules/boarding/boarding.routes';
import { transportRouter } from './modules/transport/transport.routes';
import { medicalRouter } from './modules/medical/medical.routes';
import { disciplineRouter } from './modules/discipline/discipline.routes';
import { timetableRouter } from './modules/timetable/timetable.routes';
import { communicationRouter } from './modules/communication/communication.routes';
import { phase3Router } from './modules/phase3/phase3.routes';
import { websiteRouter } from './modules/website/contact.routes';
import { guardiansRouter } from './modules/guardians/guardians.routes';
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
  router.use('/mpesa', mpesaRouter);
  router.use('/public', websiteRouter);

  // authenticated
  router.use('/me', authed, meRouter);
  router.use('/users', ...guarded, usersRouter);
  router.use('/roles', ...guarded, rolesRouter);
  router.use('/permissions', ...guarded, permissionsRouter);
  router.use('/audit-logs', ...guarded, auditLogsRouter);
  router.use('/students', ...guarded, studentsRouter);
  router.use('/', ...guarded, staffRouter);
  router.use('/attendance', ...guarded, attendanceRouter);
  router.use('/', ...guarded, assessmentsRouter);
  router.use('/report-forms', ...guarded, reportFormsRouter);
  router.use('/guardians', ...guarded, guardiansRouter);
  router.use('/', ...guarded, feesRouter);
  router.use('/', ...guarded, expensesRouter);
  router.use('/finance-reports', ...guarded, financeReportsRouter);
  router.use('/reports/finance', ...guarded, financeReportsRouter);
  router.use('/parent', ...guarded, parentRouter);
  router.use('/library', ...guarded, libraryRouter);
  router.use('/inventory', ...guarded, inventoryRouter);
  router.use('/boarding', ...guarded, boardingRouter);
  router.use('/transport', ...guarded, transportRouter);
  router.use('/', ...guarded, medicalRouter);
  router.use('/discipline', ...guarded, disciplineRouter);
  router.use('/timetable', ...guarded, timetableRouter);
  router.use('/', ...guarded, communicationRouter);
  router.use('/', ...guarded, phase3Router);
  router.use('/', ...guarded, academicsRouter);
  // TODO: mount each new module here as it is built (see docs/BUILD-GUIDE.md "Add a module")

  return router;
}

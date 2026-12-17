import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import type { PermissionKey } from '@hsms/shared';
import { NAV } from '../experiences/nav';

/**
 * Route table for the authenticated app. Pages are lazy-loaded per family so each role downloads only its own code
 * (performance budget in docs/design/DESIGN-SYSTEM.md §8). Permissions come from NAV where the page is a menu item.
 */
export interface AppRoute {
  path: string;
  component: LazyExoticComponent<ComponentType>;
  anyOf: PermissionKey[];
}

const navPerms = (to: string): PermissionKey[] => NAV.find((n) => n.to === to)?.anyOf ?? [];
const r = (
  path: string,
  component: AppRoute['component'],
  anyOf: PermissionKey[] = navPerms(path),
): AppRoute => ({ path, component, anyOf });

export const ROUTES: AppRoute[] = [
  r(
    '/learners',
    lazy(() => import('../features/learners/LearnersPage')),
  ),
  r(
    '/attendance',
    lazy(() => import('../families/academic/pages/AttendancePage')),
  ),
  r(
    '/assessment',
    lazy(() => import('../families/academic/pages/AssessmentPage')),
  ),
  r(
    '/progress',
    lazy(() => import('../families/academic/pages/ProgressPage')),
  ),
  r(
    '/report-forms',
    lazy(() => import('../families/academic/pages/ReportFormsPage')),
  ),
  r(
    '/approvals',
    lazy(() => import('../families/oversight/pages/ApprovalsPage')),
  ),
  r(
    '/discipline',
    lazy(() => import('../families/oversight/pages/DisciplinePage')),
  ),
  r(
    '/finance',
    lazy(() => import('../families/desk/pages/FinancePage')),
  ),
  r(
    '/admissions',
    lazy(() => import('../families/desk/pages/AdmissionsPage')),
  ),
  r(
    '/library',
    lazy(() =>
      import('../families/desk/pages/CataloguePage').then((m) => ({ default: m.LibraryPage })),
    ),
  ),
  r(
    '/inventory',
    lazy(() =>
      import('../families/desk/pages/CataloguePage').then((m) => ({ default: m.InventoryPage })),
    ),
  ),
  r(
    '/transport',
    lazy(() =>
      import('../families/desk/pages/CataloguePage').then((m) => ({ default: m.TransportPage })),
    ),
  ),
  r(
    '/boarding',
    lazy(() => import('../families/welfare/pages/BoardingPage')),
  ),
  r(
    '/medical',
    lazy(() => import('../families/welfare/pages/MedicalPage')),
  ),
  r(
    '/communication',
    lazy(() => import('../features/communication/CommunicationPage')),
  ),
  r(
    '/website',
    lazy(() => import('../families/studio/pages/WebsitePage')),
  ),
  r(
    '/settings/users',
    lazy(() => import('../families/console/pages/Users')),
  ),
  r(
    '/settings/roles',
    lazy(() => import('../families/console/pages/Roles')),
  ),
  r(
    '/settings/audit-log',
    lazy(() => import('../families/console/pages/AuditLog')),
  ),
  r(
    '/settings/system',
    lazy(() => import('../families/console/pages/SystemPage')),
  ),
  // family portal (mobile shell)
  r(
    '/results',
    lazy(() => import('../families/family/pages/ResultsPage')),
    ['results.view'],
  ),
  r(
    '/fees',
    lazy(() => import('../families/family/pages/FeesPage')),
    ['fees.view'],
  ),
  r(
    '/messages',
    lazy(() => import('../families/family/pages/MessagesPage')),
    ['messages.view'],
  ),
  r(
    '/assignments',
    lazy(() => import('../families/family/pages/AssignmentsPage')),
    ['assignments.view'],
  ),
  r(
    '/more',
    lazy(() => import('../families/family/pages/MorePage')),
    [],
  ),
];

export const ROUTE_PATHS = ROUTES.map((x) => x.path);

import type { PermissionKey } from '@hsms/shared';

export interface NavItem {
  label: string;
  to: string;
  /** Item is shown if the user has ANY of these permissions. Empty = always shown. */
  anyOf: PermissionKey[];
  /** Sidebar group heading. Undefined items render before any group heading. */
  section?: string;
  /** Icon key understood by the shell (see shells/AppShell.tsx icon map). */
  icon?: string;
}

/**
 * Sidebar from docs/UI-UX-SPECIFICATION.md §3 — grows as modules are built.
 * Academic Workspace items live under `/academics/*` (see
 * docs/design/ACADEMIC-WORKSPACE.md). Legacy top-level paths
 * (`/assessment`, `/attendance`, `/report-forms`, `/timetable`) redirect
 * in app/App.tsx so old bookmarks keep working.
 */
export const NAV: NavItem[] = [
  { label: 'Dashboard', to: '/', anyOf: [], icon: 'dashboard' },
  { label: 'Learners', to: '/learners', anyOf: ['students.view'], section: 'Academics', icon: 'learners' },
  {
    label: 'Academic home',
    to: '/academics',
    anyOf: ['academic.view', 'curriculum.view', 'assessments.view', 'assessment_results.view'],
    section: 'Academics',
    icon: 'academic-home',
  },
  {
    label: 'Assessments',
    to: '/academics/assessments',
    anyOf: ['assessments.view', 'assessment_results.view', 'assessment_results.create'],
    section: 'Academics',
    icon: 'assessments',
  },
  {
    label: 'Review queue',
    to: '/academics/review',
    anyOf: ['assessment_results.review'],
    section: 'Academics',
    icon: 'review',
  },
  {
    label: 'Attendance',
    to: '/academics/attendance',
    anyOf: ['attendance.view'],
    section: 'Academics',
    icon: 'attendance',
  },
  {
    label: 'Progress',
    to: '/academics/progress',
    anyOf: ['progress.view', 'competencies.view'],
    section: 'Academics',
    icon: 'progress',
  },
  {
    label: 'Report forms',
    to: '/academics/report-forms',
    anyOf: ['report_forms.view'],
    section: 'Academics',
    icon: 'report-forms',
  },
  {
    label: 'Timetable',
    to: '/academics/timetable',
    anyOf: ['timetable.view'],
    section: 'Academics',
    icon: 'timetable',
  },
  {
    label: 'Academic setup',
    to: '/academics/setup',
    anyOf: ['academic.view', 'classes.view', 'subjects.view', 'curriculum.view', 'rating_scales.view'],
    section: 'Academics',
    icon: 'setup',
  },
  { label: 'Finance', to: '/finance', anyOf: ['fees.view', 'payments.view'], section: 'School', icon: 'finance' },
  { label: 'Admissions', to: '/admissions', anyOf: ['applications.view'], section: 'School', icon: 'admissions' },
  {
    label: 'Communication',
    to: '/communication',
    anyOf: ['announcements.view', 'messages.view'],
    section: 'School',
    icon: 'communication',
  },
  { label: 'Website', to: '/website', anyOf: ['website.view'], section: 'School', icon: 'website' },
  { label: 'Users', to: '/settings/users', anyOf: ['users.view'], section: 'Administration', icon: 'users' },
  { label: 'Roles', to: '/settings/roles', anyOf: ['roles.view'], section: 'Administration', icon: 'roles' },
  { label: 'Audit log', to: '/settings/audit-log', anyOf: ['audit_logs.view'], section: 'Administration', icon: 'audit' },
];

export function visibleNav(permissions: Record<string, string[]>): NavItem[] {
  return NAV.filter(
    (i) => i.anyOf.length === 0 || i.anyOf.some((p) => (permissions[p]?.length ?? 0) > 0),
  );
}

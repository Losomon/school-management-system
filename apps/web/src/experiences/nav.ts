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
  { label: 'Schools', to: '/admin/schools', anyOf: [], section: 'Administration', icon: 'schools' },
  { label: 'System config', to: '/admin/system-config', anyOf: [], section: 'Administration', icon: 'settings' },
  { label: 'Academic config', to: '/admin/academic-config', anyOf: [], section: 'Administration', icon: 'setup' },
  { label: 'System monitoring', to: '/admin/monitoring', anyOf: [], section: 'Administration', icon: 'health' },
  { label: 'Security & access', to: '/admin/security', anyOf: [], section: 'Administration', icon: 'shield' },
  { label: 'Notifications', to: '/admin/notifications', anyOf: [], section: 'Administration', icon: 'notifications' },
  { label: 'Reports', to: '/admin/reports', anyOf: [], section: 'Administration', icon: 'reports' },
  { label: 'Integrations', to: '/admin/integrations', anyOf: [], section: 'Administration', icon: 'integrations' },
  { label: 'System settings', to: '/admin/system-settings', anyOf: [], section: 'Administration', icon: 'settings' },
  { label: 'Students', to: '/students', anyOf: [], section: 'School', icon: 'learners' },
  { label: 'Staff', to: '/school/staff', anyOf: [], section: 'School', icon: 'users' },
  { label: 'Classes & streams', to: '/school/classes', anyOf: [], section: 'School', icon: 'setup' },
  { label: 'Academic structure', to: '/school/academic-structure', anyOf: [], section: 'School', icon: 'academic-home' },
  { label: 'Departments', to: '/school/departments', anyOf: [], section: 'School', icon: 'setup' },
  { label: 'Attendance', to: '/academics/attendance', anyOf: [], section: 'School', icon: 'attendance' },
  { label: 'Finance overview', to: '/finance', anyOf: [], section: 'School', icon: 'finance' },
  { label: 'School services', to: '/school/services', anyOf: [], section: 'School', icon: 'services' },
  { label: 'Announcements', to: '/communication', anyOf: [], section: 'School', icon: 'communication' },
  { label: 'Reports', to: '/school/reports', anyOf: [], section: 'School', icon: 'reports' },
  { label: 'User accounts', to: '/settings/users', anyOf: [], section: 'School', icon: 'users' },
  { label: 'Executive overview', to: '/principal', anyOf: [], section: 'Executive', icon: 'dashboard' },
  { label: 'Academic performance', to: '/principal/academic-performance', anyOf: [], section: 'Executive', icon: 'progress' },
  { label: 'Student attendance', to: '/principal/attendance', anyOf: [], section: 'Executive', icon: 'attendance' },
  { label: 'Staff overview', to: '/principal/staff', anyOf: [], section: 'Executive', icon: 'users' },
  { label: 'Discipline', to: '/principal/discipline', anyOf: [], section: 'Executive', icon: 'shield' },
  { label: 'Finance reports', to: '/principal/finance', anyOf: [], section: 'Executive', icon: 'finance' },
  { label: 'School reports', to: '/principal/reports', anyOf: [], section: 'Executive', icon: 'reports' },
  { label: 'Announcements', to: '/communication', anyOf: [], section: 'Executive', icon: 'communication' },
  { label: 'Approvals', to: '/principal/approvals', anyOf: [], section: 'Executive', icon: 'review' },
  { label: 'Dashboard', to: '/deputy', anyOf: [], section: 'Deputy', icon: 'dashboard' },
  { label: 'Academic oversight', to: '/deputy/academic-oversight', anyOf: [], section: 'Deputy', icon: 'progress' },
  { label: 'Student attendance', to: '/deputy/attendance', anyOf: [], section: 'Deputy', icon: 'attendance' },
  { label: 'Discipline management', to: '/deputy/discipline', anyOf: [], section: 'Deputy', icon: 'shield' },
  { label: 'Class & teacher overview', to: '/deputy/classes', anyOf: [], section: 'Deputy', icon: 'setup' },
  { label: 'School activities', to: '/deputy/activities', anyOf: [], section: 'Deputy', icon: 'calendar' },
  { label: 'Announcements', to: '/communication', anyOf: [], section: 'Deputy', icon: 'communication' },
  { label: 'Reports', to: '/deputy/reports', anyOf: [], section: 'Deputy', icon: 'reports' },
  { label: 'Academic dashboard', to: '/academic-admin', anyOf: [], section: 'Academic Admin', icon: 'academic-home' },
  { label: 'Academic years & terms', to: '/academic-admin/years', anyOf: [], section: 'Academic Admin', icon: 'calendar' },
  { label: 'Classes & streams', to: '/academic-admin/classes', anyOf: [], section: 'Academic Admin', icon: 'setup' },
  { label: 'Subjects', to: '/academic-admin/subjects', anyOf: [], section: 'Academic Admin', icon: 'subjects' },
  { label: 'Curriculum', to: '/academic-admin/curriculum', anyOf: [], section: 'Academic Admin', icon: 'curriculum' },
  { label: 'Learning areas', to: '/academic-admin/learning-areas', anyOf: [], section: 'Academic Admin', icon: 'learning' },
  { label: 'Assessment config', to: '/academic-admin/assessment-config', anyOf: [], section: 'Academic Admin', icon: 'setup' },
  { label: 'Assessment management', to: '/academic-admin/assessments', anyOf: [], section: 'Academic Admin', icon: 'assessments' },
  { label: 'Assessment monitoring', to: '/academic-admin/monitoring', anyOf: [], section: 'Academic Admin', icon: 'review' },
  { label: 'Report forms', to: '/academics/report-forms', anyOf: [], section: 'Academic Admin', icon: 'report-forms' },
  { label: 'Academic reports', to: '/academic-admin/reports', anyOf: [], section: 'Academic Admin', icon: 'reports' },
  { label: 'Teacher allocation', to: '/academic-admin/allocations', anyOf: [], section: 'Academic Admin', icon: 'users' },
  { label: 'Department dashboard', to: '/hod', anyOf: [], section: 'HOD', icon: 'dashboard' },
  { label: 'Department subjects', to: '/hod/subjects', anyOf: [], section: 'HOD', icon: 'subjects' },
  { label: 'Teachers', to: '/hod/teachers', anyOf: [], section: 'HOD', icon: 'users' },
  { label: 'Class performance', to: '/hod/class-performance', anyOf: [], section: 'HOD', icon: 'progress' },
  { label: 'Assessment monitoring', to: '/hod/assessment-monitoring', anyOf: [], section: 'HOD', icon: 'review' },
  { label: 'Curriculum coverage', to: '/hod/curriculum-coverage', anyOf: [], section: 'HOD', icon: 'curriculum' },
  { label: 'Marks & results', to: '/hod/marks', anyOf: [], section: 'HOD', icon: 'assessments' },
  { label: 'Department reports', to: '/hod/reports', anyOf: [], section: 'HOD', icon: 'reports' },
  { label: 'Class dashboard', to: '/class-teacher', anyOf: [], section: 'Class Teacher', icon: 'dashboard' },
  { label: 'My class', to: '/class-teacher/my-class', anyOf: [], section: 'Class Teacher', icon: 'learners' },
  { label: 'Student directory', to: '/class-teacher/students', anyOf: [], section: 'Class Teacher', icon: 'learners' },
  { label: 'Class attendance', to: '/class-teacher/attendance', anyOf: [], section: 'Class Teacher', icon: 'attendance' },
  { label: 'Academic performance', to: '/class-teacher/performance', anyOf: [], section: 'Class Teacher', icon: 'progress' },
  { label: 'Student progress', to: '/class-teacher/progress', anyOf: [], section: 'Class Teacher', icon: 'progress' },
  { label: 'Discipline', to: '/class-teacher/discipline', anyOf: [], section: 'Class Teacher', icon: 'shield' },
  { label: 'Parent / guardian info', to: '/class-teacher/guardians', anyOf: [], section: 'Class Teacher', icon: 'users' },
  { label: 'Class announcements', to: '/communication', anyOf: [], section: 'Class Teacher', icon: 'communication' },
  { label: 'Class reports', to: '/class-teacher/reports', anyOf: [], section: 'Class Teacher', icon: 'reports' },
];

export function visibleNav(permissions: Record<string, string[]>): NavItem[] {
  return NAV.filter(
    (i) => i.anyOf.length === 0 || i.anyOf.some((p) => (permissions[p]?.length ?? 0) > 0),
  );
}

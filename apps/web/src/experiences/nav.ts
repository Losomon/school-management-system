import type { PermissionKey } from '@hsms/shared';

export interface NavItem {
  label: string;
  to: string;
  /** Item is shown if the user has ANY of these permissions. Empty = always shown. */
  anyOf: PermissionKey[];
}

/** Staff sidebar (docs/design/FAMILIES.md). Visibility follows PERMISSIONS, not role names, so custom roles work. */
export const NAV: NavItem[] = [
  { label: 'Home', to: '/', anyOf: [] },
  { label: 'Learners', to: '/learners', anyOf: ['students.view'] },
  { label: 'Attendance', to: '/attendance', anyOf: ['attendance.create', 'attendance.view'] },
  {
    label: 'Assessment',
    to: '/assessment',
    anyOf: ['assessment_results.create', 'assessment_results.review'],
  },
  { label: 'Progress', to: '/progress', anyOf: ['progress.view'] },
  { label: 'Report forms', to: '/report-forms', anyOf: ['report_forms.view'] },
  {
    label: 'Approvals',
    to: '/approvals',
    anyOf: [
      'report_forms.approve',
      'expenses.approve',
      'adjustments.approve',
      'assessment_results.unlock',
    ],
  },
  { label: 'Finance', to: '/finance', anyOf: ['payments.create', 'fees.view'] },
  { label: 'Admissions', to: '/admissions', anyOf: ['applications.view'] },
  { label: 'Library', to: '/library', anyOf: ['books.view'] },
  { label: 'Inventory', to: '/inventory', anyOf: ['inventory.view'] },
  { label: 'Transport', to: '/transport', anyOf: ['routes.view'] },
  { label: 'Boarding', to: '/boarding', anyOf: ['dormitories.view', 'boarding_attendance.view'] },
  { label: 'Medical', to: '/medical', anyOf: ['medical.view'] },
  { label: 'Discipline', to: '/discipline', anyOf: ['discipline.view'] },
  {
    label: 'Communication',
    to: '/communication',
    anyOf: ['announcements.create', 'announcements.publish'],
  },
  { label: 'Website', to: '/website', anyOf: ['website.view'] },
  { label: 'Users', to: '/settings/users', anyOf: ['users.view'] },
  { label: 'Roles', to: '/settings/roles', anyOf: ['roles.view'] },
  { label: 'Audit log', to: '/settings/audit-log', anyOf: ['audit_logs.view'] },
  { label: 'System', to: '/settings/system', anyOf: ['backups.view', 'settings.view'] },
];

/** Parent and learner bottom navigation (mobile shell); items follow permissions like the staff menu. */
export const MOBILE_NAV: { label: string; to: string; icon: string; anyOf: PermissionKey[] }[] = [
  { label: 'Home', to: '/', icon: '⌂', anyOf: [] },
  { label: 'Results', to: '/results', icon: '▤', anyOf: ['results.view'] },
  { label: 'Fees', to: '/fees', icon: '₭', anyOf: ['fees.view'] },
  { label: 'Messages', to: '/messages', icon: '✉', anyOf: ['messages.view'] },
  { label: 'More', to: '/more', icon: '⋯', anyOf: [] },
];

export function visibleMobileNav(permissions: Record<string, string[]>) {
  return MOBILE_NAV.filter(
    (i) => i.anyOf.length === 0 || i.anyOf.some((p) => (permissions[p]?.length ?? 0) > 0),
  );
}

export function visibleNav(permissions: Record<string, string[]>): NavItem[] {
  return NAV.filter(
    (i) => i.anyOf.length === 0 || i.anyOf.some((p) => (permissions[p]?.length ?? 0) > 0),
  );
}

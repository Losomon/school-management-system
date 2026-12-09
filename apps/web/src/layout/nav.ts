import type { PermissionKey } from '@hsms/shared';
import type { ReactNode } from 'react';

export interface NavItem {
  label: string;
  to: string;
  icon?: ReactNode;
  /** Item is shown if the user has ANY of these permissions. Empty = always shown. */
  anyOf: PermissionKey[];
  children?: NavItem[];
}

/** Sidebar from docs/UI-UX-SPECIFICATION.md §3 — grows as modules are built. */
export const NAV: NavItem[] = [
  { label: 'Dashboard', to: '/', icon: null, anyOf: [] },
  { label: 'Learners', to: '/learners', icon: null, anyOf: ['students.view'] },
  { label: 'Academics', to: '/academics', icon: null, anyOf: ['academic.view', 'curriculum.view'] },
  {
    label: 'Assessment',
    to: '/assessment',
    icon: null,
    anyOf: ['assessment_results.view', 'assessments.view'],
  },
  { label: 'Attendance', to: '/attendance', icon: null, anyOf: ['attendance.view'] },
  { label: 'Report forms', to: '/report-forms', icon: null, anyOf: ['report_forms.view'] },
  { label: 'Finance', to: '/finance', icon: null, anyOf: ['fees.view', 'payments.view'] },
  { label: 'Admissions', to: '/admissions', icon: null, anyOf: ['applications.view'] },
  { label: 'Assignments', to: '/assignments', icon: null, anyOf: ['assignments.view'] },
  { label: 'Calendar', to: '/calendar', icon: null, anyOf: ['calendar.view'] },
  { label: 'Curriculum', to: '/curriculum', icon: null, anyOf: ['curriculum.view'] },
  { label: 'Documents', to: '/documents', icon: null, anyOf: ['documents.view'] },
  { label: 'Guardians', to: '/guardians', icon: null, anyOf: ['guardians.view'] },
  { label: 'Houses', to: '/houses', icon: null, anyOf: ['houses.award'] },
  { label: 'Communication', to: '/communication', icon: null, anyOf: ['announcements.view', 'messages.view'] },
  { label: 'Website', to: '/website', icon: null, anyOf: ['website.view'] },
  { label: 'Users', to: '/settings/users', icon: null, anyOf: ['users.view'] },
  { label: 'Roles', to: '/settings/roles', icon: null, anyOf: ['roles.view'] },
  { label: 'Audit log', to: '/settings/audit-log', icon: null, anyOf: ['audit_logs.view'] },
];

export function visibleNav(permissions: Record<string, string[]>): NavItem[] {
  const filterItems = (items: NavItem[]): NavItem[] => {
    return items
      .filter((item) => {
        if (item.anyOf.length === 0) return true;
        return item.anyOf.some((p) => (permissions[p]?.length ?? 0) > 0);
      })
      .map((item) => {
        if (item.children) {
          const filteredChildren = filterItems(item.children);
          return { ...item, children: filteredChildren.length > 0 ? filteredChildren : undefined };
        }
        return item;
      })
      .filter((item) => !item.children || item.children.length > 0);
  };

  return filterItems(NAV);
}

export function getNavItemIcon(label: string): ReactNode {
  return null;
}

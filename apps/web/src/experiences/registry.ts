import type { RoleId } from '@hsms/shared';

/**
 * The 19 authenticated experiences (docs/design/EXPERIENCE-MAP.md).
 * They are built from 7 reusable interface FAMILIES and 2 SHELLS — not 19 separate apps.
 * The 2 public surfaces (school website, online admissions) live in apps/site.
 */
export type FamilyId =
  | 'console' //   administration tables, settings, audit
  | 'oversight' //  principal / deputy: dashboards, approvals, analytics
  | 'academic' //   CBC workspace: planning, entry grids, review, reports
  | 'desk' //       records & transactions: ledgers, pipelines, catalogues
  | 'welfare' //    sensitive care records: boarding, medical
  | 'family' //     mobile-first parent and learner portal
  | 'studio'; //    content editing for the public website

export type ShellId = 'app' | 'mobile';

export interface QuickAction {
  label: string;
  to: string;
}

export interface Experience {
  id: string;
  label: string;
  /** Role IDs that land in this experience (CBC_COORDINATOR shares Academic Admin's). */
  roles: RoleId[];
  family: FamilyId;
  shell: ShellId;
  /** Route shown after login */
  home: string;
  /** Primary device the design is optimised for */
  device: 'desktop' | 'mobile' | 'both';
  /** Dashboard widget ids to build for this experience (see docs/design/FAMILIES.md) */
  widgets: string[];
  quickActions: QuickAction[];
}

/** Order = priority when one user holds several roles. */
export const EXPERIENCES: Experience[] = [
  {
    id: 'principal',
    label: 'Principal',
    roles: ['PRINCIPAL'],
    family: 'oversight',
    shell: 'app',
    home: '/',
    device: 'both',
    widgets: [
      'enrolment',
      'attendance-today',
      'fee-collection',
      'learners-needing-support',
      'approvals-queue',
      'recent-activity',
    ],
    quickActions: [
      { label: 'Approve report forms', to: '/report-forms' },
      { label: 'Post announcement', to: '/communication' },
    ],
  },
  {
    id: 'deputy-principal',
    label: 'Deputy Principal',
    roles: ['DEPUTY_PRINCIPAL'],
    family: 'oversight',
    shell: 'app',
    home: '/',
    device: 'both',
    widgets: [
      'attendance-exceptions',
      'assessment-completion',
      'discipline-open',
      'unlock-requests',
      'staff-cover',
    ],
    quickActions: [
      { label: 'Attendance', to: '/attendance' },
      { label: 'Discipline', to: '/discipline' },
    ],
  },
  {
    id: 'super-admin',
    label: 'Super Administrator',
    roles: ['SUPER_ADMIN'],
    family: 'console',
    shell: 'app',
    home: '/',
    device: 'desktop',
    widgets: ['system-health', 'users-summary', 'security-events', 'backups'],
    quickActions: [
      { label: 'Add user', to: '/settings/users' },
      { label: 'Audit log', to: '/settings/audit-log' },
    ],
  },
  {
    id: 'school-admin',
    label: 'School Administrator',
    roles: ['SCHOOL_ADMIN'],
    family: 'console',
    shell: 'app',
    home: '/',
    device: 'desktop',
    widgets: ['enrolment', 'staff-summary', 'calendar-upcoming', 'announcements'],
    quickActions: [
      { label: 'Learners', to: '/learners' },
      { label: 'Announcements', to: '/communication' },
    ],
  },
  {
    id: 'ict-admin',
    label: 'ICT Administrator',
    roles: ['ICT_ADMIN'],
    family: 'console',
    shell: 'app',
    home: '/',
    device: 'desktop',
    widgets: ['system-health', 'integrations', 'support-requests'],
    quickActions: [{ label: 'Users', to: '/settings/users' }],
  },
  {
    id: 'academic-office',
    label: 'Academic Admin / CBC Coordinator',
    roles: ['ACADEMIC_ADMIN', 'CBC_COORDINATOR'],
    family: 'academic',
    shell: 'app',
    home: '/',
    device: 'desktop',
    widgets: [
      'assessment-completion',
      'review-queue',
      'level-distribution',
      'learners-needing-support',
      'unlock-requests',
    ],
    quickActions: [
      { label: 'Review queue', to: '/assessment' },
      { label: 'Report forms', to: '/report-forms' },
    ],
  },
  {
    id: 'hod',
    label: 'Head of Department',
    roles: ['HOD'],
    family: 'academic',
    shell: 'app',
    home: '/',
    device: 'desktop',
    widgets: ['department-completion', 'subject-performance', 'teacher-submissions'],
    quickActions: [{ label: 'Review submissions', to: '/assessment' }],
  },
  {
    id: 'class-teacher',
    label: 'Class Teacher',
    roles: ['CLASS_TEACHER'],
    family: 'academic',
    shell: 'app',
    home: '/',
    device: 'both',
    widgets: [
      'my-timetable',
      'class-attendance',
      'class-progress',
      'report-form-checklist',
      'parent-messages',
    ],
    quickActions: [
      { label: 'Take attendance', to: '/attendance' },
      { label: 'Class remarks', to: '/report-forms' },
    ],
  },
  {
    id: 'teacher',
    label: 'Teacher',
    roles: ['TEACHER'],
    family: 'academic',
    shell: 'app',
    home: '/',
    device: 'both',
    widgets: ['my-timetable', 'attendance-pending', 'assessments-due', 'returned-for-correction'],
    quickActions: [
      { label: 'Take attendance', to: '/attendance' },
      { label: 'Record assessment', to: '/assessment' },
    ],
  },
  {
    id: 'accountant',
    label: 'Accountant / Bursar',
    roles: ['ACCOUNTANT'],
    family: 'desk',
    shell: 'app',
    home: '/',
    device: 'desktop',
    widgets: [
      'collections-today',
      'outstanding-fees',
      'defaulters',
      'unallocated-payments',
      'waivers-pending',
    ],
    quickActions: [{ label: 'Record payment', to: '/finance' }],
  },
  {
    id: 'admissions-officer',
    label: 'Admissions Officer',
    roles: ['ADMISSIONS_OFFICER'],
    family: 'desk',
    shell: 'app',
    home: '/',
    device: 'desktop',
    widgets: ['application-pipeline', 'intake-capacity', 'interviews-this-week', 'offers-awaiting'],
    quickActions: [{ label: 'Applications', to: '/admissions' }],
  },
  {
    id: 'librarian',
    label: 'Librarian',
    roles: ['LIBRARIAN'],
    family: 'desk',
    shell: 'app',
    home: '/',
    device: 'both',
    widgets: ['loans-today', 'overdue', 'popular-titles'],
    quickActions: [{ label: 'Issue book', to: '/library' }],
  },
  {
    id: 'transport-admin',
    label: 'Transport Administrator',
    roles: ['TRANSPORT_ADMIN'],
    family: 'desk',
    shell: 'app',
    home: '/',
    device: 'desktop',
    widgets: ['routes-today', 'vehicle-status', 'licence-expiry'],
    quickActions: [{ label: 'Routes', to: '/transport' }],
  },
  {
    id: 'inventory-officer',
    label: 'Inventory Officer',
    roles: ['INVENTORY_OFFICER'],
    family: 'desk',
    shell: 'app',
    home: '/',
    device: 'both',
    widgets: ['low-stock', 'assets-needing-maintenance', 'recent-movements'],
    quickActions: [{ label: 'Record stock movement', to: '/inventory' }],
  },
  {
    id: 'boarding-admin',
    label: 'Boarding Administrator',
    roles: ['BOARDING_ADMIN'],
    family: 'welfare',
    shell: 'app',
    home: '/',
    device: 'both',
    widgets: ['roll-call-tonight', 'exeats-pending', 'bed-occupancy', 'welfare-alerts'],
    quickActions: [{ label: 'Roll call', to: '/boarding' }],
  },
  {
    id: 'medical-staff',
    label: 'Medical Staff',
    roles: ['MEDICAL_STAFF'],
    family: 'welfare',
    shell: 'app',
    home: '/',
    device: 'both',
    widgets: ['visits-today', 'follow-ups', 'allergy-alerts'],
    quickActions: [{ label: 'Record visit', to: '/medical' }],
  },
  {
    id: 'website-editor',
    label: 'Website Editor',
    roles: ['WEBSITE_EDITOR'],
    family: 'studio',
    shell: 'app',
    home: '/',
    device: 'desktop',
    widgets: ['drafts', 'scheduled', 'contact-inbox'],
    quickActions: [{ label: 'New post', to: '/website' }],
  },
  {
    id: 'parent',
    label: 'Parent / Guardian',
    roles: ['PARENT'],
    family: 'family',
    shell: 'mobile',
    home: '/',
    device: 'mobile',
    widgets: [
      'child-switcher',
      'latest-report',
      'attendance-summary',
      'fee-balance',
      'announcements',
    ],
    quickActions: [{ label: 'Contact school', to: '/messages' }],
  },
  {
    id: 'student',
    label: 'Learner',
    roles: ['STUDENT'],
    family: 'family',
    shell: 'mobile',
    home: '/',
    device: 'mobile',
    widgets: ['my-timetable', 'my-progress', 'assignments-due', 'announcements'],
    quickActions: [{ label: 'My assignments', to: '/assignments' }],
  },
];

/** GUEST is the public visitor: served by apps/site, not by this app. */
export const PUBLIC_ROLES: RoleId[] = ['GUEST'];

export function experienceForRole(role: string): Experience | undefined {
  return EXPERIENCES.find((e) => e.roles.includes(role as RoleId));
}

/**
 * Picks the experience for a signed-in user. `primary` follows registry order (priority);
 * `available` lists every matching experience so the UI can offer a "View as" switcher.
 * Roles in the SAME family should merge menus rather than force a switch (e.g. Teacher + Class Teacher + HOD).
 */
export function resolveExperience(roles: string[]) {
  const available = EXPERIENCES.filter((e) => e.roles.some((r) => roles.includes(r)));
  const primary = available[0] ?? null;
  const families = [...new Set(available.map((e) => e.family))];
  return { primary, available, families, needsSwitcher: families.length > 1 };
}

export const ALL_FAMILIES: FamilyId[] = [
  'console',
  'oversight',
  'academic',
  'desk',
  'welfare',
  'family',
  'studio',
];

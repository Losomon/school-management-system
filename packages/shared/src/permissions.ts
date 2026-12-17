import type { RoleId } from './roles';
import type { Scope } from './scopes';

/**
 * Permission keys use `resource.action` (docs/PERMISSIONS.md).
 * NOTE: the API spec still says `.read`; the permissions doc says `.view`. This code follows PERMISSIONS.md.
 * See docs/BUILD-GUIDE.md "Known inconsistencies".
 */
const CRUD = ['view', 'create', 'update', 'delete'] as const;

const R = {
  students: [...CRUD, 'export', 'approve', 'transfer'],
  academic: [...CRUD],
  classes: [...CRUD],
  subjects: [...CRUD],
  pathways: [...CRUD],
  attendance: ['view', 'create', 'update', 'export'],
  assessments: [...CRUD],
  marks: ['view', 'create', 'update', 'export'],
  results: ['view', 'publish', 'export'],
  fees: [...CRUD],
  payments: ['view', 'create', 'update', 'reverse'],
  adjustments: ['view', 'create', 'approve'], // waivers, bursaries, scholarships
  receipts: ['view', 'create', 'export'],
  finance_reports: ['view', 'export'],
  announcements: [...CRUD, 'publish'],
  messages: ['view', 'create'],
  notifications: ['view', 'send'],
  books: [...CRUD],
  loans: ['view', 'create', 'update'],
  fines: ['view', 'create', 'update'],
  dormitories: [...CRUD],
  rooms: ['view', 'create', 'update'],
  beds: ['view', 'create', 'update'],
  boarding_attendance: ['view', 'create', 'update'],
  medical: ['view', 'create', 'update', 'export', 'breakglass'], // breakglass: audited emergency access with a reason
  discipline: [...CRUD, 'export'],
  vehicles: [...CRUD],
  drivers: ['view', 'create', 'update'],
  routes: [...CRUD],
  inventory: [...CRUD, 'export'],
  guardians: [...CRUD],
  staff: [...CRUD, 'export'],
  timetable: [...CRUD],
  assignments: [...CRUD, 'submit', 'grade'],
  calendar: [...CRUD],
  documents: ['view', 'create', 'delete'],
  houses: [...CRUD, 'award'],
  exeats: ['view', 'create', 'approve'],
  dashboard: ['view'],
  reports: ['view', 'export'],
  backups: ['view', 'create'],
  users: [...CRUD],
  roles: [...CRUD],
  permissions: ['view', 'update'],
  settings: ['view', 'update'],
  audit_logs: ['view'],
  // ---- CBC additions (proposed; add to docs/PERMISSIONS.md) ----
  curriculum: [...CRUD], // learning areas, strands, outcomes
  rating_scales: [...CRUD], // performance levels, score bands, rubrics
  assessment_results: ['view', 'create', 'update', 'submit', 'review', 'lock', 'unlock'],
  competencies: ['view', 'rate'],
  report_forms: ['view', 'create', 'approve', 'publish', 'export'],
  progress: ['view'],
  // ---- Principal's brief additions ----
  applications: ['view', 'review', 'decide', 'convert'],
  expenses: [...CRUD, 'approve'],
  budgets: [...CRUD],
  website: ['view', 'update', 'publish'],
  contact_messages: ['view', 'update'],
} as const satisfies Record<string, readonly string[]>;

type Resources = typeof R;
export type PermissionKey = {
  [K in keyof Resources]: `${K & string}.${Resources[K][number]}`;
}[keyof Resources];

export const PERMISSIONS: PermissionKey[] = Object.entries(R).flatMap(([resource, actions]) =>
  (actions as readonly string[]).map((a) => `${resource}.${a}` as PermissionKey),
);

export interface Grant {
  permission: PermissionKey;
  scope: Scope;
}

const grant = (scope: Scope, ...permissions: PermissionKey[]): Grant[] =>
  permissions.map((permission) => ({ permission, scope }));

/** Everything on a resource (all its actions) */
const all = (scope: Scope, ...resources: (keyof Resources)[]): Grant[] =>
  resources.flatMap((r) =>
    (R[r] as readonly string[]).map((a) => ({ permission: `${r}.${a}` as PermissionKey, scope })),
  );

/**
 * Default role → permission seed. This is a STARTING POINT — the school must review it with the Principal.
 * Roles not listed here get no permissions until configured (deny by default).
 */
export const DEFAULT_ROLE_GRANTS: Partial<Record<RoleId, Grant[]>> = {
  // Technical control. Deliberately NO medical, finance data, or learner assessment access.
  SUPER_ADMIN: [
    ...all('SYSTEM', 'users', 'roles', 'settings', 'permissions'),
    ...grant('SYSTEM', 'backups.view', 'backups.create', 'dashboard.view'),
    ...grant('SYSTEM', 'audit_logs.view'),
  ],

  PRINCIPAL: [
    ...grant(
      'SCHOOL',
      'students.view',
      'attendance.view',
      'results.view',
      'results.publish',
      'finance_reports.view',
      'adjustments.view',
      'adjustments.approve',
      'dashboard.view',
      'reports.view',
      'discipline.view',
      'announcements.view',
      'announcements.create',
      'announcements.publish',
      'report_forms.view',
      'report_forms.approve',
      'report_forms.publish',
      'assessment_results.view',
      'assessment_results.unlock',
      'progress.view',
      'expenses.view',
      'expenses.approve',
      'applications.view',
      'audit_logs.view',
    ),
  ],

  ACADEMIC_ADMIN: [
    ...all('ACADEMIC', 'academic', 'classes', 'subjects', 'pathways', 'assessments', 'curriculum'),
    ...grant(
      'ACADEMIC',
      'students.view',
      'results.view',
      'results.publish',
      'assessment_results.view',
      'assessment_results.review',
      'assessment_results.lock',
      'assessment_results.unlock',
      'report_forms.view',
      'report_forms.create',
      'progress.view',
    ),
  ],

  CBC_COORDINATOR: [
    ...all('ACADEMIC', 'curriculum', 'rating_scales'),
    ...grant(
      'ACADEMIC',
      'assessment_results.view',
      'assessment_results.review',
      'progress.view',
      'report_forms.view',
      'results.view',
    ),
  ],

  TEACHER: [
    ...grant(
      'ASSIGNED_CLASSES',
      'students.view',
      'attendance.view',
      'attendance.create',
      'attendance.update',
    ),
    ...grant(
      'ASSIGNED_SUBJECTS',
      'assessments.view',
      'assessment_results.view',
      'assessment_results.create',
      'assessment_results.update',
      'assessment_results.submit',
      'competencies.rate',
      'progress.view',
      'assignments.view',
      'assignments.create',
      'assignments.update',
      'assignments.grade',
    ),
    ...grant('SCHOOL', 'announcements.view'),
    ...grant('SELF', 'messages.view', 'messages.create'),
  ],

  // Additive to TEACHER: whole-class view, attendance, remarks and competency ratings for the assigned class.
  CLASS_TEACHER: [
    ...grant(
      'CLASS',
      'students.view',
      'attendance.view',
      'attendance.create',
      'attendance.update',
      'assessment_results.view',
      'competencies.rate',
      'progress.view',
      'report_forms.view',
      'discipline.view',
    ),
    ...grant('SELF', 'messages.view', 'messages.create'),
  ],

  ACCOUNTANT: [
    ...all('FINANCE', 'fees', 'payments', 'receipts', 'finance_reports', 'expenses', 'budgets'),
    ...grant('FINANCE', 'adjustments.view', 'adjustments.create', 'dashboard.view'),
    ...grant('SCHOOL', 'students.view'), // minimal learner info only (name, adm no, class)
  ],

  ADMISSIONS_OFFICER: [
    ...all('SCHOOL', 'applications'),
    ...grant('SCHOOL', 'contact_messages.view', 'contact_messages.update'),
    ...grant('SCHOOL', 'students.view', 'students.create', 'students.update', 'students.transfer'),
  ],

  WEBSITE_EDITOR: [
    ...all('PUBLIC', 'website'),
    ...grant('PUBLIC', 'contact_messages.view', 'contact_messages.update'),
  ],

  SCHOOL_ADMIN: [
    ...grant(
      'SCHOOL',
      'students.view',
      'students.create',
      'students.update',
      'students.export',
      'staff.view',
      'staff.create',
      'staff.update',
      'guardians.view',
      'guardians.create',
      'guardians.update',
      'academic.view',
      'academic.create',
      'academic.update',
      'classes.view',
      'classes.create',
      'classes.update',
      'attendance.view',
      'timetable.view',
      'timetable.create',
      'timetable.update',
      'announcements.view',
      'announcements.create',
      'announcements.update',
      'announcements.publish',
      'calendar.view',
      'calendar.create',
      'calendar.update',
      'documents.view',
      'documents.create',
      'settings.view',
      'settings.update',
      'reports.view',
      'reports.export',
      'dashboard.view',
    ),
  ],

  DEPUTY_PRINCIPAL: [
    ...grant(
      'SCHOOL',
      'students.view',
      'staff.view',
      'attendance.view',
      'attendance.create',
      'attendance.update',
      'discipline.view',
      'discipline.create',
      'discipline.update',
      'discipline.export',
      'assessment_results.view',
      'assessment_results.review',
      'progress.view',
      'report_forms.view',
      'report_forms.approve',
      'timetable.view',
      'timetable.create',
      'timetable.update',
      'announcements.view',
      'announcements.create',
      'calendar.view',
      'reports.view',
      'dashboard.view',
    ),
  ],

  HOD: [
    ...grant(
      'DEPARTMENT',
      'students.view',
      'curriculum.view',
      'assessments.view',
      'assessment_results.view',
      'assessment_results.review',
      'progress.view',
      'reports.view',
    ),
    ...grant('SCHOOL', 'announcements.view'),
  ],

  LIBRARIAN: [
    ...all('LIBRARY', 'books', 'loans', 'fines'),
    ...grant('SCHOOL', 'students.view'), // name, admission number and class only (field-level limit enforced in the service)
  ],

  BOARDING_ADMIN: [
    ...all('BOARDING', 'dormitories', 'rooms', 'beds', 'boarding_attendance', 'exeats', 'houses'),
    ...grant('SCHOOL', 'students.view'),
  ],

  MEDICAL_STAFF: [
    ...grant('MEDICAL', 'medical.view', 'medical.create', 'medical.update', 'medical.export'),
    ...grant('SCHOOL', 'students.view'),
  ],

  TRANSPORT_ADMIN: [
    ...all('TRANSPORT', 'vehicles', 'drivers', 'routes'),
    ...grant('SCHOOL', 'students.view'),
  ],

  INVENTORY_OFFICER: [...all('INVENTORY', 'inventory')],

  // Technical support. No academic, finance or medical access by default (docs/USER-ROLES.md §18).
  ICT_ADMIN: [
    ...grant(
      'SYSTEM',
      'users.view',
      'users.create',
      'users.update',
      'settings.view',
      'audit_logs.view',
      'backups.view',
      'backups.create',
      'dashboard.view',
    ),
  ],

  PARENT: [
    ...grant(
      'OWN_CHILDREN',
      'students.view',
      'attendance.view',
      'results.view',
      'report_forms.view',
      'progress.view',
      'fees.view',
      'receipts.view',
      'assignments.view',
    ),
    ...grant('SCHOOL', 'announcements.view'),
    ...grant('SELF', 'messages.view', 'messages.create'),
  ],

  STUDENT: [
    ...grant(
      'SELF',
      'students.view',
      'attendance.view',
      'results.view',
      'progress.view',
      'assignments.view',
      'assignments.submit',
    ),
    ...grant('SCHOOL', 'announcements.view'),
  ],
};

/** Collapse grants into the `permission -> scopes[]` shape used by /me (and by the dev preview). */
export function grantsToPermissionMap(grants: Grant[]): Record<string, Scope[]> {
  const map: Record<string, Scope[]> = {};
  for (const g of grants) {
    const list = (map[g.permission] ??= []);
    if (!list.includes(g.scope)) list.push(g.scope);
  }
  return map;
}

/** Effective permissions for one or more roles (union), from the default seed. */
export function defaultPermissionsFor(roles: RoleId[]): Record<string, Scope[]> {
  return grantsToPermissionMap(roles.flatMap((r) => DEFAULT_ROLE_GRANTS[r] ?? []));
}

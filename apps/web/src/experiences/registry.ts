import type { RoleId } from '@hsms/shared';

export type Shell = 'app' | 'mobile';

export interface Experience {
  roles: RoleId[];
  family: string;
  shell: Shell;
  home: string;
  label: string;
  description: string;
}

export const EXPERIENCES: Experience[] = [
  // ---- Console family (staff shell) ----
  {
    roles: ['SUPER_ADMIN'],
    family: 'console',
    shell: 'app',
    home: '/',
    label: 'Super Admin Console',
    description: 'System-wide configuration: users, roles, settings, backups, audit log.',
  },
  {
    roles: ['SCHOOL_ADMIN'],
    family: 'console',
    shell: 'app',
    home: '/',
    label: 'School Admin Console',
    description: 'School-level configuration: staff, learners, classes, terms, settings.',
  },
  {
    roles: ['ICT_ADMIN'],
    family: 'console',
    shell: 'app',
    home: '/',
    label: 'ICT Admin Console',
    description: 'Technical operations: devices, network, backups, system health.',
  },

  // ---- Oversight family (staff shell) ----
  {
    roles: ['PRINCIPAL'],
    family: 'oversight',
    shell: 'app',
    home: '/',
    "label": "Principal's Office",
    description: 'School oversight: results, finance reports, approvals, announcements, discipline.',
  },
  {
    roles: ['DEPUTY_PRINCIPAL'],
    family: 'oversight',
    shell: 'app',
    home: '/',
    label: "Deputy Principal's Office",
    description: 'Deputy oversight: timetable, attendance, discipline, report approvals.',
  },

  // ---- Academic family (staff shell) ----
  {
    roles: ['ACADEMIC_ADMIN', 'CBC_COORDINATOR'],
    family: 'academic',
    shell: 'app',
    home: '/academics',
    label: 'Academic Workspace',
    description: 'Curriculum, assessment entry, review, report forms, progress.',
  },
  {
    roles: ['HOD'],
    family: 'academic',
    shell: 'app',
    home: '/academics',
    label: 'Head of Department',
    description: 'Department subjects, teacher assignments, assessment review for the department.',
  },
  {
    roles: ['TEACHER'],
    family: 'academic',
    shell: 'app',
    home: '/academics',
    label: 'Teacher',
    description: 'Assigned subjects and classes: attendance, assessment entry, progress.',
  },
  {
    roles: ['CLASS_TEACHER'],
    family: 'academic',
    shell: 'app',
    home: '/academics',
    label: 'Class Teacher',
    description: 'Form class: attendance, progress, report remarks, discipline.',
  },

  // ---- Desk family (staff shell) ----
  {
    roles: ['ACCOUNTANT'],
    family: 'desk',
    shell: 'app',
    home: '/finance',
    label: 'Accounts Desk',
    description: 'Fees, invoices, payments, receipts, finance reports, budgets.',
  },
  {
    roles: ['ADMISSIONS_OFFICER'],
    family: 'desk',
    shell: 'app',
    home: '/admissions',
    label: 'Admissions Desk',
    description: 'Applications, intakes, enrolment, learner records.',
  },
  {
    roles: ['LIBRARIAN'],
    family: 'desk',
    shell: 'app',
    home: '/library',
    label: 'Library Desk',
    description: 'Books, loans, returns, fines, inventory.',
  },
  {
    roles: ['INVENTORY_OFFICER'],
    family: 'desk',
    shell: 'app',
    home: '/inventory',
    label: 'Inventory Desk',
    description: 'Stock items, movements, reorder levels, asset tracking.',
  },
  {
    roles: ['TRANSPORT_ADMIN'],
    family: 'desk',
    shell: 'app',
    home: '/transport',
    label: 'Transport Desk',
    description: 'Vehicles, drivers, routes, stops, student assignments.',
  },

  // ---- Welfare family (staff shell) ----
  {
    roles: ['BOARDING_ADMIN'],
    family: 'welfare',
    shell: 'app',
    home: '/boarding',
    label: 'Boarding Desk',
    description: 'Dormitories, rooms, beds, allocation, roll call, exeats.',
  },
  {
    roles: ['MEDICAL_STAFF'],
    family: 'welfare',
    shell: 'app',
    home: '/medical',
    label: 'Medical Desk',
    description: 'Medical profiles, events, emergency (breakglass) access.',
  },

  // ---- Studio family (staff shell) ----
  {
    roles: ['WEBSITE_EDITOR'],
    family: 'studio',
    shell: 'app',
    home: '/website',
    label: 'Website Editor',
    description: 'Public website pages, news, gallery, contact inbox.',
  },

  // ---- Family family (mobile shell) ----
  {
    roles: ['PARENT'],
    family: 'family',
    shell: 'mobile',
    home: '/family',
    label: 'Parent Portal',
    description: 'Child switcher, published reports, fees, announcements, messages.',
  },
  {
    roles: ['STUDENT'],
    family: 'family',
    shell: 'mobile',
    home: '/family',
    label: 'Learner Portal',
    description: 'Own timetable, attendance, results, progress, announcements.',
  },
] as const;

export function findExperience(role: RoleId): Experience | undefined {
  return EXPERIENCES.find((e) => e.roles.includes(role));
}

/**
 * Resolve the user's primary experience from their roles.
 * The first matching experience in list order wins; console roles sort first
 * so staff always land on the app shell unless they only have family roles.
 */
export function resolveExperience(roles: readonly string[]): Experience | null {
  const roleSet = new Set(roles as RoleId[]);
  for (const exp of EXPERIENCES) {
    if (exp.roles.some((r) => roleSet.has(r))) return exp;
  }
  return null;
}

/** All distinct families touched by the user's roles. */
export function familiesFor(roles: readonly string[]): string[] {
  const seen = new Set<string>();
  for (const role of roles as RoleId[]) {
    const exp = findExperience(role);
    if (exp) seen.add(exp.family);
  }
  return [...seen];
}

/** True when the user has roles in more than one family -> show "View as" switcher. */
export function needsSwitcher(roles: readonly string[]): boolean {
  return familiesFor(roles).length > 1;
}

/** The shell to render for the user's primary experience. Defaults to 'app'. */
export function resolveShell(roles: readonly string[]): Shell {
  const exp = resolveExperience(roles);
  return exp ? exp.shell : 'app';
}

export { EXPERIENCES as experiences };

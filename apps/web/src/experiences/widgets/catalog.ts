import type { LevelBand } from '../../design-system/tokens/levels';

/**
 * Dashboard widget catalogue (docs/design/FAMILIES.md). Each registry entry lists widget ids; this file defines
 * what each id shows. Content is SAMPLE DATA until the matching API module exists; replace `data` with a hook
 * from features/<module>/ and keep the same `kind` so the layout does not change.
 */
export type WidgetData =
  | {
      kind: 'stat';
      value: string;
      hint?: string;
      delta?: { text: string; direction: 'up' | 'down' | 'flat'; good?: boolean };
    }
  | {
      kind: 'list';
      items: { primary: string; secondary?: string; status?: string }[];
      empty?: string;
    }
  | { kind: 'bars'; items: { label: string; value: number }[]; unit?: string; max?: number }
  | { kind: 'spark'; values: number[]; caption: string }
  | { kind: 'levels'; counts: Record<LevelBand, number> }
  | { kind: 'progress'; items: { label: string; value: number }[] };

export interface WidgetDef {
  id: string;
  title: string;
  /** Wide widgets span two columns on large screens */
  wide?: boolean;
  href?: string;
  data: WidgetData;
}

const stat = (
  id: string,
  title: string,
  value: string,
  hint?: string,
  href?: string,
  delta?: WidgetDef['data'] extends infer D
    ? D extends { kind: 'stat'; delta?: infer X }
      ? X
      : never
    : never,
): WidgetDef => ({
  id,
  title,
  href,
  data: { kind: 'stat', value, hint, delta },
});
const list = (
  id: string,
  title: string,
  items: { primary: string; secondary?: string; status?: string }[],
  href?: string,
  wide = false,
  empty?: string,
): WidgetDef => ({
  id,
  title,
  href,
  wide,
  data: { kind: 'list', items, empty },
});
const bars = (
  id: string,
  title: string,
  items: { label: string; value: number }[],
  unit = '',
  href?: string,
  wide = false,
  max?: number,
): WidgetDef => ({
  id,
  title,
  href,
  wide,
  data: { kind: 'bars', items, unit, max },
});
const spark = (
  id: string,
  title: string,
  values: number[],
  caption: string,
  href?: string,
  wide = false,
): WidgetDef => ({
  id,
  title,
  href,
  wide,
  data: { kind: 'spark', values, caption },
});
const progress = (
  id: string,
  title: string,
  items: { label: string; value: number }[],
  href?: string,
  wide = false,
): WidgetDef => ({
  id,
  title,
  href,
  wide,
  data: { kind: 'progress', items },
});

const DEFS: WidgetDef[] = [
  // ---- leadership ----
  stat('enrolment', 'Learners enrolled', '1,248', 'Across 36 classes', '/learners', {
    text: '+14 this term',
    direction: 'up',
    good: true,
  }),
  stat('attendance-today', 'Attendance today', '94.6%', '1,180 of 1,248 present', '/attendance', {
    text: '+2.1% vs last Monday',
    direction: 'up',
    good: true,
  }),
  stat('fee-collection', 'Fees collected (term)', '78%', 'KSh 8.4M of KSh 10.8M', '/finance', {
    text: 'KSh 1.2M outstanding',
    direction: 'flat',
  }),
  stat(
    'learners-needing-support',
    'Learners needing support',
    '42',
    'AE/BE in two consecutive terms',
    '/progress',
    { text: '+5 since last term', direction: 'up', good: false },
  ),
  list(
    'approvals-queue',
    'Waiting for your approval',
    [
      {
        primary: 'Report forms: Grade 8 East',
        secondary: 'Ms. Njoroge · today',
        status: 'pending',
      },
      { primary: 'Bursary: KSh 12,000', secondary: 'Bursar · yesterday', status: 'pending' },
      {
        primary: 'Expense: Lab supplies KSh 48,500',
        secondary: 'Bursar · yesterday',
        status: 'pending',
      },
    ],
    '/approvals',
    true,
  ),
  list(
    'recent-activity',
    'Recent activity',
    [
      { primary: 'Mathematics Grade 8 West submitted', secondary: 'Mr. Kamau · 10 min ago' },
      { primary: 'Receipt RCT-2026-001245 issued', secondary: 'Bursar · 1 h ago' },
      { primary: 'New application APP-2026-0412', secondary: 'Online · 2 h ago' },
    ],
    undefined,
    true,
  ),
  list(
    'attendance-exceptions',
    'Attendance exceptions',
    [
      { primary: 'Grade 9 East: not taken', secondary: 'Period 1', status: 'overdue' },
      { primary: 'Kevin Odhiambo: late 3 times', secondary: 'Grade 8 East', status: 'pending' },
    ],
    '/attendance',
  ),
  progress(
    'assessment-completion',
    'Assessment completion (Term 2)',
    [
      { label: 'Mathematics', value: 92 },
      { label: 'English', value: 78 },
      { label: 'Integrated Science', value: 55 },
      { label: 'Kiswahili', value: 84 },
    ],
    '/assessment',
    true,
  ),
  list(
    'discipline-open',
    'Open discipline cases',
    [
      { primary: 'Kevin Odhiambo: lateness', secondary: 'Warning issued', status: 'pending' },
      { primary: 'Daniel Mutua: phone in class', secondary: 'Resolved', status: 'approved' },
    ],
    '/discipline',
  ),
  stat('unlock-requests', 'Unlock requests', '3', 'Awaiting a decision', '/approvals'),
  list(
    'staff-cover',
    'Teacher cover today',
    [{ primary: 'Mr. Barasa absent', secondary: 'Grade 9 Mathematics: Ms. Atieno covering' }],
    undefined,
  ),

  // ---- console ----
  list(
    'system-health',
    'System health',
    [
      { primary: 'API', secondary: 'Responding · 120 ms', status: 'active' },
      { primary: 'Database', secondary: 'Healthy · last backup 02:00', status: 'active' },
      { primary: 'Email provider', secondary: 'Not configured', status: 'pending' },
    ],
    '/settings/system',
  ),
  stat('users-summary', 'Active users', '132', '4 locked, 2 never signed in', '/settings/users'),
  list(
    'security-events',
    'Security events (24 h)',
    [
      { primary: '3 failed sign-ins for one account', secondary: '06:12' },
      { primary: 'Role edited: TEACHER', secondary: 'Yesterday 16:40' },
    ],
    '/settings/audit-log',
  ),
  stat('backups', 'Last backup', 'Today 02:00', 'Restore tested: 12 Sep', '/settings/system'),
  stat('staff-summary', 'Staff', '124', '86 teachers · 38 support', '/settings/users'),
  list('calendar-upcoming', 'Coming up', [
    { primary: 'Parents’ meeting, Grade 8', secondary: 'Sat 18 Oct' },
    { primary: 'Mid-term break', secondary: '17–27 Oct' },
  ]),
  list(
    'announcements',
    'Latest announcements',
    [
      { primary: 'Term 2 report forms on Friday', secondary: 'All parents' },
      { primary: 'Parents’ meeting, Grade 8', secondary: 'Grade 8' },
    ],
    '/communication',
  ),
  list(
    'integrations',
    'Integrations',
    [
      { primary: 'M-Pesa', secondary: 'Not connected', status: 'pending' },
      { primary: 'SMS gateway', secondary: 'Not connected', status: 'pending' },
    ],
    '/settings/system',
  ),
  list(
    'support-requests',
    'Support requests',
    [{ primary: 'Password help: Ms. Wafula', secondary: 'Today' }],
    '/settings/users',
  ),

  // ---- academic ----
  list(
    'review-queue',
    'Review queue',
    [
      {
        primary: 'Mathematics · Grade 8 West',
        secondary: 'Mr. Kamau · 24 learners',
        status: 'submitted',
      },
      {
        primary: 'English · Grade 9 East',
        secondary: 'Ms. Atieno · 28 learners',
        status: 'submitted',
      },
    ],
    '/assessment',
    true,
  ),
  {
    id: 'level-distribution',
    title: 'Level distribution (all learning areas)',
    href: '/progress',
    wide: true,
    data: { kind: 'levels', counts: { EE: 142, ME: 520, AE: 188, BE: 62 } },
  },
  list(
    'department-completion',
    'Department submissions',
    [
      { primary: 'Mathematics', secondary: '4 of 5 submitted', status: 'pending' },
      { primary: 'Integrated Science', secondary: '3 of 4 submitted', status: 'pending' },
    ],
    '/assessment',
  ),
  bars(
    'subject-performance',
    'Meeting or exceeding expectation',
    [
      { label: 'Mathematics', value: 68 },
      { label: 'English', value: 74 },
      { label: 'Kiswahili', value: 71 },
    ],
    '%',
    '/progress',
    false,
    100,
  ),
  list(
    'teacher-submissions',
    'Teacher submissions',
    [
      { primary: 'Mr. Kamau', secondary: 'Submitted', status: 'submitted' },
      { primary: 'Ms. Wafula', secondary: 'Draft (60%)', status: 'draft' },
    ],
    '/assessment',
  ),
  list(
    'my-timetable',
    'Today’s timetable',
    [
      { primary: '08:00 Mathematics', secondary: 'Grade 8 East · Room 4' },
      { primary: '09:00 Mathematics', secondary: 'Grade 8 West · Room 5' },
      { primary: '11:00 Duty: gate', secondary: '' },
    ],
    undefined,
    false,
  ),
  stat(
    'class-attendance',
    'Class attendance today',
    '15 / 16',
    'Faith Achieng absent (excused)',
    '/attendance',
  ),
  {
    id: 'class-progress',
    title: 'Class progress (Term 2)',
    href: '/progress',
    wide: true,
    data: { kind: 'levels', counts: { EE: 9, ME: 38, AE: 14, BE: 5 } },
  },
  progress(
    'report-form-checklist',
    'Report form checklist',
    [
      { label: 'Learning-area results', value: 100 },
      { label: 'Competencies and values', value: 70 },
      { label: 'Class teacher remarks', value: 38 },
    ],
    '/report-forms',
    true,
  ),
  list(
    'parent-messages',
    'Parent messages',
    [{ primary: 'Mrs. Kamau: question about Mathematics', secondary: 'Today' }],
    '/communication',
  ),
  list(
    'attendance-pending',
    'Attendance still to take',
    [{ primary: 'Grade 8 West · Period 2', secondary: 'Due now', status: 'overdue' }],
    '/attendance',
  ),
  list(
    'assessments-due',
    'Assessments due',
    [
      { primary: 'Mathematics · Grade 8 East', secondary: 'Due Fri 17 Oct', status: 'draft' },
      { primary: 'Mathematics · Grade 8 West', secondary: 'Submitted', status: 'submitted' },
    ],
    '/assessment',
    true,
  ),
  list(
    'returned-for-correction',
    'Returned for correction',
    [
      {
        primary: 'Integrated Science · Grade 9 East',
        secondary: 'Reason: three learners missing',
        status: 'returned',
      },
    ],
    '/assessment',
  ),

  // ---- desk ----
  stat('collections-today', 'Collected today', 'KSh 105,000', '4 payments', '/finance', {
    text: '+KSh 20,000 vs yesterday',
    direction: 'up',
    good: true,
  }),
  stat('outstanding-fees', 'Outstanding fees', 'KSh 2.4M', '186 learners', '/finance'),
  list(
    'defaulters',
    'Largest balances',
    [
      { primary: 'Amani Kiprop', secondary: 'KSh 45,000' },
      { primary: 'Hassan Abdi', secondary: 'KSh 30,000' },
      { primary: 'Grace Njeri', secondary: 'KSh 20,000' },
    ],
    '/finance',
  ),
  list(
    'unallocated-payments',
    'Unallocated payments',
    [
      {
        primary: 'SJK9QX2LAB · KSh 5,000',
        secondary: 'No matching admission number',
        status: 'pending',
      },
    ],
    '/finance',
  ),
  stat('waivers-pending', 'Waivers awaiting approval', '2', 'Sent to the Principal', '/approvals'),
  bars(
    'application-pipeline',
    'Applications by stage',
    [
      { label: 'Submitted', value: 14 },
      { label: 'Review', value: 9 },
      { label: 'Interview', value: 5 },
      { label: 'Offered', value: 4 },
      { label: 'Accepted', value: 3 },
    ],
    '',
    '/admissions',
    true,
  ),
  bars(
    'intake-capacity',
    'Seats filled',
    [
      { label: 'Grade 7', value: 82 },
      { label: 'Grade 10', value: 61 },
    ],
    '%',
    '/admissions',
    false,
    100,
  ),
  list(
    'interviews-this-week',
    'Interviews this week',
    [{ primary: 'Aisha Mohamed · Grade 10', secondary: 'Wed 15 Oct, 10:00' }],
    '/admissions',
  ),
  list(
    'offers-awaiting',
    'Offers awaiting reply',
    [{ primary: 'Ian Mbugua · Grade 7', secondary: 'Expires 20 Oct' }],
    '/admissions',
  ),
  stat('loans-today', 'Loans today', '18', '12 returned', '/library'),
  list(
    'overdue',
    'Overdue books',
    [{ primary: 'Fasihi ya Kiswahili', secondary: 'Wanjiru Kamau · 8 days', status: 'overdue' }],
    '/library',
  ),
  bars(
    'popular-titles',
    'Most borrowed (term)',
    [
      { label: 'Integrated Science G8', value: 44 },
      { label: 'Kiswahili Fasihi', value: 31 },
    ],
    '',
    '/library',
  ),
  list(
    'routes-today',
    'Routes today',
    [
      { primary: 'Route A', secondary: '38 learners · KDG 214T', status: 'active' },
      { primary: 'Route C', secondary: 'Driver cover needed', status: 'pending' },
    ],
    '/transport',
  ),
  stat('vehicle-status', 'Vehicles in service', '3 of 4', '1 in service', '/transport'),
  list(
    'licence-expiry',
    'Licences expiring (60 days)',
    [{ primary: 'KCX 551M inspection', secondary: '21 Nov' }],
    '/transport',
  ),
  list(
    'low-stock',
    'Low stock',
    [
      { primary: 'Chalk (boxes)', secondary: '2 left', status: 'overdue' },
      { primary: 'Exam paper reams', secondary: '9 left' },
    ],
    '/inventory',
  ),
  list(
    'assets-needing-maintenance',
    'Needs maintenance',
    [{ primary: 'Microscope MIC-003', secondary: 'Science Lab', status: 'pending' }],
    '/inventory',
  ),
  list(
    'recent-movements',
    'Recent stock movements',
    [{ primary: 'Out: Exam paper reams ×5', secondary: 'Academic office' }],
    '/inventory',
  ),

  // ---- welfare ----
  stat(
    'roll-call-tonight',
    'Roll call tonight',
    '5 / 8 dorms done',
    'Next: Mara House',
    '/boarding',
  ),
  list(
    'exeats-pending',
    'Exeats awaiting approval',
    [{ primary: 'Samuel Otieno', secondary: 'Fri 17 Oct → Mon 27 Oct', status: 'pending' }],
    '/boarding',
  ),
  bars(
    'bed-occupancy',
    'Bed occupancy',
    [
      { label: 'Boys dorms', value: 94 },
      { label: 'Girls dorms', value: 88 },
    ],
    '%',
    '/boarding',
    false,
    100,
  ),
  list(
    'welfare-alerts',
    'Welfare alerts',
    [
      {
        primary: 'Not returned from exeat: 1 learner',
        secondary: 'Since 18:00',
        status: 'overdue',
      },
    ],
    '/boarding',
  ),
  stat('visits-today', 'Sickbay visits today', '6', '2 sent home', '/medical'),
  list(
    'follow-ups',
    'Follow-ups due',
    [{ primary: 'Zawadi Said: ankle review', secondary: 'Due 15 Oct' }],
    '/medical',
  ),
  list(
    'allergy-alerts',
    'Allergy alerts',
    [
      { primary: 'Brian Mwangi: penicillin', secondary: 'Grade 8 East' },
      { primary: 'Zawadi Said: peanuts', secondary: 'Grade 8 East' },
    ],
    '/medical',
  ),

  // ---- studio ----
  list(
    'drafts',
    'Drafts',
    [{ primary: 'Term 3 opening dates', secondary: 'Edited today' }],
    '/website',
  ),
  list(
    'scheduled',
    'Scheduled',
    [{ primary: 'Open day: 8 November', secondary: 'Publishes 11 Oct' }],
    '/website',
  ),
  list(
    'contact-inbox',
    'New contact messages',
    [{ primary: 'Rose Wafula: Grade 7 admission fees', secondary: 'Today' }],
    '/website',
  ),

  // ---- family (also used by the mobile home) ----
  stat('child-switcher', 'Your children', '2', 'Select one to see their progress', '/'),
  list(
    'latest-report',
    'Latest report (Term 2)',
    [
      { primary: 'Mathematics', secondary: 'ME1 · Meets expectation' },
      { primary: 'English', secondary: 'ME2 · Meets expectation' },
      { primary: 'Integrated Science', secondary: 'EE2 · Exceeds expectation' },
    ],
    '/results',
  ),
  spark('attendance-summary', 'Attendance', [92, 94, 96, 95, 96], 'This term: 96%', '/results'),
  stat('fee-balance', 'Fee balance', 'KSh 15,000', 'Due 31 Oct', '/fees'),
  list(
    'my-progress',
    'My progress',
    [
      { primary: 'Mathematics', secondary: 'ME1 · up from ME2' },
      { primary: 'English', secondary: 'ME2 · same' },
    ],
    '/results',
  ),
  list(
    'assignments-due',
    'Assignments due',
    [{ primary: 'Fractions worksheet', secondary: 'Mon 13 Oct' }],
    '/assignments',
  ),
];

export const WIDGETS: Record<string, WidgetDef> = Object.fromEntries(DEFS.map((d) => [d.id, d]));
export const WIDGET_IDS = DEFS.map((d) => d.id);

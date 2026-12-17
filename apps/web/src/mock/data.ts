/**
 * SAMPLE DATA ONLY. Used by screens whose API modules are not built yet so designers, QA and the school
 * can click through every experience. Each feature replaces its import from here with a real hook from its feature folder (features/<module>/api.ts).
 * Names are fictional.
 */
import { DEFAULT_RATING_LEVELS } from '@hsms/shared';

export const LEVEL_CODES = DEFAULT_RATING_LEVELS.map((l) => l.code);

export const YEARS = [{ value: '2026', label: '2026' }];
export const TERMS = [
  { value: 't1', label: 'Term 1' },
  { value: 't2', label: 'Term 2' },
  { value: 't3', label: 'Term 3' },
];
export const CLASSES = [
  { value: '8E', label: 'Grade 8 East' },
  { value: '8W', label: 'Grade 8 West' },
  { value: '9E', label: 'Grade 9 East' },
];
export const AREAS = [
  'Mathematics',
  'English',
  'Kiswahili',
  'Integrated Science',
  'Social Studies',
  'Creative Arts',
].map((a) => ({ value: a, label: a }));

export interface Learner {
  id: string;
  adm: string;
  name: string;
  gender: 'F' | 'M';
  classId: string;
  guardian: string;
  phone: string;
  boarder: boolean;
}

const NAMES: [string, 'F' | 'M'][] = [
  ['Brian Mwangi', 'M'],
  ['Faith Achieng', 'F'],
  ['Amani Kiprop', 'M'],
  ['Wanjiru Kamau', 'F'],
  ['Hassan Abdi', 'M'],
  ['Grace Njeri', 'F'],
  ['Samuel Otieno', 'M'],
  ['Mercy Chebet', 'F'],
  ['Daniel Mutua', 'M'],
  ['Zawadi Said', 'F'],
  ['Peter Ndung’u', 'M'],
  ['Ann Wambui', 'F'],
  ['Kevin Odhiambo', 'M'],
  ['Lilian Naliaka', 'F'],
  ['Joseph Kariuki', 'M'],
  ['Esther Moraa', 'F'],
  ['Ibrahim Yusuf', 'M'],
  ['Cynthia Atieno', 'F'],
  ['Victor Rotich', 'M'],
  ['Naomi Wairimu', 'F'],
  ['Collins Barasa', 'M'],
  ['Sharon Jepkoech', 'F'],
  ['Martin Gitau', 'M'],
  ['Rehema Juma', 'F'],
];

export const LEARNERS: Learner[] = NAMES.map(([name, gender], i) => ({
  id: `l${i + 1}`,
  adm: String(1001 + i),
  name,
  gender,
  classId: i < 16 ? '8E' : '8W',
  guardian: `${name.split(' ')[1]} family`,
  phone: `+2547${String(10000000 + i * 137).slice(0, 8)}`,
  boarder: i % 3 === 0,
}));

export const CLASS_LEARNERS = (classId: string) => LEARNERS.filter((l) => l.classId === classId);

/** Deterministic pseudo-random level per learner/area so the sample looks realistic and stable. */
export function sampleLevel(learnerIdx: number, areaIdx: number, term = 0): string {
  const order = ['EE1', 'EE2', 'ME1', 'ME1', 'ME2', 'ME2', 'AE1', 'AE2', 'BE1'];
  return order[(learnerIdx * 7 + areaIdx * 3 + term * 2) % order.length]!;
}

export const CHILDREN = [
  { id: 'c1', name: 'John Kamau', className: 'Grade 8 East' },
  { id: 'c2', name: 'Mary Kamau', className: 'Grade 5 West' },
];

export const ANNOUNCEMENTS = [
  {
    id: 'a1',
    title: 'Term 2 report forms will be published on Friday',
    date: '2026-10-08',
    audience: 'All parents',
    body: 'Report forms for all grades will be available in the parent portal from Friday 10 October after approval by the Principal.',
  },
  {
    id: 'a2',
    title: 'Parents’ meeting: Grade 8, Saturday 18 October',
    date: '2026-10-06',
    audience: 'Grade 8',
    body: 'Please meet your class teacher at 9:00 am. We will discuss progress and the transition to Senior School.',
  },
  {
    id: 'a3',
    title: 'Mid-term break',
    date: '2026-10-01',
    audience: 'All',
    body: 'School closes on Friday 17 October and reopens on Monday 27 October.',
  },
];

export const APPLICATIONS = [
  {
    id: 'ap1',
    ref: 'APP-2026-0412',
    name: 'Tabitha Wekesa',
    grade: 'Grade 7',
    stage: 'Submitted',
    date: '2026-10-09',
  },
  {
    id: 'ap2',
    ref: 'APP-2026-0411',
    name: 'Dennis Kimani',
    grade: 'Grade 7',
    stage: 'Review',
    date: '2026-10-08',
  },
  {
    id: 'ap3',
    ref: 'APP-2026-0405',
    name: 'Aisha Mohamed',
    grade: 'Grade 10',
    stage: 'Interview',
    date: '2026-10-05',
  },
  {
    id: 'ap4',
    ref: 'APP-2026-0398',
    name: 'Ian Mbugua',
    grade: 'Grade 7',
    stage: 'Offered',
    date: '2026-10-02',
  },
  {
    id: 'ap5',
    ref: 'APP-2026-0390',
    name: 'Joy Cherono',
    grade: 'Grade 10',
    stage: 'Accepted',
    date: '2026-09-28',
  },
  {
    id: 'ap6',
    ref: 'APP-2026-0377',
    name: 'Felix Ouma',
    grade: 'Grade 7',
    stage: 'Enrolled',
    date: '2026-09-20',
  },
];
export const STAGES = ['Submitted', 'Review', 'Interview', 'Offered', 'Accepted', 'Enrolled'];

export const PAYMENTS = [
  {
    id: 'p1',
    receipt: 'RCT-2026-001245',
    learner: 'Brian Mwangi',
    adm: '1001',
    amountCents: 1500000,
    method: 'M-Pesa',
    ref: 'SJK4X2LQ9P',
    date: '2026-10-09',
  },
  {
    id: 'p2',
    receipt: 'RCT-2026-001244',
    learner: 'Faith Achieng',
    adm: '1002',
    amountCents: 2500000,
    method: 'Bank',
    ref: 'EQB-88123',
    date: '2026-10-09',
  },
  {
    id: 'p3',
    receipt: 'RCT-2026-001243',
    learner: 'Hassan Abdi',
    adm: '1005',
    amountCents: 500000,
    method: 'Cash',
    ref: 'CASH-0042',
    date: '2026-10-08',
  },
  {
    id: 'p4',
    receipt: 'RCT-2026-001242',
    learner: 'Grace Njeri',
    adm: '1006',
    amountCents: 1000000,
    method: 'M-Pesa',
    ref: 'SJK1Z7RTWM',
    date: '2026-10-08',
  },
];
export const BALANCES: Record<string, number> = {
  '1001': 1500000,
  '1002': 0,
  '1003': 4500000,
  '1005': 3000000,
  '1006': 2000000,
};

export const FEE_STATEMENT = [
  {
    id: 'f1',
    date: '2026-09-01',
    description: 'Term 3 tuition',
    debitCents: 4500000,
    creditCents: 0,
  },
  {
    id: 'f2',
    date: '2026-09-15',
    description: 'Payment M-Pesa SJK1Z7RTWM',
    debitCents: 0,
    creditCents: 2500000,
  },
  {
    id: 'f3',
    date: '2026-10-01',
    description: 'Payment Bank EQB-77310',
    debitCents: 0,
    creditCents: 500000,
  },
];

export const APPROVALS = [
  {
    id: 'r1',
    kind: 'Report forms',
    title: 'Grade 8 East · Term 2 (16 learners)',
    by: 'Ms. Njoroge (class teacher)',
    date: '2026-10-09',
  },
  {
    id: 'r2',
    kind: 'Waiver',
    title: 'Bursary KSh 12,000 · Faith Achieng',
    by: 'Bursar',
    date: '2026-10-08',
  },
  {
    id: 'r3',
    kind: 'Expense',
    title: 'Science lab supplies KSh 48,500',
    by: 'Bursar',
    date: '2026-10-08',
  },
  {
    id: 'r4',
    kind: 'Unlock request',
    title: 'Mathematics · Grade 8 West · reason: wrong class entered',
    by: 'Mr. Kamau',
    date: '2026-10-07',
  },
];

export const BOARDERS = LEARNERS.filter((l) => l.boarder);

export const MEDICAL = [
  {
    id: 'm1',
    learner: 'Brian Mwangi',
    note: 'Asthma. Reliever inhaler kept in sickbay.',
    allergy: 'Penicillin',
    visit: '2026-10-07',
  },
  {
    id: 'm2',
    learner: 'Mercy Chebet',
    note: 'Mild migraines. Rest and fluids.',
    allergy: 'None known',
    visit: '2026-10-03',
  },
  {
    id: 'm3',
    learner: 'Zawadi Said',
    note: 'Sprained ankle (football). Review in one week.',
    allergy: 'Peanuts',
    visit: '2026-10-08',
  },
];

export const DISCIPLINE = [
  {
    id: 'd1',
    learner: 'Kevin Odhiambo',
    incident: 'Late to class (3rd time this term)',
    action: 'Warning; parent notified',
    status: 'pending',
  },
  {
    id: 'd2',
    learner: 'Daniel Mutua',
    incident: 'Phone in class',
    action: 'Phone held, returned to parent',
    status: 'approved',
  },
];

export const LOANS = [
  {
    id: 'b1',
    title: 'Integrated Science Grade 8',
    borrower: 'Samuel Otieno',
    due: '2026-10-14',
    status: 'pending',
  },
  {
    id: 'b2',
    title: 'Fasihi ya Kiswahili',
    borrower: 'Wanjiru Kamau',
    due: '2026-10-02',
    status: 'overdue',
  },
  {
    id: 'b3',
    title: 'Atlas of East Africa',
    borrower: 'Hassan Abdi',
    due: '2026-10-16',
    status: 'pending',
  },
];
export const ASSETS = [
  {
    id: 'i1',
    tag: 'CMP-014',
    name: 'Laptop (Lab 2)',
    location: 'ICT Lab',
    condition: 'Good',
    status: 'active',
  },
  {
    id: 'i2',
    tag: 'MIC-003',
    name: 'Microscope',
    location: 'Science Lab',
    condition: 'Needs service',
    status: 'pending',
  },
  {
    id: 'i3',
    tag: 'FRN-221',
    name: 'Desks (set of 30)',
    location: 'Grade 8 East',
    condition: 'Fair',
    status: 'active',
  },
];
export const ROUTES = [
  {
    id: 't1',
    name: 'Route A: Town → Kileleshwa → School',
    vehicle: 'KDG 214T',
    learners: 38,
    status: 'active',
  },
  {
    id: 't2',
    name: 'Route B: Rongai → Karen → School',
    vehicle: 'KDJ 090P',
    learners: 41,
    status: 'active',
  },
  {
    id: 't3',
    name: 'Route C: Kitengela → School',
    vehicle: 'KCX 551M',
    learners: 29,
    status: 'pending',
  },
];

export const SITE_POSTS = [
  { id: 'n1', title: 'Grade 9 science fair winners', status: 'published', date: '2026-10-05' },
  { id: 'n2', title: 'Term 3 opening dates', status: 'draft', date: '2026-10-09' },
  { id: 'n3', title: 'Open day: 8 November', status: 'scheduled', date: '2026-10-11' },
];
export const CONTACT_MESSAGES = [
  { id: 'cm1', from: 'Rose Wafula', subject: 'Grade 7 admission fees', date: '2026-10-09' },
  { id: 'cm2', from: 'J. Otieno', subject: 'Visiting the school on Saturday', date: '2026-10-08' },
];
export const ASSIGNMENTS = [
  {
    id: 'as1',
    title: 'Fractions worksheet',
    area: 'Mathematics',
    due: '2026-10-13',
    status: 'pending',
  },
  {
    id: 'as2',
    title: 'Group project: renewable energy poster',
    area: 'Integrated Science',
    due: '2026-10-17',
    status: 'submitted',
  },
];
export const MESSAGES = [
  {
    id: 'ms1',
    from: 'Ms. Njoroge (Class teacher)',
    text: 'John has improved in Mathematics this term. Well done!',
    date: '2026-10-08',
  },
  {
    id: 'ms2',
    from: 'School office',
    text: 'Fee statement for Term 3 is now available.',
    date: '2026-10-02',
  },
];

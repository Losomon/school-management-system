/**
 * Labelled sample data for the Academic Workspace.
 *
 * Used ONLY where the backend capability does not exist yet (see
 * BACKEND_DEPENDENCIES in ./types) or where a scoped role is rejected by an
 * existing endpoint. Every screen that renders this data shows a visible
 * “Sample data” banner. Names are invented; admission numbers are fictional.
 */
import type {
  AssessmentResultRow,
  AssessmentTargetRow,
  StudentRow,
} from './types';

export const isUuid = (v: string): boolean =>
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);

export interface SampleClass {
  id: string;
  name: string;
  grade: string;
  stream: string;
  learners: number;
  classTeacher: string;
}

export const SAMPLE_YEAR = { id: 'sample-year-2026', name: '2026' };
export const SAMPLE_TERMS = [
  { id: 'sample-term-1', name: 'Term 1', sequence: 1 },
  { id: 'sample-term-2', name: 'Term 2', sequence: 2 },
  { id: 'sample-term-3', name: 'Term 3', sequence: 3 },
];

export const SAMPLE_CLASSES: SampleClass[] = [
  { id: 'sample-class-g8e', name: 'Grade 8 East', grade: 'Grade 8', stream: 'East', learners: 38, classTeacher: 'Ms Faith Achieng' },
  { id: 'sample-class-g8w', name: 'Grade 8 West', grade: 'Grade 8', stream: 'West', learners: 36, classTeacher: 'Mr David Omondi' },
  { id: 'sample-class-g9e', name: 'Grade 9 East', grade: 'Grade 9', stream: 'East', learners: 34, classTeacher: 'Mrs Mary Wanjiru' },
  { id: 'sample-class-g10s', name: 'Grade 10 South', grade: 'Grade 10', stream: 'South', learners: 31, classTeacher: 'Mr Peter Njoroge' },
];

export const SAMPLE_SUBJECTS = [
  { id: 'sample-sub-maths', code: 'MAT', name: 'Mathematics' },
  { id: 'sample-sub-eng', code: 'ENG', name: 'English' },
  { id: 'sample-sub-kis', code: 'KIS', name: 'Kiswahili' },
  { id: 'sample-sub-bio', code: 'BIO', name: 'Biology' },
  { id: 'sample-sub-chem', code: 'CHE', name: 'Chemistry' },
  { id: 'sample-sub-phys', code: 'PHY', name: 'Physics' },
  { id: 'sample-sub-geo', code: 'GEO', name: 'Geography' },
  { id: 'sample-sub-hist', code: 'HIS', name: 'History' },
  { id: 'sample-sub-cre', code: 'CRE', name: 'Christian Religious Education' },
  { id: 'sample-sub-agri', code: 'AGR', name: 'Agriculture' },
  { id: 'sample-sub-comp', code: 'CIS', name: 'Computer Studies' },
  { id: 'sample-sub-bus', code: 'BUS', name: 'Business Studies' },
];

const NAMES: Array<[string, string, string]> = [
  ['Brian', 'Mwangi', 'male'],
  ['Faith', 'Achieng', 'female'],
  ['John', 'Kamau', 'male'],
  ['Grace', 'Wambui', 'female'],
  ['Peter', 'Ochieng', 'male'],
  ['Mercy', 'Njeri', 'female'],
  ['Daniel', 'Mutiso', 'male'],
  ['Aisha', 'Hassan', 'female'],
  ['Kevin', 'Kiptoo', 'male'],
  ['Sarah', 'Chebet', 'female'],
  ['James', 'Onyango', 'male'],
  ['Lucy', 'Nyambura', 'female'],
  ['Samuel', 'Karanja', 'male'],
  ['Esther', 'Atieno', 'female'],
  ['Michael', 'Maina', 'male'],
  ['Joy', 'Waithera', 'female'],
  ['Tom', 'Barasa', 'male'],
  ['Ann', 'Muthoni', 'female'],
  ['David', 'Kariuki', 'male'],
  ['Beatrice', 'Owino', 'female'],
  ['George', 'Gitau', 'male'],
  ['Caroline', 'Wafula', 'female'],
  ['Joseph', 'Lemayian', 'male'],
  ['Ruth', 'Moraa', 'female'],
];

export const SAMPLE_LEARNERS: StudentRow[] = NAMES.map(([first, last, gender], i) => ({
  id: `sample-learner-${i + 1}`,
  admissionNo: String(1042 + i * 7),
  firstName: first,
  middleName: null,
  lastName: last,
  gender: gender as StudentRow['gender'],
  dateOfBirth: `20${10 + (i % 3)}-${String((i % 12) + 1).padStart(2, '0')}-15`,
  nationality: 'Kenyan',
  status: 'active',
  admissionDate: '2024-01-15',
  previousSchool: 'Kawangware Primary School',
  residence: i % 3 === 0 ? 'boarder' : 'day',
}));

export const learnerName = (s: StudentRow): string =>
  [s.firstName, s.middleName, s.lastName].filter(Boolean).join(' ');

/** Demo roster for a sample class (12 learners shown of the class size). */
export const sampleRoster = (className: string): StudentRow[] =>
  className.includes('West') ? SAMPLE_LEARNERS.slice(12, 24) : SAMPLE_LEARNERS.slice(0, 12);

export const SAMPLE_TARGETS: AssessmentTargetRow[] = [
  {
    id: 'sample-target-1', termId: 'sample-term-2', classId: 'sample-class-g8e',
    learningAreaId: 'sample-sub-maths', strandId: null, subStrandId: null,
    name: 'Mathematics — End term assessment', mode: 'level', maxMarks: null,
    teacherId: null, status: 'draft',
  },
  {
    id: 'sample-target-2', termId: 'sample-term-2', classId: 'sample-class-g8e',
    learningAreaId: 'sample-sub-eng', strandId: null, subStrandId: null,
    name: 'English — Composition and comprehension', mode: 'marks', maxMarks: 50,
    teacherId: null, status: 'submitted',
  },
  {
    id: 'sample-target-3', termId: 'sample-term-2', classId: 'sample-class-g9e',
    learningAreaId: 'sample-sub-bio', strandId: null, subStrandId: null,
    name: 'Biology — Cell biology practical', mode: 'rubric', maxMarks: null,
    teacherId: null, status: 'submitted',
  },
  {
    id: 'sample-target-4', termId: 'sample-term-2', classId: 'sample-class-g8w',
    learningAreaId: 'sample-sub-kis', strandId: null, subStrandId: null,
    name: 'Kiswahili — Uandishi wa insha', mode: 'level', maxMarks: null,
    teacherId: null, status: 'returned',
  },
  {
    id: 'sample-target-5', termId: 'sample-term-1', classId: 'sample-class-g8e',
    learningAreaId: 'sample-sub-maths', strandId: null, subStrandId: null,
    name: 'Mathematics — Term 1 assessment', mode: 'marks', maxMarks: 100,
    teacherId: null, status: 'approved',
  },
  {
    id: 'sample-target-6', termId: 'sample-term-2', classId: 'sample-class-g10s',
    learningAreaId: 'sample-sub-chem', strandId: null, subStrandId: null,
    name: 'Chemistry — Acids, bases and salts', mode: 'level', maxMarks: null,
    teacherId: null, status: 'locked',
  },
];

const LEVELS = ['EE1', 'EE2', 'ME1', 'ME1', 'ME2', 'AE1', 'EE2', 'ME1', 'AE2', 'ME2', 'BE1', 'ME1'];

/** Pre-filled demo results for sample targets (first 12 learners). */
export const sampleResultsFor = (target: AssessmentTargetRow): AssessmentResultRow[] =>
  sampleRoster(target.classId === 'sample-class-g8w' ? 'Grade 8 West' : 'Grade 8 East').map((learner, i) => {
    const slot = i % LEVELS.length;
    const level = LEVELS[slot] ?? 'ME1';
    if (target.mode === 'marks') {
      const score = Math.max(2, Math.round(((target.maxMarks ?? 100) * (8 - (slot % 8))) / 8));
      return { learnerId: learner.id, score, level: null, status: 'entered' as const, remark: i === 3 ? 'Working well — show more working steps.' : null };
    }
    return {
      learnerId: learner.id,
      score: null,
      level,
      status: (i === 10 ? 'absent' : 'entered') as AssessmentResultRow['status'],
      remark: i === 5 ? 'Needs support with multi-step problems.' : null,
    };
  });

/**
 * Demo progress (level codes by term) used only where GET progress does not
 * exist yet. Keyed by learner id → subject code → [T1, T2, T3].
 */
export const SAMPLE_PROGRESS: Record<string, Record<string, Array<string | null>>> = Object.fromEntries(
  SAMPLE_LEARNERS.map((learner, li) => [
    learner.id,
    Object.fromEntries(
      SAMPLE_SUBJECTS.slice(0, 6).map((subject, si) => {
        const base = (li + si) % LEVELS.length;
        return [subject.code, [LEVELS[base % LEVELS.length] ?? 'ME1', LEVELS[(base + 1) % LEVELS.length] ?? 'ME1', LEVELS[(base + 2) % LEVELS.length] ?? 'ME1']];
      }),
    ),
  ]),
);

export const SAMPLE_ATTENDANCE_TODAY = [
  { className: 'Grade 8 East', present: 36, absent: 1, late: 1, excused: 0, total: 38 },
  { className: 'Grade 8 West', present: 34, absent: 2, late: 0, excused: 0, total: 36 },
  { className: 'Grade 9 East', present: 33, absent: 0, late: 1, excused: 0, total: 34 },
  { className: 'Grade 10 South', present: 29, absent: 1, late: 1, excused: 0, total: 31 },
];

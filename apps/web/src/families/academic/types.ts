/**
 * Academic Workspace — API row types.
 *
 * Field names match the Drizzle rows returned by the API (camelCase).
 * Request bodies use the snake_case Zod schemas in `@hsms/shared`.
 * See docs/design/ACADEMIC-WORKSPACE.md §7 for the endpoint map.
 */

export interface AcademicYearRow {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  status: 'planned' | 'active' | 'closed' | 'archived';
}

export interface TermRow {
  id: string;
  academicYearId: string;
  name: string;
  sequence: number;
  startDate: string;
  endDate: string;
  status: 'planned' | 'active' | 'closed';
}

export interface GradeLevelRow {
  id: string;
  name: string;
  schoolLevel: string | null;
  sequence: number;
  isLegacy: boolean;
}

export interface StreamRow {
  id: string;
  name: string;
  code: string | null;
  isActive: boolean;
}

export interface SubjectRow {
  id: string;
  code: string;
  name: string;
  category: string | null;
  departmentId: string | null;
  isCompulsory: boolean;
  isActive: boolean;
}

export interface ClassRow {
  id: string;
  academicYearId: string;
  gradeLevelId: string;
  streamId: string | null;
  name: string;
  classTeacherId: string | null;
  roomId: string | null;
  capacity: number;
}

export interface DepartmentRow {
  id: string;
  name: string;
  headStaffId: string | null;
}

export interface StaffRow {
  id: string;
  employeeNo: string;
  tscNo: string | null;
  firstName: string;
  lastName: string;
  gender: string | null;
  phone: string | null;
  email: string | null;
  departmentId: string | null;
  employmentType: string;
  status: string;
  hiredOn: string | null;
}

export interface LearningAreaRow {
  id: string;
  name: string;
  code?: string | null;
}

export interface StrandRow {
  id: string;
  learningAreaId: string;
  gradeLevelId: string | null;
  name: string;
  sequence: number;
}

export interface SubStrandRow {
  id: string;
  strandId: string;
  name: string;
  sequence: number;
}

export interface OutcomeRow {
  id: string;
  subStrandId: string;
  code: string;
  description: string;
}

export interface CompetencyRow {
  id: string;
  name: string;
  description: string | null;
  sequence: number;
}

export interface RubricRow {
  id: string;
  name: string;
  learningAreaId: string | null;
  scaleId: string | null;
  derivationRule: string;
}

export type StudentStatus = 'active' | 'transferred' | 'suspended' | 'graduated' | 'withdrawn';

export interface StudentRow {
  id: string;
  admissionNo: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  gender?: 'female' | 'male' | 'other';
  dateOfBirth?: string;
  nationality?: string | null;
  status: StudentStatus;
  admissionDate?: string;
  previousSchool?: string | null;
  residence?: 'day' | 'boarder';
  photoUrl?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export interface AttendanceSessionRow {
  id: string;
  classId: string;
  date: string;
  periodId: string | null;
  takenBy: string | null;
  submittedAt: string | null;
}

export interface AttendanceRecordRow {
  id?: string;
  studentId: string;
  status: AttendanceStatus;
  note: string | null;
}

export interface AttendanceSummaryRow {
  studentId: string;
  present: number;
  absent: number;
  late: number;
  excused: number;
  total: number;
}

export type TargetStatus = 'draft' | 'submitted' | 'returned' | 'approved' | 'locked';
export type TargetMode = 'marks' | 'level' | 'rubric';

export interface AssessmentTargetRow {
  id: string;
  termId: string;
  classId: string;
  learningAreaId: string;
  strandId: string | null;
  subStrandId: string | null;
  name: string;
  mode: TargetMode;
  maxMarks: number | null;
  teacherId: string | null;
  status: TargetStatus;
}

export type ResultStatus = 'entered' | 'absent' | 'exempt';

export interface AssessmentResultRow {
  learnerId: string;
  score: number | null;
  level: string | null;
  status: ResultStatus;
  remark: string | null;
}

export interface ReportFormRow {
  id: string;
  learnerId: string;
  termId: string;
  classId: string;
  templateId: string | null;
  classTeacherRemark: string | null;
  principalRemark: string | null;
  status: 'draft' | 'approved' | 'published';
  generatedAt: string | null;
  publishedAt: string | null;
}

export interface PrintPerformanceRow {
  learningAreaId: string;
  strandId: string | null;
  score: number | null;
  level: string | null;
  status: ResultStatus;
  remark: string | null;
}

export interface PrintReport {
  report: ReportFormRow;
  learner: { id: string; admission_no: string; name: string };
  performance: PrintPerformanceRow[];
}

export interface TimetablePeriodRow {
  id: string;
  name: string;
  startTime: string;
  endTime: string;
  isBreak: boolean;
  sequence: number;
}

export interface TimetableRoomRow {
  id: string;
  name: string;
  type: string | null;
  capacity: number;
}

export interface TimetableEntryRow {
  id: string;
  termId: string;
  classId: string;
  subjectId: string | null;
  teacherId: string | null;
  roomId: string | null;
  dayOfWeek: number;
  periodId: string;
}

export interface NotificationRow {
  id: string;
  title: string;
  body: string | null;
  link: string | null;
  readAt: string | null;
  createdAt: string;
}

/** Backend capabilities the Academic UI depends on but that do not exist yet. */
export const BACKEND_DEPENDENCIES = {
  targetList:
    'GET /assessment-targets (list, scoped) — not implemented. Planning and Review lists use clearly labelled sample targets until this ships.',
  targetSubmit:
    'POST /assessment-targets/:id/submit (draft → submitted) — not implemented. “Submit for review” saves the draft and explains the missing transition.',
  ratingScales:
    'GET/POST /rating-scales — not implemented. The Setup rating-scale tab is read-only using @hsms/shared DEFAULT_RATING_LEVELS.',
  progress:
    'GET /learners/:id/progress — not implemented. Progress pages use labelled sample data computed with @hsms/shared CBC helpers.',
  teacherClassScope:
    'Learner/class/subject list endpoints reject ASSIGNED_* scopes (students.service throws for ASSIGNED_CLASSES). Teacher context selects fall back to labelled sample options when the API returns 403.',
  hodGrants:
    'DEFAULT_ROLE_GRANTS has no HOD entry and CLASS_TEACHER lacks attendance/report-remark actions. The UI is permission-driven; affected pages show an access-denied state. Grant changes are a school/Admin decision, not made here.',
} as const;

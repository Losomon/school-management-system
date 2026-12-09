/**
 * Academic Workspace data hooks — thin, typed wrappers over the existing
 * REST API (see docs/design/ACADEMIC-WORKSPACE.md §7). Server state only;
 * no business rules beyond what `@hsms/shared` already encodes.
 */
import { useQuery } from '@tanstack/react-query';
import { api, apiPage } from '../../lib/api';
import type {
  AcademicYearRow,
  AttendanceSessionRow,
  ClassRow,
  CompetencyRow,
  DepartmentRow,
  GradeLevelRow,
  LearningAreaRow,
  OutcomeRow,
  ReportFormRow,
  RubricRow,
  StaffRow,
  StrandRow,
  StreamRow,
  StudentRow,
  SubStrandRow,
  SubjectRow,
  TermRow,
  TimetableEntryRow,
  TimetablePeriodRow,
  TimetableRoomRow,
} from './types';

const list = async <T,>(path: string): Promise<T[]> => api<T[]>(path);

export function useAcademicYears() {
  return useQuery({
    queryKey: ['academic-years'],
    queryFn: () => apiPage<AcademicYearRow>('/academic-years?page=1&page_size=50'),
    staleTime: 60_000,
  });
}

export function useTerms(yearId: string) {
  return useQuery({
    queryKey: ['terms', yearId],
    queryFn: () =>
      apiPage<TermRow>(`/terms?page=1&page_size=50${yearId ? `&academic_year_id=${yearId}` : ''}`),
    enabled: !!yearId,
    staleTime: 60_000,
  });
}

export function useGradeLevels() {
  return useQuery({
    queryKey: ['grade-levels'],
    queryFn: () => apiPage<GradeLevelRow>('/grade-levels?page=1&page_size=100'),
    staleTime: 300_000,
  });
}

export function useStreams() {
  return useQuery({
    queryKey: ['streams'],
    queryFn: () => apiPage<StreamRow>('/streams?page=1&page_size=100'),
    staleTime: 300_000,
  });
}

export function useSubjects(q = '') {
  return useQuery({
    queryKey: ['subjects', q],
    queryFn: () =>
      apiPage<SubjectRow>(`/subjects?page=1&page_size=200${q ? `&q=${encodeURIComponent(q)}` : ''}`),
    staleTime: 120_000,
  });
}

export function useClasses(yearId: string, q = '') {
  const params = new URLSearchParams({ page: '1', page_size: '100' });
  if (yearId) params.set('academic_year_id', yearId);
  if (q) params.set('q', q);
  return useQuery({
    queryKey: ['classes', yearId, q],
    queryFn: () => apiPage<ClassRow>(`/classes?${params}`),
    staleTime: 120_000,
  });
}

export function useDepartments() {
  return useQuery({
    queryKey: ['departments'],
    queryFn: () => apiPage<DepartmentRow>('/departments?page=1&page_size=100'),
    staleTime: 300_000,
  });
}

export function useStaff(departmentId = '') {
  return useQuery({
    queryKey: ['staff', departmentId],
    queryFn: () =>
      apiPage<StaffRow>(
        `/staff?page=1&page_size=200&status=active${departmentId ? `&department_id=${departmentId}` : ''}`,
      ),
    staleTime: 120_000,
  });
}

export function useLearningAreas() {
  return useQuery({
    queryKey: ['learning-areas'],
    queryFn: () => list<LearningAreaRow>('/learning-areas'),
    staleTime: 300_000,
  });
}

export function useStrands(learningAreaId: string) {
  return useQuery({
    queryKey: ['strands', learningAreaId],
    queryFn: () => list<StrandRow>(`/learning-areas/${learningAreaId}/strands`),
    enabled: !!learningAreaId,
    staleTime: 120_000,
  });
}

export function useSubStrands(strandId: string) {
  return useQuery({
    queryKey: ['sub-strands', strandId],
    queryFn: () => list<SubStrandRow>(`/strands/${strandId}/sub-strands`),
    enabled: !!strandId,
    staleTime: 120_000,
  });
}

export function useOutcomes(subStrandId: string) {
  return useQuery({
    queryKey: ['outcomes', subStrandId],
    queryFn: () => list<OutcomeRow>(`/sub-strands/${subStrandId}/outcomes`),
    enabled: !!subStrandId,
    staleTime: 120_000,
  });
}

export function useCompetencies() {
  return useQuery({
    queryKey: ['competencies'],
    queryFn: () => apiPage<CompetencyRow>('/competencies?page=1&page_size=100'),
    staleTime: 300_000,
  });
}

export function useRubrics() {
  return useQuery({
    queryKey: ['rubrics'],
    queryFn: () => apiPage<RubricRow>('/rubrics?page=1&page_size=100'),
    staleTime: 300_000,
  });
}

export interface StudentListParams {
  page: number;
  pageSize?: number;
  q?: string;
  status?: string;
  classId?: string;
  gradeLevelId?: string;
}

export function useStudents(params: StudentListParams) {
  const search = new URLSearchParams({
    page: String(params.page),
    page_size: String(params.pageSize ?? 25),
  });
  if (params.q?.trim()) search.set('q', params.q.trim());
  if (params.status) search.set('status', params.status);
  if (params.classId) search.set('class_id', params.classId);
  if (params.gradeLevelId) search.set('grade_level_id', params.gradeLevelId);
  const qs = search.toString();
  return useQuery({
    queryKey: ['students', qs],
    queryFn: () => apiPage<StudentRow>(`/students?${qs}`),
    placeholderData: (prev) => prev,
  });
}

export function useStudent(id: string) {
  return useQuery({
    queryKey: ['student', id],
    queryFn: () => api<StudentRow>(`/students/${id}`),
    enabled: !!id && !id.startsWith('sample-'),
  });
}

export interface AttendanceSessionsParams {
  page: number;
  pageSize?: number;
  classId?: string;
  date?: string;
  from?: string;
  to?: string;
}

export function useAttendanceSessions(params: AttendanceSessionsParams) {
  const search = new URLSearchParams({
    page: String(params.page),
    page_size: String(params.pageSize ?? 25),
  });
  if (params.classId) search.set('class_id', params.classId);
  if (params.date) search.set('date', params.date);
  if (params.from) search.set('from', params.from);
  if (params.to) search.set('to', params.to);
  const qs = search.toString();
  return useQuery({
    queryKey: ['attendance-sessions', qs],
    queryFn: () => apiPage<AttendanceSessionRow>(`/attendance/sessions?${qs}`),
    placeholderData: (prev) => prev,
  });
}

export function useReportForms(params: { page: number; termId?: string; classId?: string; status?: string }) {
  const search = new URLSearchParams({ page: String(params.page), page_size: '25' });
  if (params.termId) search.set('term_id', params.termId);
  if (params.classId) search.set('class_id', params.classId);
  if (params.status) search.set('status', params.status);
  const qs = search.toString();
  return useQuery({
    queryKey: ['report-forms', qs],
    queryFn: () => apiPage<ReportFormRow>(`/report-forms?${qs}`),
    placeholderData: (prev) => prev,
  });
}

export function useTimetablePeriods() {
  return useQuery({
    queryKey: ['timetable-periods'],
    queryFn: () => list<TimetablePeriodRow>('/periods'),
    staleTime: 600_000,
  });
}

export function useTimetableRooms() {
  return useQuery({
    queryKey: ['timetable-rooms'],
    queryFn: () => list<TimetableRoomRow>('/rooms'),
    staleTime: 600_000,
  });
}

export function useTimetableEntries(termId: string, classId: string) {
  const search = new URLSearchParams();
  if (termId) search.set('term_id', termId);
  if (classId) search.set('class_id', classId);
  const qs = search.toString();
  return useQuery({
    queryKey: ['timetable-entries', qs],
    queryFn: () => list<TimetableEntryRow>(`/entries${qs ? `?${qs}` : ''}`),
    enabled: !!(termId || classId),
  });
}

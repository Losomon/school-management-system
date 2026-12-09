import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Archive,
  Download,
  Eye,
  Pencil,
  Plus,
  Search,
  UserPlus,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { createStudentSchema } from '@hsms/shared';
import { Can } from '../../../components/Can';
import {
  ActionBar,
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  ConfirmDialog,
  Drawer,
  EmptyState,
  FormField,
  FormLayout,
  Input,
  Modal,
  Pagination,
  Select,
  Skeleton,
} from '../../../components/ui';
import { api, send } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';
import {
  ContextBar,
  PageHeader,
  QueryError,
  SampleBanner,
  downloadCsv,
  formatDateKe,
} from '../components';
import { useClasses, useGradeLevels, useStudent, useStudents } from '../hooks';
import { SAMPLE_LEARNERS, isUuid, learnerName } from '../sample';
import { useAcademic } from '../store';
import type { StudentRow, StudentStatus } from '../types';

type Gender = 'female' | 'male' | 'other';

interface StudentForm {
  admissionNo: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: Gender;
  dateOfBirth: string;
  nationality: string;
  status: StudentStatus;
  admissionDate: string;
  previousSchool: string;
  residence: 'day' | 'boarder';
}

const today = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const emptyForm = (): StudentForm => ({
  admissionNo: '',
  firstName: '',
  middleName: '',
  lastName: '',
  gender: 'female',
  dateOfBirth: '',
  nationality: 'Kenyan',
  status: 'active',
  admissionDate: today(),
  previousSchool: '',
  residence: 'day',
});

const STATUS_LABELS: Record<StudentStatus, string> = {
  active: 'Active',
  transferred: 'Transferred',
  suspended: 'Suspended',
  graduated: 'Graduated',
  withdrawn: 'Withdrawn',
};

const STATUS_VARIANTS: Record<StudentStatus, 'success' | 'info' | 'warning' | 'primary' | 'slate'> = {
  active: 'success',
  transferred: 'info',
  suspended: 'warning',
  graduated: 'primary',
  withdrawn: 'slate',
};

const PAGE_SIZE = 25;

export default function Learners() {
  const { can } = useAuth();
  const ctx = useAcademic();
  const queryClient = useQueryClient();
  const [searchParams] = useSearchParams();

  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(searchParams.get('q') ?? '');
  const [statusFilter, setStatusFilter] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<StudentRow | null>(null);
  const [form, setForm] = useState<StudentForm>(emptyForm());
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [archiving, setArchiving] = useState<StudentRow | null>(null);

  const gradeLevelsQ = useGradeLevels();
  const classesQ = useClasses(ctx.yearId);

  const learnersQ = useStudents({
    page,
    pageSize: PAGE_SIZE,
    q: search,
    status: statusFilter || undefined,
    gradeLevelId: gradeFilter || undefined,
    classId: ctx.classId && isUuid(ctx.classId) ? ctx.classId : undefined,
  });

  const viewingSample = viewingId ? SAMPLE_LEARNERS.find((l) => l.id === viewingId) : undefined;
  const viewingLiveQ = useStudent(viewingId ?? '');

  const apiFailed = learnersQ.isError;
  const usingSample = apiFailed || (!learnersQ.isLoading && !learnersQ.data);
  const liveRows: StudentRow[] = learnersQ.data?.data ?? [];
  const sampleRows = useMemo(() => {
    let rows = SAMPLE_LEARNERS;
    const q = search.trim().toLowerCase();
    if (q) rows = rows.filter((l) => learnerName(l).toLowerCase().includes(q) || l.admissionNo.includes(q));
    if (statusFilter) rows = rows.filter((l) => l.status === statusFilter);
    return rows.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  }, [search, statusFilter, page]);
  const rows = usingSample ? sampleRows : liveRows;
  const total = usingSample ? SAMPLE_LEARNERS.length : (learnersQ.data?.meta.total ?? 0);
  const hasFilters = !!search || !!statusFilter || !!gradeFilter || !!ctx.classId;

  const saveMutation = useMutation({
    mutationFn: (vars: { id: string | null; body: Record<string, unknown> }) =>
      api<StudentRow>(vars.id ? `/students/${vars.id}` : '/students', send(vars.id ? 'PATCH' : 'POST', vars.body)),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['students'] });
      setShowForm(false);
      setEditing(null);
      setForm(emptyForm());
      ctx.notify(editing ? 'Learner updated.' : 'Learner added to the register.');
    },
    onError: (err) => ctx.notify(err instanceof Error ? err.message : 'Save failed.', 'error'),
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => api(`/students/${id}`, { method: 'DELETE' }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['students'] });
      setArchiving(null);
      ctx.notify('Learner archived. They no longer appear in the active register.');
    },
    onError: (err) => ctx.notify(err instanceof Error ? err.message : 'Archive failed.', 'error'),
  });

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm());
    setFormErrors({});
    setShowForm(true);
  };

  const openEdit = (s: StudentRow) => {
    setEditing(s);
    setForm({
      admissionNo: s.admissionNo,
      firstName: s.firstName,
      middleName: s.middleName ?? '',
      lastName: s.lastName,
      gender: s.gender ?? 'female',
      dateOfBirth: s.dateOfBirth?.slice(0, 10) ?? '',
      nationality: s.nationality ?? '',
      status: s.status,
      admissionDate: s.admissionDate?.slice(0, 10) ?? '',
      previousSchool: s.previousSchool ?? '',
      residence: s.residence ?? 'day',
    });
    setFormErrors({});
    setShowForm(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const body = {
      admission_no: form.admissionNo.trim(),
      first_name: form.firstName.trim(),
      middle_name: form.middleName.trim() || undefined,
      last_name: form.lastName.trim(),
      gender: form.gender,
      date_of_birth: form.dateOfBirth,
      nationality: form.nationality.trim() || undefined,
      status: form.status,
      admission_date: form.admissionDate,
      previous_school: form.previousSchool.trim() || undefined,
      residence: form.residence,
    };
    const schema = editing
      ? createStudentSchema.partial()
      : createStudentSchema;
    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      const errs: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        const path = issue.path[0];
        if (typeof path === 'string') errs[path] = issue.message;
      }
      setFormErrors(errs);
      return;
    }
    saveMutation.mutate({ id: editing?.id ?? null, body: parsed.data as unknown as Record<string, unknown> });
  };

  const exportCsv = () => {
    downloadCsv(
      'learners.csv',
      ['Admission no.', 'Name', 'Gender', 'Date of birth', 'Residence', 'Status'],
      rows.map((s) => [
        s.admissionNo,
        learnerName(s),
        s.gender ?? '',
        s.dateOfBirth ?? '',
        s.residence ?? '',
        STATUS_LABELS[s.status],
      ]),
    );
    ctx.notify(`Exported ${rows.length} learner record(s) on this page to CSV.`);
  };

  const viewing: StudentRow | undefined = viewingSample ?? viewingLiveQ.data;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Learners"
        description="The learner register for the selected class and year. Open a learner for their profile, progress and report forms."
        actions={
          <>
            <Can permission="students.create">
              <Button icon={<Plus size={16} />} onClick={openCreate} disabled={usingSample}>
                Add learner
              </Button>
            </Can>
            <Can permission="students.export">
              <Button variant="secondary" icon={<Download size={16} />} onClick={exportCsv}>
                Export CSV
              </Button>
            </Can>
          </>
        }
      />

      <ContextBar />

      {usingSample && (
        <SampleBanner>
          The learner API could not be read with your scope (teachers with assigned-class scope
          are currently rejected by <code>students.service</code> — dependency:{' '}
          <em>teacherClassScope</em>). Sample learners are shown so the page remains testable;
          create/edit/archive are disabled until the live register loads.
        </SampleBanner>
      )}

      <Card padding="none">
        <CardBody className="space-y-4">
          <div className="grid gap-3 md:grid-cols-4">
            <div className="md:col-span-2">
              <label htmlFor="learner-search" className="label mb-1.5">Search learners</label>
              <div className="relative">
                <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                <input
                  id="learner-search"
                  type="search"
                  value={search}
                  onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                  placeholder="Name or admission number"
                  className="input pl-9"
                />
              </div>
            </div>
            <div>
              <label htmlFor="learner-status" className="label mb-1.5">Status</label>
              <Select
                id="learner-status"
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                options={[
                  { value: '', label: 'All statuses' },
                  ...Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label })),
                ]}
              />
            </div>
            <div>
              <label htmlFor="learner-grade" className="label mb-1.5">Grade level</label>
              <Select
                id="learner-grade"
                value={gradeFilter}
                onChange={(e) => { setGradeFilter(e.target.value); setPage(1); }}
                options={[
                  { value: '', label: 'All grades' },
                  ...(gradeLevelsQ.data?.data ?? []).map((g) => ({ value: g.id, label: g.name })),
                ]}
                placeholder="All grades"
              />
            </div>
          </div>
          {hasFilters && (
            <p className="text-xs text-slate-500" role="status">
              Filters active · class scope: {ctx.classId ? 'selected class' : 'all classes'}
              {classesQ.data ? ` · ${classesQ.data.data.length} live classes known` : ''}
            </p>
          )}
        </CardBody>

        {learnersQ.isError && !usingSample && (
          <div className="px-4 pb-2"><QueryError error={learnersQ.error} onRetry={() => void learnersQ.refetch()} /></div>
        )}

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Learner</th>
                <th scope="col">Admission no.</th>
                <th scope="col" className="hidden md:table-cell">Date of birth</th>
                <th scope="col" className="hidden lg:table-cell">Admitted</th>
                <th scope="col" className="hidden sm:table-cell">Residence</th>
                <th scope="col">Status</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {learnersQ.isLoading && !usingSample ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10">
                    <div className="flex items-center justify-center gap-2 text-sm text-slate-500" role="status">
                      <Skeleton variant="circular" width={20} height={20} /> Loading learner records…
                    </div>
                  </td>
                </tr>
              ) : rows.length === 0 ? (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={<UserPlus size={40} aria-hidden="true" />}
                      title={hasFilters ? 'No matching learners' : 'No learner records yet'}
                      description={hasFilters ? 'Change your search or filters.' : 'Add a learner to begin building the register.'}
                      action={
                        <Can permission="students.create">
                          <Button icon={<Plus size={16} />} onClick={openCreate} disabled={usingSample}>Add learner</Button>
                        </Can>
                      }
                    />
                  </td>
                </tr>
              ) : (
                rows.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <span className="avatar avatar-md" aria-hidden="true">
                          {s.firstName.charAt(0)}{s.lastName.charAt(0)}
                        </span>
                        <div>
                          <p className="font-medium text-slate-900">{learnerName(s)}</p>
                          {s.gender && <p className="text-xs capitalize text-slate-500">{s.gender}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="font-medium text-slate-700">{s.admissionNo}</td>
                    <td className="hidden md:table-cell">{s.dateOfBirth ? formatDateKe(s.dateOfBirth) : '—'}</td>
                    <td className="hidden lg:table-cell">{s.admissionDate ? formatDateKe(s.admissionDate) : '—'}</td>
                    <td className="hidden capitalize sm:table-cell">{s.residence ?? '—'}</td>
                    <td><Badge variant={STATUS_VARIANTS[s.status]} dot>{STATUS_LABELS[s.status]}</Badge></td>
                    <td>
                      <div className="flex justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`View ${learnerName(s)}`}
                          onClick={() => setViewingId(s.id)}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <Eye size={18} aria-hidden="true" />
                        </button>
                        <Can permission="students.update">
                          <button
                            type="button"
                            aria-label={`Edit ${learnerName(s)}`}
                            disabled={usingSample}
                            onClick={() => openEdit(s)}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-40"
                          >
                            <Pencil size={18} aria-hidden="true" />
                          </button>
                        </Can>
                        <Can permission="students.delete">
                          <button
                            type="button"
                            aria-label={`Archive ${learnerName(s)}`}
                            disabled={usingSample}
                            onClick={() => setArchiving(s)}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-40"
                          >
                            <Archive size={18} aria-hidden="true" />
                          </button>
                        </Can>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} disabled={learnersQ.isLoading} />
      </Card>

      {/* Create / edit */}
      {showForm && (
        <Modal isOpen onClose={() => setShowForm(false)} title={editing ? 'Edit learner details' : 'Add learner'} size="lg">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <FormLayout columns={2}>
              <FormField label="Admission number" required error={formErrors.admission_no}>
                <Input autoFocus value={form.admissionNo} onChange={(e) => setForm({ ...form, admissionNo: e.target.value })} error={formErrors.admission_no} />
              </FormField>
              <FormField label="First name" required error={formErrors.first_name}>
                <Input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} error={formErrors.first_name} />
              </FormField>
              <FormField label="Middle name" error={formErrors.middle_name}>
                <Input value={form.middleName} onChange={(e) => setForm({ ...form, middleName: e.target.value })} error={formErrors.middle_name} />
              </FormField>
              <FormField label="Last name" required error={formErrors.last_name}>
                <Input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} error={formErrors.last_name} />
              </FormField>
              <FormField label="Gender" required error={formErrors.gender}>
                <Select value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })} options={[
                  { value: 'female', label: 'Female' },
                  { value: 'male', label: 'Male' },
                  { value: 'other', label: 'Other' },
                ]} error={formErrors.gender} />
              </FormField>
              <FormField label="Residence">
                <Select value={form.residence} onChange={(e) => setForm({ ...form, residence: e.target.value as 'day' | 'boarder' })} options={[
                  { value: 'day', label: 'Day scholar' },
                  { value: 'boarder', label: 'Boarder' },
                ]} />
              </FormField>
              <FormField label="Date of birth" required error={formErrors.date_of_birth}>
                <Input required type="date" max={today()} value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} error={formErrors.date_of_birth} />
              </FormField>
              <FormField label="Admission date" required error={formErrors.admission_date}>
                <Input required type="date" value={form.admissionDate} onChange={(e) => setForm({ ...form, admissionDate: e.target.value })} error={formErrors.admission_date} />
              </FormField>
              <FormField label="Nationality" error={formErrors.nationality}>
                <Input value={form.nationality} onChange={(e) => setForm({ ...form, nationality: e.target.value })} error={formErrors.nationality} />
              </FormField>
              <FormField label="Previous school" error={formErrors.previous_school}>
                <Input value={form.previousSchool} onChange={(e) => setForm({ ...form, previousSchool: e.target.value })} error={formErrors.previous_school} />
              </FormField>
              <FormField label="Record status" className="sm:col-span-2">
                <Select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as StudentStatus })} options={Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))} />
              </FormField>
            </FormLayout>
            <ActionBar>
              <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
              <Button type="submit" loading={saveMutation.isPending}>{editing ? 'Save changes' : 'Add learner'}</Button>
            </ActionBar>
          </form>
        </Modal>
      )}

      {/* View drawer */}
      <Drawer isOpen={!!viewingId} onClose={() => setViewingId(null)} title={viewing ? learnerName(viewing) : 'Learner'}>
        {viewingLiveQ.isLoading && !viewingSample && (
          <p className="text-sm text-slate-500" role="status">Loading learner…</p>
        )}
        {viewingLiveQ.isError && !viewingSample && (
          <Alert variant="error">Could not load this learner: {viewingLiveQ.error instanceof Error ? viewingLiveQ.error.message : 'unknown error'}</Alert>
        )}
        {viewing && (
          <div className="space-y-4">
            {isUuid(viewing.id) && <Badge variant="success" size="sm">Live record</Badge>}
            {viewingSample && <Badge variant="warning" size="sm">Sample record</Badge>}
            <dl className="grid grid-cols-2 gap-4 text-sm">
              <div><dt className="text-slate-500">Admission no.</dt><dd className="font-medium text-slate-900">{viewing.admissionNo}</dd></div>
              <div><dt className="text-slate-500">Status</dt><dd><Badge variant={STATUS_VARIANTS[viewing.status]} dot>{STATUS_LABELS[viewing.status]}</Badge></dd></div>
              <div><dt className="text-slate-500">Gender</dt><dd className="capitalize text-slate-900">{viewing.gender ?? '—'}</dd></div>
              <div><dt className="text-slate-500">Residence</dt><dd className="capitalize text-slate-900">{viewing.residence ?? '—'}</dd></div>
              <div><dt className="text-slate-500">Date of birth</dt><dd className="text-slate-900">{viewing.dateOfBirth ? formatDateKe(viewing.dateOfBirth) : '—'}</dd></div>
              <div><dt className="text-slate-500">Admitted</dt><dd className="text-slate-900">{viewing.admissionDate ? formatDateKe(viewing.admissionDate) : '—'}</dd></div>
              <div><dt className="text-slate-500">Nationality</dt><dd className="text-slate-900">{viewing.nationality ?? '—'}</dd></div>
              <div><dt className="text-slate-500">Previous school</dt><dd className="text-slate-900">{viewing.previousSchool ?? '—'}</dd></div>
            </dl>
            <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
              <Link to={`/academics/learners/${viewing.id}`} className="btn btn-primary">Open full profile</Link>
              <Can permission="students.update">
                <Button variant="secondary" disabled={usingSample} onClick={() => { setViewingId(null); openEdit(viewing); }}>Edit details</Button>
              </Can>
            </div>
            {!can('students.view') && (
              <Alert variant="warning">Your role cannot view full learner records — this summary may be incomplete.</Alert>
            )}
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        isOpen={!!archiving}
        onClose={() => setArchiving(null)}
        onConfirm={() => archiving && archiveMutation.mutate(archiving.id)}
        title="Archive learner?"
        message={`Archive ${archiving ? learnerName(archiving) : ''} (${archiving?.admissionNo ?? ''})? The learner will no longer appear in the active register. This is audited and can be reversed by an administrator.`}
        confirmLabel="Archive learner"
        variant="danger"
        loading={archiveMutation.isPending}
      />
    </div>
  );
}

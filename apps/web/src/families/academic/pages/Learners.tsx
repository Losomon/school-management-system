import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, Pencil, Plus, Search, Download, Filter, Eye, UserPlus } from 'lucide-react';
import { Can } from '../../../components/Can';
import { Modal } from '../../../components/Modal';
import { Pagination } from '../../../components/Pagination';
import { Table } from '../../../components/Table';
import { api, apiPage } from '../../../lib/api';
import {
  Card,
  CardBody,
  CardHeader,
  Button,
  Input,
  Select,
  Badge,
  FormField,
  FormLayout,
  ActionBar,
  Alert,
  EmptyState,
  Skeleton,
  formatDate,
} from '../../../components/ui';

type StudentStatus = 'active' | 'transferred' | 'suspended' | 'graduated' | 'withdrawn';
type StudentGender = 'female' | 'male' | 'other';

interface Student {
  id: string;
  admissionNo: string;
  firstName: string;
  middleName: string | null;
  lastName: string;
  gender?: StudentGender;
  dateOfBirth?: string;
  nationality?: string | null;
  status: StudentStatus;
  admissionDate?: string;
  previousSchool?: string | null;
  residence?: 'day' | 'boarder';
  className?: string;
  gradeLevel?: string;
  streamName?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface StudentListResponse {
  data: Student[];
  meta: { total: number; page: number; page_size: number; total_pages: number };
}

interface StudentForm {
  admissionNo: string;
  firstName: string;
  middleName: string;
  lastName: string;
  gender: StudentGender;
  dateOfBirth: string;
  nationality: string;
  status: StudentStatus;
  admissionDate: string;
  previousSchool: string;
}

const today = () => {
  const date = new Date();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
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
});

const statusLabels: Record<StudentStatus, string> = {
  active: 'Active',
  transferred: 'Transferred',
  suspended: 'Suspended',
  graduated: 'Graduated',
  withdrawn: 'Withdrawn',
};

const statusStyles: Record<StudentStatus, string> = {
  active: 'success',
  transferred: 'info',
  suspended: 'warning',
  graduated: 'primary',
  withdrawn: 'slate',
};

function displayDate(value: string) {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' }).format(
    new Date(`${value.slice(0, 10)}T00:00:00Z`),
  );
}

export default function Learners() {
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [gradeFilter, setGradeFilter] = useState('');
  const [streamFilter, setStreamFilter] = useState('');
  const [residenceFilter, setResidenceFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [form, setForm] = useState<StudentForm>(emptyForm);
  const [filtersOpen, setFiltersOpen] = useState(false);

  const learnersQuery = useQuery({
    queryKey: ['students', page, search, statusFilter, gradeFilter, streamFilter, residenceFilter],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        page_size: '25',
        ...(search.trim() ? { q: search.trim() } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(gradeFilter ? { grade_level_id: gradeFilter } : {}),
        ...(streamFilter ? { stream_id: streamFilter } : {}),
        ...(residenceFilter ? { residence: residenceFilter } : {}),
      });
      return apiPage<Student, StudentListResponse['meta']>(`/students?${params}`);
    },
  });

  const saveMutation = useMutation({
    mutationFn: ({ id, values }: { id: string | null; values: StudentForm }) =>
      api<Student>(id ? `/students/${id}` : '/students', {
        method: id ? 'PATCH' : 'POST',
        body: JSON.stringify({
          ...values,
          middleName: values.middleName || null,
          nationality: values.nationality || null,
          previousSchool: values.previousSchool || null,
        }),
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['students'] });
      setShowForm(false);
      setEditingStudent(null);
      setForm(emptyForm());
    },
  });

  const archiveMutation = useMutation({
    mutationFn: (id: string) => api<void>(`/students/${id}`, { method: 'DELETE' }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['students'] }),
  });

  const students = learnersQuery.data?.data ?? [];
  const total = learnersQuery.data?.meta.total ?? 0;
  const errorMessage = (error: Error | null) => error?.message ?? 'Something went wrong. Please try again.';

  const openCreate = () => {
    setEditingStudent(null);
    setForm(emptyForm());
    saveMutation.reset();
    setShowForm(true);
  };

  const openEdit = (student: Student) => {
    setEditingStudent(student);
    setForm({
      admissionNo: student.admissionNo,
      firstName: student.firstName,
      middleName: student.middleName ?? '',
      lastName: student.lastName,
      gender: student.gender ?? 'female',
      dateOfBirth: student.dateOfBirth?.slice(0, 10) ?? '',
      nationality: student.nationality ?? '',
      status: student.status,
      admissionDate: student.admissionDate?.slice(0, 10) ?? '',
      previousSchool: student.previousSchool ?? '',
    });
    saveMutation.reset();
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingStudent(null);
    setForm(emptyForm());
    saveMutation.reset();
  };

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    saveMutation.mutate({ id: editingStudent?.id ?? null, values: form });
  };

  const handleArchive = (student: Student) => {
    const confirmed = window.confirm(
      `Archive ${student.firstName} ${student.lastName} (${student.admissionNo})? The learner will no longer appear in the active register.`,
    );
    if (confirmed) archiveMutation.mutate(student.id);
  };

  const handleView = (student: Student) => {
    window.location.href = `/students/${student.id}`;
  };

  const hasActiveFilters = statusFilter || gradeFilter || streamFilter || residenceFilter;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <Card>
            <CardBody className="p-4">
              <p className="text-sm font-medium text-primary">Student records</p>
              <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">Learners</h1>
              <p className="mt-1 text-sm text-slate-600">
                Maintain the learner register and admission details.
              </p>
            </CardBody>
          </Card>
        </div>
        <div className="flex flex-wrap gap-2">
          <Can permission="students.create">
            <Button onClick={openCreate} icon={<Plus size={18} />}>
              Add Learner
            </Button>
          </Can>
          <Can permission="students.export">
            <Button variant="outline" icon={<Download size={18} />}>
              Export
            </Button>
          </Can>
          <Button variant="outline" onClick={() => setFiltersOpen(!filtersOpen)} icon={<Filter size={18} />}>
            Filters {hasActiveFilters && <Badge variant="primary">{[statusFilter, gradeFilter, streamFilter, residenceFilter].filter(Boolean).length}</Badge>}
          </Button>
        </div>
      </div>

      {filtersOpen && (
        <Card className="animate-fade-in">
          <CardBody className="pt-0">
            <FormLayout columns={4} className="pb-4">
              <FormField label="Status">
                <Select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                  options={[
                    { value: '', label: 'All statuses' },
                    ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
                  ]}
                  placeholder="All statuses"
                />
              </FormField>
              <FormField label="Grade Level">
                <Select
                  value={gradeFilter}
                  onChange={(e) => { setGradeFilter(e.target.value); setPage(1); }}
                  options={[
                    { value: '', label: 'All grades' },
                    { value: '1', label: 'Grade 7' },
                    { value: '2', label: 'Grade 8' },
                    { value: '3', label: 'Grade 9' },
                    { value: '4', label: 'Grade 10' },
                    { value: '5', label: 'Grade 11' },
                    { value: '6', label: 'Grade 12' },
                  ]}
                  placeholder="All grades"
                />
              </FormField>
              <FormField label="Stream">
                <Select
                  value={streamFilter}
                  onChange={(e) => { setStreamFilter(e.target.value); setPage(1); }}
                  options={[
                    { value: '', label: 'All streams' },
                    { value: '1', label: 'A' },
                    { value: '2', label: 'B' },
                    { value: '3', label: 'C' },
                    { value: '4', label: 'D' },
                  ]}
                  placeholder="All streams"
                />
              </FormField>
              <FormField label="Residence">
                <Select
                  value={residenceFilter}
                  onChange={(e) => { setResidenceFilter(e.target.value); setPage(1); }}
                  options={[
                    { value: '', label: 'All' },
                    { value: 'day', label: 'Day' },
                    { value: 'boarder', label: 'Boarder' },
                  ]}
                  placeholder="All"
                />
              </FormField>
            </FormLayout>
            {hasActiveFilters && (
              <div className="border-t border-slate-200 pt-4 flex justify-end">
                <Button variant="ghost" size="sm" onClick={() => {
                  setStatusFilter('');
                  setGradeFilter('');
                  setStreamFilter('');
                  setResidenceFilter('');
                  setPage(1);
                }}>
                  Clear all filters
                </Button>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      <Card>
        <CardBody className="pt-0">
          <div className="border-b border-slate-200 px-5 py-4 sm:flex sm:items-center sm:justify-between">
            <div className="min-w-0 flex-1">
              <label htmlFor="learner-search" className="mb-1.5 block text-sm font-medium text-slate-700">
                Search learners
              </label>
              <div className="relative max-w-md">
                <Search size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" aria-hidden="true" />
                <input
                  id="learner-search"
                  type="search"
                  value={search}
                  onChange={(event) => { setSearch(event.target.value); setPage(1); }}
                  placeholder="Name or admission number"
                  className="input pl-9 pr-10"
                />
              </div>
            </div>
          </div>

          {learnersQuery.isError && (
            <Alert className="m-4">{errorMessage(learnersQuery.error)}</Alert>
          )}
          {archiveMutation.isError && (
            <Alert className="m-4">{errorMessage(archiveMutation.error)}</Alert>
          )}

          <Table>
            <table className="w-full min-w-[760px] text-left">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <tr>
                  <th scope="col" className="px-4 py-3">Learner</th>
                  <th scope="col" className="px-4 py-3">Admission No.</th>
                  <th scope="col" className="px-4 py-3 hidden sm:table-cell">Class</th>
                  <th scope="col" className="px-4 py-3 hidden md:table-cell">Date of Birth</th>
                  <th scope="col" className="px-4 py-3 hidden lg:table-cell">Admitted</th>
                  <th scope="col" className="px-4 py-3">Status</th>
                  <th scope="col" className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {learnersQuery.isLoading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center text-sm text-slate-500">
                      <div className="flex items-center justify-center gap-2">
                        <Skeleton variant="circular" width={20} height={20} />
                        Loading learner records…
                      </div>
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-12 text-center">
                      <EmptyState
                        icon={<UserPlus size={48} className="text-slate-300" />}
                        title={search || hasActiveFilters ? 'No matching learners' : 'No learner records yet'}
                        description={search || hasActiveFilters
                          ? 'Change your search or filters.'
                          : 'Add a learner to begin building the register.'}
                        action={
                          <Can permission="students.create">
                            <Button onClick={openCreate} icon={<Plus size={18} />}>
                              Add Learner
                            </Button>
                          </Can>
                        }
                      />
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr key={student.id} className="transition-colors hover:bg-slate-50/80">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          {student.photoUrl ? (
                            <img src={student.photoUrl} alt="" className="h-10 w-10 rounded-full object-cover" />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-slate-600 font-medium">
                              {student.firstName.charAt(0)}{student.lastName.charAt(0)}
                            </div>
                          )}
                          <div>
                            <p className="font-medium text-slate-900">
                              {[student.firstName, student.middleName, student.lastName].filter(Boolean).join(' ')}
                            </p>
                            {student.gender && (
                              <p className="mt-0.5 text-xs capitalize text-slate-500">{student.gender}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 text-sm font-medium text-slate-700">{student.admissionNo}</td>
                      <td className="px-4 py-3.5 text-sm text-slate-600 hidden sm:table-cell">
                        {student.className || student.gradeLevel ? (
                          <>
                            {student.gradeLevel && <span className="font-medium">{student.gradeLevel}</span>}
                            {student.streamName && <span className="text-slate-400 ml-1">{student.streamName}</span>}
                          </>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-slate-600 hidden md:table-cell">
                        {student.dateOfBirth ? displayDate(student.dateOfBirth) : '—'}
                      </td>
                      <td className="px-4 py-3.5 text-sm text-slate-600 hidden lg:table-cell">
                        {student.admissionDate ? displayDate(student.admissionDate) : '—'}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={statusStyles[student.status] as any}>
                          {statusLabels[student.status]}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex justify-end gap-1">
                          <Can permission="students.view">
                            <button
                              type="button"
                              onClick={() => handleView(student)}
                              aria-label={`View ${student.firstName} ${student.lastName}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                              <Eye size={18} aria-hidden="true" />
                            </button>
                          </Can>
                          <Can permission="students.update">
                            <button
                              type="button"
                              onClick={() => openEdit(student)}
                              aria-label={`Edit ${student.firstName} ${student.lastName}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary"
                            >
                              <Pencil size={18} aria-hidden="true" />
                            </button>
                          </Can>
                          <Can permission="students.delete">
                            <button
                              type="button"
                              onClick={() => handleArchive(student)}
                              disabled={archiveMutation.isPending}
                              aria-label={`Archive ${student.firstName} ${student.lastName}`}
                              className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50"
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
          </Table>

          <Pagination
            page={page}
            pageSize={25}
            total={total}
            onPageChange={setPage}
            disabled={learnersQuery.isLoading}
          />
        </CardBody>
      </Card>

      {showForm && (
        <Modal
          open
          title={editingStudent ? 'Edit learner details' : 'Add learner'}
          className="max-w-2xl"
          onClose={closeForm}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <FormLayout columns={2}>
              <FormField label="Admission number" required>
                <input
                  autoFocus
                  required
                  maxLength={50}
                  value={form.admissionNo}
                  onChange={(event) => setForm({ ...form, admissionNo: event.target.value })}
                  className="input"
                />
              </FormField>
              <FormField label="First name" required>
                <input
                  required
                  maxLength={100}
                  value={form.firstName}
                  onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                  className="input"
                />
              </FormField>
              <FormField label="Middle name">
                <input
                  maxLength={100}
                  value={form.middleName}
                  onChange={(event) => setForm({ ...form, middleName: event.target.value })}
                  className="input"
                />
              </FormField>
              <FormField label="Last name" required>
                <input
                  required
                  maxLength={100}
                  value={form.lastName}
                  onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                  className="input"
                />
              </FormField>
              <FormField label="Gender" required>
                <Select
                  required
                  value={form.gender}
                  onChange={(event) => setForm({ ...form, gender: event.target.value as StudentGender })}
                  options={[
                    { value: 'female', label: 'Female' },
                    { value: 'male', label: 'Male' },
                    { value: 'other', label: 'Other' },
                  ]}
                />
              </FormField>
              <FormField label="Date of birth" required>
                <input
                  required
                  type="date"
                  max={today()}
                  value={form.dateOfBirth}
                  onChange={(event) => setForm({ ...form, dateOfBirth: event.target.value })}
                  className="input"
                />
              </FormField>
              <FormField label="Admission date" required>
                <input
                  required
                  type="date"
                  value={form.admissionDate}
                  onChange={(event) => setForm({ ...form, admissionDate: event.target.value })}
                  className="input"
                />
              </FormField>
              <FormField label="Nationality">
                <input
                  maxLength={100}
                  value={form.nationality}
                  onChange={(event) => setForm({ ...form, nationality: event.target.value })}
                  className="input"
                />
              </FormField>
              <FormField label="Previous school">
                <input
                  maxLength={200}
                  value={form.previousSchool}
                  onChange={(event) => setForm({ ...form, previousSchool: event.target.value })}
                  className="input"
                />
              </FormField>
              <FormField label="Record status" className="sm:col-span-2">
                <Select
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value as StudentStatus })}
                  options={Object.entries(statusLabels).map(([value, label]) => ({ value, label }))}
                />
              </FormField>
            </FormLayout>

            {saveMutation.isError && (
              <Alert>{errorMessage(saveMutation.error)}</Alert>
            )}

            <ActionBar>
              <Button type="button" variant="secondary" onClick={closeForm}>
                Cancel
              </Button>
              <Button type="submit" disabled={saveMutation.isPending} loading={saveMutation.isPending}>
                {editingStudent ? 'Save changes' : 'Add learner'}
              </Button>
            </ActionBar>
          </form>
        </Modal>
      )}
    </div>
  );
}
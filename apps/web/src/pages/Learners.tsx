import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Archive, Pencil, Plus, Search } from 'lucide-react';
import { Can } from '../components/Can';
import { Modal } from '../components/Modal';
import { Pagination } from '../components/Pagination';
import { Table } from '../components/Table';
import { api, apiWithMeta } from '../lib/api';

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
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  transferred: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  suspended: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  graduated: 'bg-violet-50 text-violet-700 ring-violet-600/20',
  withdrawn: 'bg-slate-100 text-slate-600 ring-slate-500/20',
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
  const [showForm, setShowForm] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [form, setForm] = useState<StudentForm>(emptyForm);

  const learnersQuery = useQuery({
    queryKey: ['students', page, search, statusFilter],
    queryFn: () => {
      const params = new URLSearchParams({
        page: String(page),
        page_size: '25',
        ...(search.trim() ? { q: search.trim() } : {}),
        ...(statusFilter ? { status: statusFilter } : {}),
      });
      return apiWithMeta<Student[], StudentListResponse['meta']>(`/students?${params}`);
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

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-700">Student records</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">Learners</h1>
          <p className="mt-1 text-sm text-slate-600">
            Maintain the learner register and admission details.
          </p>
        </div>
        <Can permission="students.create">
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2"
          >
            <Plus size={18} aria-hidden="true" />
            Add learner
          </button>
        </Can>
      </header>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-4 sm:flex-row sm:items-end">
          <div className="min-w-0 flex-1">
            <label htmlFor="learner-search" className="mb-1.5 block text-sm font-medium text-slate-700">
              Search learners
            </label>
            <div className="relative">
              <Search
                size={17}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="learner-search"
                type="search"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setPage(1);
                }}
                placeholder="Name or admission number"
                className="min-h-11 w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
              />
            </div>
          </div>
          <div className="sm:w-52">
            <label htmlFor="learner-status" className="mb-1.5 block text-sm font-medium text-slate-700">
              Status
            </label>
            <select
              id="learner-status"
              value={statusFilter}
              onChange={(event) => {
                setStatusFilter(event.target.value);
                setPage(1);
              }}
              className="min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
            >
              <option value="">All statuses</option>
              {Object.entries(statusLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {learnersQuery.isError && (
          <div role="alert" className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            Could not load the learner register. {errorMessage(learnersQuery.error)}
            <button
              type="button"
              onClick={() => void learnersQuery.refetch()}
              className="ml-2 font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        )}
        {archiveMutation.isError && (
          <p role="alert" className="border-b border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            Could not archive learner. {errorMessage(archiveMutation.error)}
          </p>
        )}

        <Table>
          <table className="w-full min-w-[760px] text-left">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="px-4 py-3">Learner</th>
                <th scope="col" className="px-4 py-3">Admission no.</th>
                <th scope="col" className="px-4 py-3">Date of birth</th>
                <th scope="col" className="px-4 py-3">Admitted</th>
                <th scope="col" className="px-4 py-3">Status</th>
                <th scope="col" className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {learnersQuery.isLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center text-sm text-slate-500">
                    Loading learner records…
                  </td>
                </tr>
              ) : students.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <p className="font-medium text-slate-800">
                      {search || statusFilter ? 'No matching learners' : 'No learner records yet'}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {search || statusFilter
                        ? 'Change your search or status filter.'
                        : 'Add a learner to begin building the register.'}
                    </p>
                  </td>
                </tr>
              ) : (
                students.map((student) => (
                  <tr key={student.id} className="transition-colors hover:bg-slate-50/80">
                    <td className="px-4 py-3.5">
                      <p className="font-medium text-slate-900">
                        {[student.firstName, student.middleName, student.lastName].filter(Boolean).join(' ')}
                      </p>
                      {student.gender && (
                        <p className="mt-0.5 text-xs capitalize text-slate-500">{student.gender}</p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-sm font-medium text-slate-700">{student.admissionNo}</td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {student.dateOfBirth ? displayDate(student.dateOfBirth) : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-sm text-slate-600">
                      {student.admissionDate ? displayDate(student.admissionDate) : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${statusStyles[student.status]}`}>
                        {statusLabels[student.status]}
                      </span>
                    </td>
                    <td className="px-4 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Can permission="students.update">
                          <button
                            type="button"
                            onClick={() => openEdit(student)}
                            aria-label={`Edit ${student.firstName} ${student.lastName}`}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-blue-700 hover:bg-blue-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
                          >
                            <Pencil size={15} aria-hidden="true" />
                            <span className="sr-only sm:not-sr-only">Edit</span>
                          </button>
                        </Can>
                        <Can permission="students.delete">
                          <button
                            type="button"
                            onClick={() => handleArchive(student)}
                            disabled={archiveMutation.isPending}
                            aria-label={`Archive ${student.firstName} ${student.lastName}`}
                            className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-slate-500 disabled:opacity-50"
                          >
                            <Archive size={15} aria-hidden="true" />
                            <span className="sr-only sm:not-sr-only">Archive</span>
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
      </section>

      {showForm && (
        <Modal
          open
          title={editingStudent ? 'Edit learner details' : 'Add learner'}
          className="max-w-2xl"
          onClose={closeForm}
        >
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-medium text-slate-700">
                Admission number <span className="text-red-600">*</span>
                <input
                  autoFocus
                  required
                  maxLength={50}
                  value={form.admissionNo}
                  onChange={(event) => setForm({ ...form, admissionNo: event.target.value })}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                First name <span className="text-red-600">*</span>
                <input
                  required
                  maxLength={100}
                  value={form.firstName}
                  onChange={(event) => setForm({ ...form, firstName: event.target.value })}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Middle name
                <input
                  maxLength={100}
                  value={form.middleName}
                  onChange={(event) => setForm({ ...form, middleName: event.target.value })}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Last name <span className="text-red-600">*</span>
                <input
                  required
                  maxLength={100}
                  value={form.lastName}
                  onChange={(event) => setForm({ ...form, lastName: event.target.value })}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Gender <span className="text-red-600">*</span>
                <select
                  required
                  value={form.gender}
                  onChange={(event) => setForm({ ...form, gender: event.target.value as StudentGender })}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label className="text-sm font-medium text-slate-700">
                Date of birth <span className="text-red-600">*</span>
                <input
                  required
                  type="date"
                  max={today()}
                  value={form.dateOfBirth}
                  onChange={(event) => setForm({ ...form, dateOfBirth: event.target.value })}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Admission date <span className="text-red-600">*</span>
                <input
                  required
                  type="date"
                  value={form.admissionDate}
                  onChange={(event) => setForm({ ...form, admissionDate: event.target.value })}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Nationality
                <input
                  maxLength={100}
                  value={form.nationality}
                  onChange={(event) => setForm({ ...form, nationality: event.target.value })}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Previous school
                <input
                  maxLength={200}
                  value={form.previousSchool}
                  onChange={(event) => setForm({ ...form, previousSchool: event.target.value })}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 px-3 py-2 font-normal text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                />
              </label>
              <label className="text-sm font-medium text-slate-700 sm:col-span-2">
                Record status
                <select
                  value={form.status}
                  onChange={(event) => setForm({ ...form, status: event.target.value as StudentStatus })}
                  className="mt-1.5 min-h-11 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal text-slate-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100"
                >
                  {Object.entries(statusLabels).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </label>
            </div>

            {saveMutation.isError && (
              <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
                Could not save learner. {errorMessage(saveMutation.error)}
              </p>
            )}
            <div className="flex flex-col-reverse gap-2 border-t border-slate-200 pt-4 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeForm}
                className="min-h-11 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="min-h-11 rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {saveMutation.isPending ? 'Saving…' : editingStudent ? 'Save changes' : 'Add learner'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

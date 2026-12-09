import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowDownToLine,
  ArrowUpRight,
  BookOpen,
  CalendarDays,
  Check,
  ClipboardList,
  FileText,
  FolderOpen,
  GraduationCap,
  House,
  Plus,
  Search,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { PermissionKey } from '@hsms/shared';
import { Can } from '../../../components/Can';
import { Alert, Button, Field, inputCls, errMsg, EmptyState } from '../../../components/ui';
import { api, apiPage, send } from '../../../lib/api';
import { Card, CardBody, CardHeader, FormField, FormLayout, ActionBar, Badge, Select, Input } from '../../../components/ui';

type ModuleName =
  | 'admissions'
  | 'assignments'
  | 'calendar'
  | 'curriculum'
  | 'documents'
  | 'guardians'
  | 'houses'
  | 'report-forms';

type FieldKind = 'text' | 'date' | 'datetime-local' | 'email' | 'number' | 'url' | 'select';

interface FormFieldConfig {
  name: string;
  label: string;
  type?: FieldKind;
  placeholder?: string;
  required?: boolean;
  options?: { label: string; value: string }[];
}

interface ModuleConfig {
  title: string;
  eyebrow: string;
  description: string;
  icon: typeof Users;
  permission: PermissionKey;
  fields: FormFieldConfig[];
  endpoint: string;
  listType: 'page' | 'array' | 'curriculum';
  endpointForList?: string;
  columns: { label: string; keys: string[] }[];
}

interface Row {
  id: string;
  [key: string]: unknown;
}

const configs: Record<ModuleName, ModuleConfig> = {
  admissions: {
    title: 'Admissions',
    eyebrow: 'ENROLMENT',
    description: 'Manage applications from first enquiry through to enrolment.',
    icon: GraduationCap,
    permission: 'applications.review',
    endpoint: '/applications',
    listType: 'page',
    columns: [
      { label: 'Applicant', keys: ['learnerFirstName', 'learnerLastName'] },
      { label: 'Reference', keys: ['referenceNo'] },
      { label: 'Submitted', keys: ['submittedAt'] },
      { label: 'Status', keys: ['status'] },
    ],
    fields: [
      { name: 'learner_first_name', label: 'First name', placeholder: 'Learner first name', required: true },
      { name: 'learner_last_name', label: 'Last name', placeholder: 'Learner last name', required: true },
      { name: 'dob', label: 'Date of birth', type: 'date' },
      { name: 'gender', label: 'Gender', placeholder: 'e.g. Female' },
      { name: 'previous_school', label: 'Previous school', placeholder: 'School name' },
      { name: 'applicant_email', label: 'Applicant email', type: 'email', placeholder: 'name@example.com' },
      { name: 'applicant_phone', label: 'Phone number', placeholder: '+254' },
    ],
  },
  assignments: {
    title: 'Assignments',
    eyebrow: 'CLASSROOM',
    description: 'Set class work, due dates and marks, then keep assignments in one place.',
    icon: ClipboardList,
    permission: 'assignments.create',
    endpoint: '/assignments',
    listType: 'page',
    columns: [
      { label: 'Assignment', keys: ['title'] },
      { label: 'Class', keys: ['classId'] },
      { label: 'Due date', keys: ['dueAt'] },
      { label: 'Max marks', keys: ['maxMarks'] },
    ],
    fields: [
      { name: 'class_id', label: 'Class ID', placeholder: 'Select or paste class ID', required: true },
      { name: 'subject_id', label: 'Subject ID', placeholder: 'Optional subject ID' },
      { name: 'title', label: 'Assignment title', placeholder: 'e.g. Fractions practice', required: true },
      { name: 'description', label: 'Instructions', placeholder: 'What should learners complete?' },
      { name: 'due_at', label: 'Due date and time', type: 'datetime-local' },
      { name: 'max_marks', label: 'Maximum marks', type: 'number', placeholder: '100' },
    ],
  },
  calendar: {
    title: 'School calendar',
    eyebrow: 'SCHOOL LIFE',
    description: 'Keep staff, families and learners up to date with important dates.',
    icon: CalendarDays,
    permission: 'calendar.create',
    endpoint: '/calendar-events',
    listType: 'array',
    columns: [
      { label: 'Event', keys: ['title'] },
      { label: 'Date', keys: ['startsAt'] },
      { label: 'Audience', keys: ['audience'] },
      { label: 'Details', keys: ['description'] },
    ],
    fields: [
      { name: 'title', label: 'Event name', placeholder: 'e.g. Mid-term break', required: true },
      { name: 'description', label: 'Description', placeholder: 'Add a few helpful details' },
      { name: 'starts_at', label: 'Starts', type: 'datetime-local', required: true },
      { name: 'ends_at', label: 'Ends', type: 'datetime-local' },
      {
        name: 'audience',
        label: 'Visible to',
        type: 'select',
        options: [
          { label: 'Everyone', value: 'all' },
          { label: 'Staff', value: 'staff' },
          { label: 'Parents and guardians', value: 'parents' },
          { label: 'Learners', value: 'students' },
        ],
      },
    ],
  },
  curriculum: {
    title: 'Curriculum outcomes',
    eyebrow: 'LEARNING',
    description: 'Build out the learning outcomes attached to each curriculum sub-strand.',
    icon: BookOpen,
    permission: 'curriculum.create',
    endpoint: '/sub-strands',
    listType: 'curriculum',
    columns: [
      { label: 'Outcome', keys: ['description'] },
      { label: 'Code', keys: ['code'] },
    ],
    fields: [
      { name: 'sub_strand_id', label: 'Sub-strand ID', placeholder: 'Paste sub-strand ID', required: true },
      { name: 'code', label: 'Outcome code', placeholder: 'e.g. MATH-2.1', required: true },
      { name: 'description', label: 'Learning outcome', placeholder: 'What will the learner know or do?', required: true },
    ],
  },
  documents: {
    title: 'Documents',
    eyebrow: 'RECORDS',
    description: 'Keep school and learner files organised and easy to find.',
    icon: FolderOpen,
    permission: 'documents.create',
    endpoint: '/documents',
    listType: 'array',
    columns: [
      { label: 'Document', keys: ['name'] },
      { label: 'Owner', keys: ['ownerType'] },
      { label: 'Type', keys: ['mimeType'] },
      { label: 'Added', keys: ['createdAt'] },
    ],
    fields: [
      { name: 'owner_type', label: 'Record type', placeholder: 'e.g. student', required: true },
      { name: 'owner_id', label: 'Record ID', placeholder: 'Paste record ID', required: true },
      { name: 'name', label: 'Document name', placeholder: 'e.g. Birth certificate', required: true },
      { name: 'url', label: 'File URL', type: 'url', placeholder: 'https://…', required: true },
      { name: 'mime_type', label: 'File type', placeholder: 'e.g. application/pdf' },
      { name: 'size_bytes', label: 'File size (bytes)', type: 'number' },
    ],
  },
  guardians: {
    title: 'Guardians',
    eyebrow: 'FAMILY DIRECTORY',
    description: 'Maintain parent and guardian contacts for your school community.',
    icon: Users,
    permission: 'guardians.create',
    endpoint: '/students/guardians',
    listType: 'page',
    columns: [
      { label: 'Guardian', keys: ['firstName', 'lastName'] },
      { label: 'Relationship', keys: ['relationshipDefault'] },
      { label: 'Phone', keys: ['phone'] },
      { label: 'Email', keys: ['email'] },
    ],
    fields: [
      { name: 'first_name', label: 'First name', placeholder: 'Guardian first name', required: true },
      { name: 'last_name', label: 'Last name', placeholder: 'Guardian last name', required: true },
      { name: 'relationship_default', label: 'Relationship', placeholder: 'e.g. Mother' },
      { name: 'phone', label: 'Phone', placeholder: '+254' },
      { name: 'email', label: 'Email', type: 'email', placeholder: 'name@example.com' },
      { name: 'address', label: 'Address', placeholder: 'Postal or physical address' },
    ],
  },
  houses: {
    title: 'School houses',
    eyebrow: 'SCHOOL COMMUNITY',
    description: 'Set up house groups and give each one a colour for easy recognition.',
    icon: House,
    permission: 'houses.award',
    endpoint: '/houses',
    listType: 'array',
    columns: [
      { label: 'House', keys: ['name'] },
      { label: 'Colour', keys: ['colour'] },
    ],
    fields: [
      { name: 'name', label: 'House name', placeholder: 'e.g. Acacia', required: true },
      { name: 'colour', label: 'House colour', placeholder: 'e.g. Emerald green' },
    ],
  },
  'report-forms': {
    title: 'Report forms',
    eyebrow: 'LEARNER PROGRESS',
    description: 'Generate, review and publish learner reports for each class and term.',
    icon: FileText,
    permission: 'report_forms.create',
    endpoint: '/report-forms',
    listType: 'page',
    columns: [
      { label: 'Learner ID', keys: ['learnerId'] },
      { label: 'Class', keys: ['classId'] },
      { label: 'Term', keys: ['termId'] },
      { label: 'Status', keys: ['status'] },
    ],
    fields: [
      { name: 'term_id', label: 'Term ID', placeholder: 'Paste term ID', required: true },
      { name: 'class_id', label: 'Class ID', placeholder: 'Paste class ID', required: true },
      { name: 'template_id', label: 'Report template ID', placeholder: 'Optional template ID' },
    ],
  },
};

function rowValue(row: Row, keys: string[]) {
  const values = keys
    .map((key) => row[key])
    .filter((value): value is string | number => typeof value === 'string' || typeof value === 'number');
  if (!values.length) return '—';
  return values
    .map((value) => {
      if (typeof value === 'string' && /^\d{4}-\d\d-\d\dT/.test(value)) {
        return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(value));
      }
      return String(value);
    })
    .join(' ');
}

function buildPayload(module: ModuleName, values: Record<string, string>) {
  const data = Object.fromEntries(Object.entries(values).filter(([, value]) => value.trim() !== ''));
  if (module === 'admissions') return data;
  if (module === 'assignments') {
    return {
      ...data,
      due_at: values.due_at ? new Date(values.due_at).toISOString() : undefined,
      max_marks: values.max_marks ? Number(values.max_marks) : undefined,
    };
  }
  if (module === 'calendar') {
    if (!values.starts_at) throw new Error('Please choose a start date and time.');
    return {
      ...data,
      starts_at: new Date(values.starts_at).toISOString(),
      ends_at: values.ends_at ? new Date(values.ends_at).toISOString() : undefined,
      audience: values.audience || 'all',
    };
  }
  if (module === 'documents') {
    return { ...data, size_bytes: values.size_bytes ? Number(values.size_bytes) : undefined };
  }
  if (module === 'report-forms') return data;
  return data;
}

export default function CoreModulesPage({ module }: { module: ModuleName }) {
  const config = configs[module];
  const Icon = config.icon;
  const [rows, setRows] = useState<Row[]>([]);
  const [form, setForm] = useState<Record<string, string>>({});
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const load = useCallback(async (subStrandId = form.sub_strand_id) => {
    setLoading(true);
    try {
      let data: Row[];
      if (config.listType === 'page') {
        const path = module === 'guardians'
          ? `${config.endpoint}?page=1&page_size=100`
          : module === 'report-forms'
            ? `${config.endpoint}?page=1&page_size=100`
            : `${config.endpoint}?page=1&page_size=100`;
        data = (await apiPage<Row>(path)).data;
      } else if (config.listType === 'curriculum') {
        data = subStrandId ? await api<Row[]>(`/sub-strands/${subStrandId}/outcomes`) : [];
      } else {
        data = await api<Row[]>(config.endpoint);
      }
      setRows(data);
      setError(null);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setLoading(false);
    }
  }, [config, module, form.sub_strand_id]);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return rows;
    return rows.filter((row) =>
      config.columns.some((column) => rowValue(row, column.keys).toLowerCase().includes(term)),
    );
  }, [rows, search, config.columns]);

  const stats = useMemo(() => {
    const statusRows = rows.filter((row) => typeof row.status === 'string');
    const activeCount = statusRows.filter((row) =>
      ['active', 'submitted', 'approved', 'published', 'accepted'].includes(String(row.status)),
    ).length;
    return [
      { label: 'Total records', value: rows.length, icon: Icon },
      { label: 'Active / current', value: activeCount, icon: ShieldCheck },
      { label: 'Recently added', value: rows.length ? Math.min(rows.length, 7) : 0, icon: ArrowUpRight },
    ];
  }, [rows, Icon]);

  async function create(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      const payload = buildPayload(module, form);
      const endpoint = module === 'curriculum'
        ? `/sub-strands/${form.sub_strand_id}/outcomes`
        : config.endpoint;
      await api(endpoint, send('POST', payload));
      setForm(module === 'curriculum' && form.sub_strand_id
        ? { sub_strand_id: form.sub_strand_id }
        : {});
      setNotice(module === 'report-forms' ? 'Report forms generated successfully.' : `${config.title} saved successfully.`);
      await load(module === 'curriculum' ? form.sub_strand_id : undefined);
    } catch (e) {
      setError(errMsg(e));
    } finally {
      setSaving(false);
    }
  }

  async function deleteDocument(id: string) {
    if (!window.confirm('Delete this document from the record?')) return;
    try {
      setError(null);
      await api(`/documents/${id}`, send('DELETE'));
      setNotice('Document deleted.');
      await load();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  async function updateApplicationStatus(id: string, status: string) {
    try {
      setError(null);
      await api(`/applications/${id}`, send('PATCH', { status }));
      setNotice(`Application moved to ${status.replace('_', ' ')}.`);
      await load();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  return (
    <div className="space-y-7">
      <header className="rounded-2xl bg-gradient-to-br from-primary via-primary-light to-primary-light/80 px-6 py-7 text-white shadow-sm">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-[0.16em] text-blue-100">
              <span className="h-1.5 w-1.5 rounded-full bg-secondary" />
              {config.eyebrow}
            </div>
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{config.title}</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-white/90 sm:text-base">{config.description}</p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-secondary backdrop-blur">
            <Icon size={27} strokeWidth={1.7} />
          </div>
        </div>
      </header>

      {error && <Alert>{error}</Alert>}
      {notice && <Alert kind="success">{notice}</Alert>}

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((stat, index) => {
          const StatIcon = stat.icon;
          return (
            <Card key={stat.label} className="stat-card">
              <div>
                <p className="text-sm text-slate-500">{stat.label}</p>
                <p className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{loading ? '—' : stat.value}</p>
              </div>
              <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${index === 0 ? 'bg-primary/10 text-primary' : index === 1 ? 'bg-emerald/10 text-emerald' : 'bg-violet/10 text-violet'}`}>
                <StatIcon size={20} />
              </span>
            </Card>
          );
        })}
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">All {config.title.toLowerCase()}</h2>
                <p className="mt-1 text-sm text-slate-500">Browse and manage your records.</p>
              </div>
              <div className="relative w-full sm:max-w-xs">
                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={`Search ${config.title.toLowerCase()}…`}
                  className={`${inputCls} border-slate-200 bg-slate-50 pl-9 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20`}
                />
              </div>
            </div>
          </CardHeader>
          <CardBody className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] text-left text-sm">
                <thead className="bg-slate-50/80 text-[11px] uppercase tracking-wider text-slate-500">
                  <tr>
                    {config.columns.map((column) => <th key={column.label} className="px-5 py-3.5 font-semibold">{column.label}</th>)}
                    {module === 'admissions' && <th className="px-5 py-3.5 font-semibold">Review</th>}
                    {module === 'documents' && <th className="px-5 py-3.5 font-semibold">File</th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {loading ? (
                    <tr>
                      <td className="px-5 py-12 text-center text-slate-500" colSpan={config.columns.length + 1}>
                        <div className="flex items-center justify-center gap-2">
                          <svg className="animate-spin h-5 w-5 text-primary" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/></svg>
                          Loading records…
                        </div>
                      </td>
                    </tr>
                  ) : filteredRows.length ? filteredRows.map((row) => (
                    <tr key={row.id} className="transition hover:bg-slate-50/70">
                      {config.columns.map((column, index) => (
                        <td key={column.label} className="px-5 py-4">
                          {index === 0 ? (
                            <span className="font-medium text-slate-900">{rowValue(row, column.keys)}</span>
                          ) : column.label === 'Status' ? (
                            <Badge variant={(String(row[column.keys[0]!]) as any) || 'slate'}>
                              {rowValue(row, column.keys).replaceAll('_', ' ')}
                            </Badge>
                          ) : (
                            <span className="text-slate-600">{rowValue(row, column.keys)}</span>
                          )}
                        </td>
                      ))}
                      {module === 'admissions' && (
                        <td className="px-5 py-3">
                          <Can permission="applications.review">
                            <select
                              aria-label="Update application status"
                              value={String(row.status ?? 'submitted')}
                              onChange={(event) => void updateApplicationStatus(row.id, event.target.value)}
                              className="input py-1.5 px-2 text-xs capitalize"
                            >
                              {['submitted', 'under_review', 'interview', 'offered', 'accepted', 'enrolled', 'waitlisted', 'declined', 'withdrawn'].map((status) => (
                                <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>
                              ))}
                            </select>
                          </Can>
                        </td>
                      )}
                      {module === 'documents' && (
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <a href={String(row.url ?? '#')} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover">
                              <ArrowDownToLine size={14} /> Open
                            </a>
                            <Can permission="documents.delete">
                              <button type="button" onClick={() => void deleteDocument(row.id)} className="text-xs font-medium text-red-600 hover:text-red-800">Delete</button>
                            </Can>
                          </div>
                        </td>
                      )}
                    </tr>
                  )) : (
                    <tr>
                      <td className="px-5 py-14 text-center" colSpan={config.columns.length + (module === 'admissions' || module === 'documents' ? 1 : 0)}>
                        <EmptyState
                          icon={<FileText size={48} className="text-slate-300" />}
                          title="No records yet"
                          description={search ? 'Try another search term.' : 'New records will appear here once added.'}
                        />
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500 flex items-center justify-between">
              <span>Showing {filteredRows.length} of {rows.length} records</span>
              <Button variant="ghost" size="sm" onClick={() => void load()}>
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/></svg>
                Refresh
              </Button>
            </div>
          </CardBody>
        </Card>

        <Can permission={config.permission}>
          <Card className="sticky top-24">
            <CardHeader>
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><Plus size={18} /></span>
                <div>
                  <h2 className="font-semibold text-slate-900">
                    {module === 'report-forms' ? 'Generate reports' : `Add ${module === 'houses' ? 'a house' : module === 'guardians' ? 'a guardian' : module === 'calendar' ? 'an event' : module === 'documents' ? 'a document' : module === 'curriculum' ? 'an outcome' : module === 'admissions' ? 'an application' : 'an assignment'}`}
                  </h2>
                  <p className="text-xs text-slate-500">Fields marked required must be completed.</p>
                </div>
              </div>
            </CardHeader>
            <CardBody>
              <form onSubmit={create} className="space-y-3.5">
                {config.fields.map((field) => (
                  <FormField key={field.name} label={field.label} required={field.required}>
                    {field.type === 'select' ? (
                      <Select
                        required={field.required}
                        value={form[field.name] ?? (field.name === 'audience' ? 'all' : '')}
                        onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                        options={field.options?.map((option) => ({ label: option.label, value: option.value })) || []}
                        placeholder={field.placeholder}
                      />
                    ) : (
                      <Input
                        type={field.type ?? 'text'}
                        required={field.required}
                        min={field.type === 'number' ? '0' : undefined}
                        value={form[field.name] ?? ''}
                        onChange={(event) => setForm((current) => ({ ...current, [field.name]: event.target.value }))}
                        placeholder={field.placeholder}
                      />
                    )}
                  </FormField>
                ))}
                {module === 'curriculum' && (
                  <Button type="button" variant="secondary" onClick={() => void load(form.sub_strand_id)}>
                    Load outcomes
                  </Button>
                )}
                <ActionBar>
                  <Button type="submit" disabled={saving} loading={saving} icon={module === 'report-forms' ? <Check size={16} /> : <Plus size={16} />}>
                    {module === 'report-forms' ? 'Generate report forms' : 'Save record'}
                  </Button>
                </ActionBar>
              </form>
            </CardBody>
          </Card>
        </Can>
      </div>
    </div>
  );
}
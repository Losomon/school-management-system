/**
 * Setup part 2 — Subjects & departments, Curriculum drill-down,
 * Rating scales (read-only pending API) & rubrics, Competencies.
 */
import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import {
  DEFAULT_RATING_LEVELS,
  createCompetencySchema,
  createDepartmentSchema,
  createLearningOutcomeSchema,
  createRubricSchema,
  createStrandSchema,
  createSubjectSchema,
  updateCompetencySchema,
  updateDepartmentSchema,
  updateRubricSchema,
  updateStrandSchema,
  updateSubjectSchema,
} from '@hsms/shared';
import { Can } from '../../../components/Can';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  ConfirmDialog,
  EmptyState,
  FormField,
  FormLayout,
  Input,
  Modal,
  SearchInput,
  Select,
  Textarea,
} from '../../../components/ui';
import { api, send } from '../../../lib/api';
import { QueryError, SampleBanner } from '../components';
import {
  useCompetencies,
  useDepartments,
  useLearningAreas,
  useOutcomes,
  useRubrics,
  useStaff,
  useStrands,
  useSubStrands,
  useSubjects,
} from '../hooks';
import { useAcademic } from '../store';
import type {
  CompetencyRow,
  DepartmentRow,
  RubricRow,
  StrandRow,
  SubjectRow,
} from '../types';

function useInvalidate(keys: string[]) {
  const qc = useQueryClient();
  return () => keys.forEach((k) => void qc.invalidateQueries({ queryKey: [k] }));
}

/* ---------------------------------------------------- subjects & departments */

export function SubjectsTab() {
  const ctx = useAcademic();
  const invalidate = useInvalidate(['subjects', 'departments']);
  const [q, setQ] = useState('');
  const [subjectDialog, setSubjectDialog] = useState<'create' | SubjectRow | null>(null);
  const [deptDialog, setDeptDialog] = useState<'create' | DepartmentRow | null>(null);

  const subjectsQ = useSubjects(q);
  const departmentsQ = useDepartments();
  const deptName = (id: string | null) => departmentsQ.data?.data.find((d) => d.id === id)?.name ?? '—';

  return (
    <div className="space-y-6">
      <Card padding="none">
        <CardHeader
          action={
            <Can permission="subjects.create">
              <Button size="sm" icon={<Plus size={14} />} onClick={() => setSubjectDialog('create')}>Add subject</Button>
            </Can>
          }
        >
          <h3 className="font-semibold text-slate-900">Subjects / learning areas</h3>
          <p className="text-sm text-slate-500">Codes must be unique (e.g. MAT, ENG, KIS).</p>
        </CardHeader>
        <CardBody>
          <label htmlFor="subject-search" className="label mb-1.5">Search subjects</label>
          <div className="max-w-md">
            <SearchInput id="subject-search" placeholder="Code or name…" value={q} onChange={setQ} onClear={() => setQ('')} />
          </div>
          {subjectsQ.isError && <div className="mt-3"><QueryError error={subjectsQ.error} onRetry={() => void subjectsQ.refetch()} /></div>}
        </CardBody>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Code</th>
                <th scope="col">Subject</th>
                <th scope="col" className="hidden md:table-cell">Department</th>
                <th scope="col">Compulsory</th>
                <th scope="col">Active</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(subjectsQ.data?.data ?? []).map((s) => (
                <tr key={s.id}>
                  <td className="font-mono font-medium text-slate-900">{s.code}</td>
                  <td className="font-medium text-slate-900">{s.name}</td>
                  <td className="hidden md:table-cell">{deptName(s.departmentId)}</td>
                  <td>{s.isCompulsory ? <Badge variant="primary" size="sm">Compulsory</Badge> : <span className="text-slate-400">Optional</span>}</td>
                  <td>{s.isActive ? <Badge variant="success" dot>Active</Badge> : <Badge variant="slate" dot>Inactive</Badge>}</td>
                  <td className="text-right">
                    <Can permission="subjects.update">
                      <button type="button" aria-label={`Edit ${s.name}`} onClick={() => setSubjectDialog(s)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus:ring-2 focus:ring-primary">
                        <Pencil size={17} aria-hidden="true" />
                      </button>
                    </Can>
                  </td>
                </tr>
              ))}
              {!subjectsQ.isLoading && (subjectsQ.data?.data.length ?? 0) === 0 && (
                <tr><td colSpan={6}><EmptyState title={q ? 'No subjects match' : 'No subjects yet'} description={q ? 'Try a different code or name.' : 'Add Mathematics, English, Kiswahili and the rest of the curriculum.'} /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Card padding="none">
        <CardHeader
          action={
            <Can permission="staff.create">
              <Button size="sm" icon={<Plus size={14} />} onClick={() => setDeptDialog('create')}>Add department</Button>
            </Can>
          }
        >
          <h3 className="font-semibold text-slate-900">Departments</h3>
          <p className="text-sm text-slate-500">HODs review assessments for their department.</p>
        </CardHeader>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Department</th>
                <th scope="col">Head of department</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(departmentsQ.data?.data ?? []).map((d) => (
                <tr key={d.id}>
                  <td className="font-medium text-slate-900">{d.name}</td>
                  <td>{d.headStaffId ? d.headStaffId.slice(0, 8) + '…' : '—'}</td>
                  <td className="text-right">
                    <Can permission="staff.update">
                      <button type="button" aria-label={`Edit ${d.name}`} onClick={() => setDeptDialog(d)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus:ring-2 focus:ring-primary">
                        <Pencil size={17} aria-hidden="true" />
                      </button>
                    </Can>
                  </td>
                </tr>
              ))}
              {!departmentsQ.isLoading && (departmentsQ.data?.data.length ?? 0) === 0 && (
                <tr><td colSpan={3}><EmptyState title="No departments" description="Create departments such as Languages, Mathematics and Sciences." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {subjectDialog && (
        <SubjectDialog
          subject={subjectDialog === 'create' ? null : subjectDialog}
          onClose={() => setSubjectDialog(null)}
          onSaved={() => { setSubjectDialog(null); invalidate(); ctx.notify('Subject saved.'); }}
        />
      )}
      {deptDialog && (
        <DepartmentDialog
          dept={deptDialog === 'create' ? null : deptDialog}
          onClose={() => setDeptDialog(null)}
          onSaved={() => { setDeptDialog(null); invalidate(); ctx.notify('Department saved.'); }}
        />
      )}
    </div>
  );
}

function SubjectDialog({ subject, onClose, onSaved }: { subject: SubjectRow | null; onClose: () => void; onSaved: () => void }) {
  const departmentsQ = useDepartments();
  const [code, setCode] = useState(subject?.code ?? '');
  const [name, setName] = useState(subject?.name ?? '');
  const [category, setCategory] = useState(subject?.category ?? '');
  const [deptId, setDeptId] = useState(subject?.departmentId ?? '');
  const [compulsory, setCompulsory] = useState(subject?.isCompulsory ?? false);
  const [active, setActive] = useState(subject?.isActive ?? true);
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () => {
      const body = {
        code: code.trim(),
        name: name.trim(),
        category: category.trim() || undefined,
        department_id: deptId || undefined,
        is_compulsory: compulsory,
        is_active: active,
      };
      return subject
        ? api(`/subjects/${subject.id}`, send('PATCH', updateSubjectSchema.parse({ ...body, department_id: deptId || null })))
        : api('/subjects', send('POST', createSubjectSchema.parse(body)));
    },
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save the subject.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title={subject ? 'Edit subject' : 'Add subject'} size="md">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={2}>
          <FormField label="Code" required hint="Unique, e.g. MAT"><Input autoFocus value={code} onChange={(e) => setCode(e.target.value)} /></FormField>
          <FormField label="Name" required><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Mathematics" /></FormField>
          <FormField label="Category"><Input value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Core / Optional" /></FormField>
          <FormField label="Department">
            <Select value={deptId} onChange={(e) => setDeptId(e.target.value)} options={(departmentsQ.data?.data ?? []).map((d) => ({ value: d.id, label: d.name }))} placeholder="No department" />
          </FormField>
        </FormLayout>
        <div className="space-y-2">
          <Checkbox label="Compulsory subject" checked={compulsory} onChange={(e) => setCompulsory(e.target.checked)} />
          <Checkbox label="Active" hint="Inactive subjects are hidden from new assessments." checked={active} onChange={(e) => setActive(e.target.checked)} />
        </div>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>{subject ? 'Save changes' : 'Add subject'}</Button>
        </div>
      </form>
    </Modal>
  );
}

function DepartmentDialog({ dept, onClose, onSaved }: { dept: DepartmentRow | null; onClose: () => void; onSaved: () => void }) {
  const staffQ = useStaff();
  const [name, setName] = useState(dept?.name ?? '');
  const [headId, setHeadId] = useState(dept?.headStaffId ?? '');
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () => {
      const body = { name: name.trim(), head_staff_id: headId || undefined };
      return dept
        ? api(`/departments/${dept.id}`, send('PATCH', updateDepartmentSchema.parse({ name: name.trim(), head_staff_id: headId || null })))
        : api('/departments', send('POST', createDepartmentSchema.parse(body)));
    },
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save the department.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title={dept ? 'Edit department' : 'Add department'} size="sm">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={1}>
          <FormField label="Department name" required><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Languages" /></FormField>
          <FormField label="Head of department">
            <Select value={headId} onChange={(e) => setHeadId(e.target.value)} options={(staffQ.data?.data ?? []).map((s) => ({ value: s.id, label: `${s.firstName} ${s.lastName}` }))} placeholder="Not assigned" />
          </FormField>
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>{dept ? 'Save changes' : 'Add department'}</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------------- curriculum */

export function CurriculumTab() {
  const ctx = useAcademic();
  const invalidate = useInvalidate(['strands', 'outcomes', 'learning-areas']);
  const areasQ = useLearningAreas();
  const [areaId, setAreaId] = useState('');
  const [strandId, setStrandId] = useState('');
  const [subStrandId, setSubStrandId] = useState('');
  const [strandDialog, setStrandDialog] = useState<'create' | StrandRow | null>(null);
  const [outcomeOpen, setOutcomeOpen] = useState(false);

  const strandsQ = useStrands(areaId);
  const subStrandsQ = useSubStrands(strandId);
  const outcomesQ = useOutcomes(subStrandId);

  const areaName = areasQ.data?.find((a) => a.id === areaId)?.name ?? '';
  const strandName = strandsQ.data?.find((s) => s.id === strandId)?.name ?? '';
  const subStrandName = subStrandsQ.data?.find((s) => s.id === subStrandId)?.name ?? '';

  return (
    <div className="space-y-6">
      <p className="text-sm text-slate-600">
        Drill down: <strong>Learning area → Strand → Sub-strand → Learning outcomes</strong>.
        Learning areas themselves are seeded by the school (no create API yet) — strands,
        sub-strand outcomes can be managed here.
      </p>
      {areasQ.isError && <QueryError error={areasQ.error} onRetry={() => void areasQ.refetch()} />}

      <div className="flex flex-wrap items-center gap-2 text-sm" aria-label="Curriculum path">
        <span className={areaId ? 'font-semibold text-slate-900' : 'text-slate-500'}>{areaName || 'Choose a learning area below'}</span>
        {areaId && <><ChevronRight size={14} aria-hidden="true" /><span className={strandId ? 'font-semibold text-slate-900' : 'text-slate-500'}>{strandName || 'Strand'}</span></>}
        {strandId && <><ChevronRight size={14} aria-hidden="true" /><span className={subStrandId ? 'font-semibold text-slate-900' : 'text-slate-500'}>{subStrandName || 'Sub-strand'}</span></>}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card padding="none">
          <CardHeader><h3 className="font-semibold text-slate-900">Learning areas</h3></CardHeader>
          <CardBody className="space-y-1">
            {(areasQ.data ?? []).map((a) => (
              <button
                key={a.id}
                type="button"
                aria-pressed={areaId === a.id}
                onClick={() => { setAreaId(a.id); setStrandId(''); setSubStrandId(''); }}
                className={`flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-sm ${areaId === a.id ? 'bg-primary/10 font-semibold text-primary' : 'text-slate-700 hover:bg-slate-50'}`}
              >
                {a.name} <ChevronRight size={15} aria-hidden="true" />
              </button>
            ))}
            {!areasQ.isLoading && (areasQ.data?.length ?? 0) === 0 && <p className="text-sm text-slate-500">No learning areas returned by the API.</p>}
          </CardBody>
        </Card>

        <Card padding="none">
          <CardHeader
            action={
              <Can permission="curriculum.create">
                <Button size="sm" icon={<Plus size={14} />} disabled={!areaId} onClick={() => setStrandDialog('create')}>Add strand</Button>
              </Can>
            }
          >
            <h3 className="font-semibold text-slate-900">Strands</h3>
          </CardHeader>
          <CardBody className="space-y-1">
            {(strandsQ.data ?? []).map((s) => (
              <div key={s.id} className={`flex items-center justify-between rounded-lg px-2 ${strandId === s.id ? 'bg-primary/10' : ''}`}>
                <button
                  type="button"
                  aria-pressed={strandId === s.id}
                  onClick={() => { setStrandId(s.id); setSubStrandId(''); }}
                  className={`flex min-h-11 flex-1 items-center text-left text-sm ${strandId === s.id ? 'font-semibold text-primary' : 'text-slate-700'}`}
                >
                  {s.sequence > 0 ? `${s.sequence}. ` : ''}{s.name}
                </button>
                <Can permission="curriculum.update">
                  <button type="button" aria-label={`Edit strand ${s.name}`} onClick={() => setStrandDialog(s)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus:ring-2 focus:ring-primary">
                    <Pencil size={16} aria-hidden="true" />
                  </button>
                </Can>
              </div>
            ))}
            {!areaId && <p className="text-sm text-slate-500">Select a learning area first.</p>}
            {areaId && (strandsQ.data?.length ?? 0) === 0 && !strandsQ.isLoading && <p className="text-sm text-slate-500">No strands yet — add the first one.</p>}
          </CardBody>
        </Card>

        <Card padding="none">
          <CardHeader><h3 className="font-semibold text-slate-900">Sub-strands</h3></CardHeader>
          <CardBody className="space-y-1">
            {(subStrandsQ.data ?? []).map((s) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={subStrandId === s.id}
                onClick={() => setSubStrandId(s.id)}
                className={`flex min-h-11 w-full items-center rounded-lg px-3 text-left text-sm ${subStrandId === s.id ? 'bg-primary/10 font-semibold text-primary' : 'text-slate-700 hover:bg-slate-50'}`}
              >
                {s.sequence > 0 ? `${s.sequence}. ` : ''}{s.name}
              </button>
            ))}
            {!strandId && <p className="text-sm text-slate-500">Select a strand first.</p>}
            {strandId && (subStrandsQ.data?.length ?? 0) === 0 && !subStrandsQ.isLoading && (
              <p className="text-sm text-slate-500">No sub-strands. Sub-strands are seeded with the curriculum; outcomes can still be added once one is selected.</p>
            )}
          </CardBody>
        </Card>
      </div>

      <Card padding="none">
        <CardHeader
          action={
            <Can permission="curriculum.create">
              <Button size="sm" icon={<Plus size={14} />} disabled={!subStrandId} onClick={() => setOutcomeOpen(true)}>Add outcome</Button>
            </Can>
          }
        >
          <h3 className="font-semibold text-slate-900">Learning outcomes {subStrandName ? `— ${subStrandName}` : ''}</h3>
        </CardHeader>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr><th scope="col">Code</th><th scope="col">Outcome</th></tr>
            </thead>
            <tbody>
              {(outcomesQ.data ?? []).map((o) => (
                <tr key={o.id}>
                  <td className="font-mono font-medium text-slate-900">{o.code}</td>
                  <td>{o.description}</td>
                </tr>
              ))}
              {!subStrandId && <tr><td colSpan={2} className="text-slate-500">Select a sub-strand to see its outcomes.</td></tr>}
              {subStrandId && (outcomesQ.data?.length ?? 0) === 0 && !outcomesQ.isLoading && (
                <tr><td colSpan={2}><EmptyState title="No outcomes yet" description="Add outcomes such as “Learner can add fractions with unlike denominators”." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {strandDialog && (
        <StrandDialog
          areaId={areaId}
          strand={strandDialog === 'create' ? null : strandDialog}
          onClose={() => setStrandDialog(null)}
          onSaved={() => { setStrandDialog(null); invalidate(); ctx.notify('Strand saved.'); }}
        />
      )}
      {outcomeOpen && subStrandId && (
        <OutcomeDialog
          subStrandId={subStrandId}
          onClose={() => setOutcomeOpen(false)}
          onSaved={() => { setOutcomeOpen(false); invalidate(); ctx.notify('Learning outcome added.'); }}
        />
      )}
    </div>
  );
}

function StrandDialog({ areaId, strand, onClose, onSaved }: { areaId: string; strand: StrandRow | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(strand?.name ?? '');
  const [sequence, setSequence] = useState(String(strand?.sequence ?? 0));
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () => {
      const body = { learning_area_id: areaId, name: name.trim(), sequence: Number(sequence) || 0 };
      return strand
        ? api(`/strands/${strand.id}`, send('PATCH', updateStrandSchema.parse(body)))
        : api('/strands', send('POST', createStrandSchema.parse(body)));
    },
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save the strand.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title={strand ? 'Edit strand' : 'Add strand'} size="sm">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={1}>
          <FormField label="Strand name" required><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Numbers" /></FormField>
          <FormField label="Sequence" hint="Order within the learning area."><Input type="number" min={0} value={sequence} onChange={(e) => setSequence(e.target.value)} /></FormField>
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>{strand ? 'Save changes' : 'Add strand'}</Button>
        </div>
      </form>
    </Modal>
  );
}

function OutcomeDialog({ subStrandId, onClose, onSaved }: { subStrandId: string; onClose: () => void; onSaved: () => void }) {
  const [code, setCode] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () => api(`/sub-strands/${subStrandId}/outcomes`, send('POST', createLearningOutcomeSchema.parse({ code: code.trim(), description: description.trim() }))),
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not add the outcome.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title="Add learning outcome" size="md">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={1}>
          <FormField label="Code" required hint="e.g. MAT.8.1.1"><Input autoFocus value={code} onChange={(e) => setCode(e.target.value)} /></FormField>
          <FormField label="Outcome description" required><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} placeholder="Learner can…" /></FormField>
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>Add outcome</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------------------------------------------------------- rating & rubrics */

export function RatingTab() {
  const ctx = useAcademic();
  const invalidate = useInvalidate(['rubrics']);
  const rubricsQ = useRubrics();
  const areasQ = useLearningAreas();
  const [dialog, setDialog] = useState<'create' | RubricRow | null>(null);
  const [criteriaFor, setCriteriaFor] = useState<RubricRow | null>(null);

  const areaName = (id: string | null) => areasQ.data?.find((a) => a.id === id)?.name ?? '—';

  return (
    <div className="space-y-6">
      <SampleBanner>
        Rating scales have no API yet (<code>GET/POST /rating-scales</code> — dependency). The
        table below is the read-only seed scale from <code>@hsms/shared</code> that the entry
        grid already uses; the CBC Coordinator will edit it here once the endpoint lands.
      </SampleBanner>

      <Card padding="none">
        <CardHeader>
          <h3 className="font-semibold text-slate-900">Performance levels (seed scale)</h3>
        </CardHeader>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr><th scope="col">Code</th><th scope="col">Band</th><th scope="col">Descriptor</th><th scope="col">Points</th></tr>
            </thead>
            <tbody>
              {DEFAULT_RATING_LEVELS.map((l) => (
                <tr key={l.code}>
                  <td className="font-mono font-semibold text-slate-900">{l.code}</td>
                  <td>{l.band}</td>
                  <td>{l.descriptor}</td>
                  <td>{l.points}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card padding="none">
        <CardHeader
          action={
            <Can permission="rating_scales.create">
              <Button size="sm" icon={<Plus size={14} />} onClick={() => setDialog('create')}>Add rubric</Button>
            </Can>
          }
        >
          <h3 className="font-semibold text-slate-900">Rubrics</h3>
          <p className="text-sm text-slate-500">Criteria define what examiners look for in practical and oral assessments.</p>
        </CardHeader>
        {rubricsQ.isError && <div className="px-4 pb-3"><QueryError error={rubricsQ.error} onRetry={() => void rubricsQ.refetch()} /></div>}
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Rubric</th>
                <th scope="col">Learning area</th>
                <th scope="col">Derivation</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(rubricsQ.data?.data ?? []).map((r) => (
                <tr key={r.id}>
                  <td className="font-medium text-slate-900">{r.name}</td>
                  <td>{areaName(r.learningAreaId)}</td>
                  <td className="capitalize">{r.derivationRule.replace('_', ' ')}</td>
                  <td className="text-right">
                    <div className="flex justify-end gap-1">
                      <Can permission="rating_scales.update">
                        <Button size="sm" variant="ghost" onClick={() => setCriteriaFor(r)}>Criteria</Button>
                        <button type="button" aria-label={`Edit ${r.name}`} onClick={() => setDialog(r)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus:ring-2 focus:ring-primary">
                          <Pencil size={17} aria-hidden="true" />
                        </button>
                      </Can>
                    </div>
                  </td>
                </tr>
              ))}
              {!rubricsQ.isLoading && (rubricsQ.data?.data.length ?? 0) === 0 && (
                <tr><td colSpan={4}><EmptyState title="No rubrics yet" description="Create a rubric for practical subjects such as Biology or Kiswahili oral work." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {dialog && (
        <RubricDialog
          rubric={dialog === 'create' ? null : dialog}
          onClose={() => setDialog(null)}
          onSaved={() => { setDialog(null); invalidate(); ctx.notify('Rubric saved.'); }}
        />
      )}
      {criteriaFor && (
        <CriteriaDialog
          rubric={criteriaFor}
          onClose={() => setCriteriaFor(null)}
          onSaved={() => { setCriteriaFor(null); invalidate(); ctx.notify('Rubric criteria saved.'); }}
        />
      )}
    </div>
  );
}

function RubricDialog({ rubric, onClose, onSaved }: { rubric: RubricRow | null; onClose: () => void; onSaved: () => void }) {
  const areasQ = useLearningAreas();
  const [name, setName] = useState(rubric?.name ?? '');
  const [areaId, setAreaId] = useState(rubric?.learningAreaId ?? '');
  const [rule, setRule] = useState(rubric?.derivationRule ?? 'avg_round');
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () => {
      const body = {
        name: name.trim(),
        learning_area_id: areaId || undefined,
        derivation_rule: rule as 'avg_round' | 'lowest' | 'highest',
      };
      return rubric
        ? api(`/rubrics/${rubric.id}`, send('PATCH', updateRubricSchema.parse({ ...body, learning_area_id: areaId || null })))
        : api('/rubrics', send('POST', createRubricSchema.parse(body)));
    },
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save the rubric.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title={rubric ? 'Edit rubric' : 'Add rubric'} size="md">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={1}>
          <FormField label="Rubric name" required><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Biology practical skills" /></FormField>
          <FormField label="Learning area">
            <Select value={areaId} onChange={(e) => setAreaId(e.target.value)} options={(areasQ.data ?? []).map((a) => ({ value: a.id, label: a.name }))} placeholder="Any learning area" />
          </FormField>
          <FormField label="Derivation rule" hint="How criterion levels combine into one level.">
            <Select value={rule} onChange={(e) => setRule(e.target.value)} options={[
              { value: 'avg_round', label: 'Average, then round' },
              { value: 'lowest', label: 'Lowest criterion wins' },
              { value: 'highest', label: 'Highest criterion wins' },
            ]} />
          </FormField>
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>{rubric ? 'Save changes' : 'Add rubric'}</Button>
        </div>
      </form>
    </Modal>
  );
}

function CriteriaDialog({ rubric, onClose, onSaved }: { rubric: RubricRow; onClose: () => void; onSaved: () => void }) {
  const [criteria, setCriteria] = useState<string[]>(['']);
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () =>
      api(`/rubrics/${rubric.id}/criteria`, send('PUT', {
        criteria: criteria.map((name, i) => ({ name: name.trim(), sequence: i })).filter((c) => c.name),
      })),
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save criteria.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title={`Criteria — ${rubric.name}`} size="md">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <p className="text-sm text-slate-600">
          Saving replaces all criteria for this rubric (<code>PUT /rubrics/:id/criteria</code>).
          There is no “list criteria” endpoint yet, so existing criteria are not pre-filled here.
        </p>
        <div className="space-y-2">
          {criteria.map((value, i) => (
            <div key={i} className="flex items-center gap-2">
              <Input
                aria-label={`Criterion ${i + 1}`}
                autoFocus={i === 0}
                value={value}
                onChange={(e) => setCriteria((prev) => prev.map((c, ci) => (ci === i ? e.target.value : c)))}
                placeholder={`Criterion ${i + 1}, e.g. Correct identification`}
              />
              <button
                type="button"
                aria-label={`Remove criterion ${i + 1}`}
                onClick={() => setCriteria((prev) => prev.filter((_, ci) => ci !== i))}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 focus:ring-2 focus:ring-red-500"
              >
                <Trash2 size={17} aria-hidden="true" />
              </button>
            </div>
          ))}
          <Button type="button" variant="secondary" size="sm" icon={<Plus size={14} />} onClick={() => setCriteria((prev) => [...prev, ''])}>
            Add criterion
          </Button>
        </div>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>Save criteria</Button>
        </div>
      </form>
    </Modal>
  );
}

/* -------------------------------------------------------------- competencies */

export function CompetenciesTab() {
  const ctx = useAcademic();
  const invalidate = useInvalidate(['competencies']);
  const competenciesQ = useCompetencies();
  const [dialog, setDialog] = useState<'create' | CompetencyRow | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<CompetencyRow | null>(null);

  return (
    <div className="space-y-6">
      <Card padding="none">
        <CardHeader
          action={
            <Can permission="curriculum.create">
              <Button size="sm" icon={<Plus size={14} />} onClick={() => setDialog('create')}>Add competency</Button>
            </Can>
          }
        >
          <h3 className="font-semibold text-slate-900">Core competencies</h3>
          <p className="text-sm text-slate-500">The seven national competencies rated on learner profiles. There is no delete API — removal needs the CBC Coordinator via the API team.</p>
        </CardHeader>
        {competenciesQ.isError && <div className="px-4 pb-3"><QueryError error={competenciesQ.error} onRetry={() => void competenciesQ.refetch()} /></div>}
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Sequence</th>
                <th scope="col">Competency</th>
                <th scope="col" className="hidden md:table-cell">Description</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(competenciesQ.data?.data ?? []).map((c) => (
                <tr key={c.id}>
                  <td>{c.sequence}</td>
                  <td className="font-medium text-slate-900">{c.name}</td>
                  <td className="hidden md:table-cell">{c.description ?? '—'}</td>
                  <td className="text-right">
                    <Can permission="curriculum.update">
                      <button type="button" aria-label={`Edit ${c.name}`} onClick={() => setDialog(c)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus:ring-2 focus:ring-primary">
                        <Pencil size={17} aria-hidden="true" />
                      </button>
                    </Can>
                  </td>
                </tr>
              ))}
              {!competenciesQ.isLoading && (competenciesQ.data?.data.length ?? 0) === 0 && (
                <tr><td colSpan={4}><EmptyState title="No competencies" description="Seed the seven core competencies for this school." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {dialog && (
        <CompetencyDialog
          competency={dialog === 'create' ? null : dialog}
          onClose={() => setDialog(null)}
          onSaved={() => { setDialog(null); invalidate(); ctx.notify('Competency saved.'); }}
        />
      )}
      <ConfirmDialog
        isOpen={!!confirmDelete}
        onClose={() => setConfirmDelete(null)}
        onConfirm={() => setConfirmDelete(null)}
        title="No delete API"
        message="Competencies cannot be deleted from the UI today — there is no DELETE endpoint. Rename or deactivate by editing instead, and ask the API team if removal is truly required."
        confirmLabel="Understood"
        variant="primary"
      />
    </div>
  );
}

function CompetencyDialog({ competency, onClose, onSaved }: { competency: CompetencyRow | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(competency?.name ?? '');
  const [description, setDescription] = useState(competency?.description ?? '');
  const [sequence, setSequence] = useState(String(competency?.sequence ?? 0));
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () => {
      const body = { name: name.trim(), description: description.trim() || undefined, sequence: Number(sequence) || 0 };
      return competency
        ? api(`/competencies/${competency.id}`, send('PATCH', updateCompetencySchema.parse({ ...body, description: description.trim() || null })))
        : api('/competencies', send('POST', createCompetencySchema.parse(body)));
    },
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save the competency.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title={competency ? 'Edit competency' : 'Add competency'} size="md">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={1}>
          <FormField label="Competency name" required><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Communication and collaboration" /></FormField>
          <FormField label="Description"><Textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} /></FormField>
          <FormField label="Sequence"><Input type="number" min={0} value={sequence} onChange={(e) => setSequence(e.target.value)} /></FormField>
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>{competency ? 'Save changes' : 'Add competency'}</Button>
        </div>
      </form>
    </Modal>
  );
}

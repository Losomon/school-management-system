/**
 * Setup part 1 — Academic years & terms, Classes & streams.
 * All writes go through the real academics API with shared Zod schemas.
 */
import { useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Archive, CheckCircle2, Pencil, Plus, Power } from 'lucide-react';
import {
  createAcademicYearSchema,
  createClassSchema,
  createStreamSchema,
  createTermSchema,
  updateAcademicYearSchema,
  updateClassSchema,
  updateStreamSchema,
  updateTermSchema,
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
  Select,
  Skeleton,
} from '../../../components/ui';
import { api, send } from '../../../lib/api';
import { QueryError, formatDateKe } from '../components';
import { useAcademicYears, useClasses, useGradeLevels, useStaff, useStreams, useTerms } from '../hooks';
import { useAcademic } from '../store';
import type { AcademicYearRow, ClassRow, StreamRow, TermRow } from '../types';

const YEAR_BADGE: Record<AcademicYearRow['status'], 'success' | 'slate' | 'warning' | 'primary'> = {
  active: 'success',
  planned: 'slate',
  closed: 'warning',
  archived: 'primary',
};
const TERM_BADGE: Record<TermRow['status'], 'success' | 'slate' | 'warning'> = {
  active: 'success',
  planned: 'slate',
  closed: 'warning',
};

export function YearsTermsTab() {
  const ctx = useAcademic();
  const queryClient = useQueryClient();
  const yearsQ = useAcademicYears();
  const termsQ = useTerms(ctx.yearId);

  const [yearDialog, setYearDialog] = useState<'create' | AcademicYearRow | null>(null);
  const [termDialog, setTermDialog] = useState<'create' | TermRow | null>(null);
  const [confirmYear, setConfirmYear] = useState<{ row: AcademicYearRow; action: 'activate' | 'close' | 'archive' } | null>(null);
  const [confirmTerm, setConfirmTerm] = useState<TermRow | null>(null);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['academic-years'] });
    void queryClient.invalidateQueries({ queryKey: ['terms'] });
  };

  const yearAction = useMutation({
    mutationFn: (vars: { id: string; action: 'activate' | 'close' | 'archive' }) =>
      api(`/academic-years/${vars.id}/${vars.action}`, send('POST')),
    onSuccess: () => { invalidate(); ctx.notify('Academic year updated.'); },
    onError: (err) => ctx.notify(err instanceof Error ? err.message : 'Action failed.', 'error'),
  });
  const termAction = useMutation({
    mutationFn: (id: string) => api(`/terms/${id}/activate`, send('POST')),
    onSuccess: () => { invalidate(); ctx.notify('Term activated. Assessment and attendance now scope to it by default.'); },
    onError: (err) => ctx.notify(err instanceof Error ? err.message : 'Activation failed.', 'error'),
  });

  return (
    <div className="space-y-6">
      <Card padding="none">
        <CardHeader
          action={
            <Can permission="academic.create">
              <Button size="sm" icon={<Plus size={14} />} onClick={() => setYearDialog('create')}>Add year</Button>
            </Can>
          }
        >
          <h3 className="font-semibold text-slate-900">Academic years</h3>
          <p className="text-sm text-slate-500">Only one year should be active at a time. Activating a year makes it the default context.</p>
        </CardHeader>
        {yearsQ.isError && <div className="px-4 pb-3"><QueryError error={yearsQ.error} onRetry={() => void yearsQ.refetch()} /></div>}
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Year</th>
                <th scope="col">Dates</th>
                <th scope="col">Status</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(yearsQ.data?.data ?? []).map((y) => (
                <tr key={y.id} className={ctx.yearId === y.id ? 'bg-primary/5' : ''}>
                  <td className="font-medium text-slate-900">{y.name}{ctx.yearId === y.id && <span className="sr-only"> (selected in context)</span>}</td>
                  <td>{formatDateKe(y.startDate)} – {formatDateKe(y.endDate)}</td>
                  <td><Badge variant={YEAR_BADGE[y.status]} dot>{y.status}</Badge></td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <Button size="sm" variant="ghost" onClick={() => ctx.setYearId(y.id)}>Use in context</Button>
                      <Can permission="academic.update">
                        <button type="button" aria-label={`Edit ${y.name}`} onClick={() => setYearDialog(y)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus:ring-2 focus:ring-primary">
                          <Pencil size={17} aria-hidden="true" />
                        </button>
                        {y.status !== 'active' && (
                          <button type="button" aria-label={`Activate ${y.name}`} onClick={() => setConfirmYear({ row: y, action: 'activate' })} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 focus:ring-2 focus:ring-primary">
                            <Power size={17} aria-hidden="true" />
                          </button>
                        )}
                        {y.status === 'active' && (
                          <button type="button" aria-label={`Close ${y.name}`} onClick={() => setConfirmYear({ row: y, action: 'close' })} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-amber-50 hover:text-amber-700 focus:ring-2 focus:ring-primary">
                            <Archive size={17} aria-hidden="true" />
                          </button>
                        )}
                      </Can>
                    </div>
                  </td>
                </tr>
              ))}
              {!yearsQ.isLoading && (yearsQ.data?.data.length ?? 0) === 0 && (
                <tr><td colSpan={4}><EmptyState title="No academic years" description="Add the current school year to begin." /></td></tr>
              )}
              {yearsQ.isLoading && <tr><td colSpan={4} className="py-8 text-center text-sm text-slate-500" role="status">Loading years…</td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card padding="none">
        <CardHeader
          action={
            <Can permission="academic.create">
              <Button size="sm" icon={<Plus size={14} />} onClick={() => setTermDialog('create')} disabled={!ctx.yearId}>Add term</Button>
            </Can>
          }
        >
          <h3 className="font-semibold text-slate-900">Terms</h3>
          <p className="text-sm text-slate-500">Terms belong to the year selected in the context bar above.</p>
        </CardHeader>
        {!ctx.yearId && <div className="px-4 pb-3"><p className="text-sm text-amber-800" role="status">Select an academic year in the context bar to see and manage its terms.</p></div>}
        {termsQ.isError && <div className="px-4 pb-3"><QueryError error={termsQ.error} onRetry={() => void termsQ.refetch()} /></div>}
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Term</th>
                <th scope="col">Sequence</th>
                <th scope="col">Dates</th>
                <th scope="col">Status</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(termsQ.data?.data ?? []).map((t) => (
                <tr key={t.id}>
                  <td className="font-medium text-slate-900">{t.name}</td>
                  <td>{t.sequence}</td>
                  <td>{formatDateKe(t.startDate)} – {formatDateKe(t.endDate)}</td>
                  <td><Badge variant={TERM_BADGE[t.status]} dot>{t.status}</Badge></td>
                  <td>
                    <div className="flex justify-end gap-1">
                      <Can permission="academic.update">
                        <button type="button" aria-label={`Edit ${t.name}`} onClick={() => setTermDialog(t)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus:ring-2 focus:ring-primary">
                          <Pencil size={17} aria-hidden="true" />
                        </button>
                        {t.status !== 'active' && (
                          <button type="button" aria-label={`Activate ${t.name}`} onClick={() => setConfirmTerm(t)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 focus:ring-2 focus:ring-primary">
                            <CheckCircle2 size={17} aria-hidden="true" />
                          </button>
                        )}
                      </Can>
                    </div>
                  </td>
                </tr>
              ))}
              {ctx.yearId && !termsQ.isLoading && (termsQ.data?.data.length ?? 0) === 0 && (
                <tr><td colSpan={5}><EmptyState title="No terms in this year" description="Add Term 1, Term 2 and Term 3 with their dates." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {yearDialog && (
        <YearDialog
          year={yearDialog === 'create' ? null : yearDialog}
          onClose={() => setYearDialog(null)}
          onSaved={() => { setYearDialog(null); invalidate(); ctx.notify('Academic year saved.'); }}
        />
      )}
      {termDialog && (
        <TermDialog
          term={termDialog === 'create' ? null : termDialog}
          onClose={() => setTermDialog(null)}
          onSaved={() => { setTermDialog(null); invalidate(); ctx.notify('Term saved.'); }}
        />
      )}

      <ConfirmDialog
        isOpen={!!confirmYear}
        onClose={() => setConfirmYear(null)}
        onConfirm={() => { if (confirmYear) yearAction.mutate({ id: confirmYear.row.id, action: confirmYear.action }, { onSuccess: () => setConfirmYear(null) }); }}
        title={`${confirmYear?.action === 'activate' ? 'Activate' : confirmYear?.action === 'close' ? 'Close' : 'Archive'} academic year?`}
        message={`“${confirmYear?.row.name ?? ''}” will be ${confirmYear?.action === 'activate' ? 'made the active year' : confirmYear?.action === 'close' ? 'closed for new entries' : 'archived and hidden from setup lists'}. This is audited.`}
        confirmLabel={confirmYear?.action === 'archive' ? 'Archive year' : confirmYear?.action === 'activate' ? 'Activate year' : 'Close year'}
        variant={confirmYear?.action === 'archive' ? 'danger' : 'primary'}
        loading={yearAction.isPending}
      />
      <ConfirmDialog
        isOpen={!!confirmTerm}
        onClose={() => setConfirmTerm(null)}
        onConfirm={() => confirmTerm && termAction.mutate(confirmTerm.id, { onSuccess: () => setConfirmTerm(null) })}
        title="Activate this term?"
        message={`“${confirmTerm?.name ?? ''}” becomes the active term. New assessments and attendance default to it.`}
        confirmLabel="Activate term"
        variant="primary"
        loading={termAction.isPending}
      />
    </div>
  );
}

function YearDialog({ year, onClose, onSaved }: { year: AcademicYearRow | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(year?.name ?? '');
  const [startDate, setStartDate] = useState(year?.startDate ?? '');
  const [endDate, setEndDate] = useState(year?.endDate ?? '');
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () => {
      const body = { name: name.trim(), start_date: startDate, end_date: endDate };
      return year
        ? api(`/academic-years/${year.id}`, send('PATCH', updateAcademicYearSchema.parse(body)))
        : api('/academic-years', send('POST', createAcademicYearSchema.parse(body)));
    },
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save the year.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title={year ? 'Edit academic year' : 'Add academic year'} size="md">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={1}>
          <FormField label="Year name" required hint="e.g. 2026">
            <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="2026" />
          </FormField>
          <div className="grid gap-4 sm:grid-cols-2">
            <FormField label="Start date" required><Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></FormField>
            <FormField label="End date" required><Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></FormField>
          </div>
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>{year ? 'Save changes' : 'Add year'}</Button>
        </div>
      </form>
    </Modal>
  );
}

function TermDialog({ term, onClose, onSaved }: { term: TermRow | null; onClose: () => void; onSaved: () => void }) {
  const ctx = useAcademic();
  const yearsQ = useAcademicYears();
  const [yearId, setYearId] = useState(term?.academicYearId ?? ctx.yearId);
  const [name, setName] = useState(term?.name ?? '');
  const [sequence, setSequence] = useState(String(term?.sequence ?? 1));
  const [startDate, setStartDate] = useState(term?.startDate ?? '');
  const [endDate, setEndDate] = useState(term?.endDate ?? '');
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () => {
      const body = { academic_year_id: yearId, name: name.trim(), sequence: Number(sequence), start_date: startDate, end_date: endDate };
      return term
        ? api(`/terms/${term.id}`, send('PATCH', updateTermSchema.parse(body)))
        : api('/terms', send('POST', createTermSchema.parse(body)));
    },
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save the term.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title={term ? 'Edit term' : 'Add term'} size="md">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={2}>
          <FormField label="Academic year" required>
            <Select value={yearId} onChange={(e) => setYearId(e.target.value)} options={(yearsQ.data?.data ?? []).map((y) => ({ value: y.id, label: y.name }))} placeholder="Select year" />
          </FormField>
          <FormField label="Term name" required>
            <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Term 1" />
          </FormField>
          <FormField label="Sequence" required hint="1, 2, 3…">
            <Input type="number" min={1} max={20} value={sequence} onChange={(e) => setSequence(e.target.value)} />
          </FormField>
          <FormField label="Start date" required><Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} /></FormField>
          <FormField label="End date" required><Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} /></FormField>
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>{term ? 'Save changes' : 'Add term'}</Button>
        </div>
      </form>
    </Modal>
  );
}

/* --------------------------------------------------------- classes & streams */

export function ClassesStreamsTab() {
  const ctx = useAcademic();
  const queryClient = useQueryClient();
  const classesQ = useClasses(ctx.yearId);
  const gradesQ = useGradeLevels();
  const streamsQ = useStreams();

  const [classDialog, setClassDialog] = useState<'create' | ClassRow | null>(null);
  const [streamDialog, setStreamDialog] = useState<'create' | StreamRow | null>(null);

  const gradeName = (id: string) => gradesQ.data?.data.find((g) => g.id === id)?.name ?? '—';
  const streamName = (id: string | null) => streamsQ.data?.data.find((s) => s.id === id)?.name ?? '—';

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['classes'] });
    void queryClient.invalidateQueries({ queryKey: ['streams'] });
  };

  return (
    <div className="space-y-6">
      <Card padding="none">
        <CardHeader
          action={
            <Can permission="classes.create">
              <Button size="sm" icon={<Plus size={14} />} onClick={() => setClassDialog('create')}>Add class</Button>
            </Can>
          }
        >
          <h3 className="font-semibold text-slate-900">Classes</h3>
          <p className="text-sm text-slate-500">Classes for the year selected in the context bar.</p>
        </CardHeader>
        {classesQ.isError && <div className="px-4 pb-3"><QueryError error={classesQ.error} onRetry={() => void classesQ.refetch()} /></div>}
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Class</th>
                <th scope="col">Grade</th>
                <th scope="col">Stream</th>
                <th scope="col">Capacity</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(classesQ.data?.data ?? []).map((c) => (
                <tr key={c.id}>
                  <td className="font-medium text-slate-900">{c.name}</td>
                  <td>{gradeName(c.gradeLevelId)}</td>
                  <td>{streamName(c.streamId)}</td>
                  <td>{c.capacity}</td>
                  <td className="text-right">
                    <Can permission="classes.update">
                      <button type="button" aria-label={`Edit ${c.name}`} onClick={() => setClassDialog(c)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus:ring-2 focus:ring-primary">
                        <Pencil size={17} aria-hidden="true" />
                      </button>
                    </Can>
                  </td>
                </tr>
              ))}
              {!classesQ.isLoading && (classesQ.data?.data.length ?? 0) === 0 && (
                <tr><td colSpan={5}><EmptyState title="No classes for this year" description="Add Grade 8 East, Grade 9 West and so on for the selected year." /></td></tr>
              )}
              {classesQ.isLoading && <tr><td colSpan={5} className="py-8 text-center"><Skeleton variant="text" width="40%" /></td></tr>}
            </tbody>
          </table>
        </div>
      </Card>

      <Card padding="none">
        <CardHeader
          action={
            <Can permission="academic.create">
              <Button size="sm" icon={<Plus size={14} />} onClick={() => setStreamDialog('create')}>Add stream</Button>
            </Can>
          }
        >
          <h3 className="font-semibold text-slate-900">Streams</h3>
          <p className="text-sm text-slate-500">East, West, South… Deactivating a stream hides it from new classes.</p>
        </CardHeader>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Stream</th>
                <th scope="col">Code</th>
                <th scope="col">Active</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {(streamsQ.data?.data ?? []).map((s) => (
                <tr key={s.id}>
                  <td className="font-medium text-slate-900">{s.name}</td>
                  <td>{s.code ?? '—'}</td>
                  <td>{s.isActive ? <Badge variant="success" dot>Active</Badge> : <Badge variant="slate" dot>Inactive</Badge>}</td>
                  <td className="text-right">
                    <Can permission="academic.update">
                      <button type="button" aria-label={`Edit ${s.name}`} onClick={() => setStreamDialog(s)} className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 focus:ring-2 focus:ring-primary">
                        <Pencil size={17} aria-hidden="true" />
                      </button>
                    </Can>
                  </td>
                </tr>
              ))}
              {!streamsQ.isLoading && (streamsQ.data?.data.length ?? 0) === 0 && (
                <tr><td colSpan={4}><EmptyState title="No streams configured" description="Add streams such as East and West." /></td></tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {classDialog && (
        <ClassDialog
          cls={classDialog === 'create' ? null : classDialog}
          onClose={() => setClassDialog(null)}
          onSaved={() => { setClassDialog(null); invalidate(); ctx.notify('Class saved.'); }}
        />
      )}
      {streamDialog && (
        <StreamDialog
          stream={streamDialog === 'create' ? null : streamDialog}
          onClose={() => setStreamDialog(null)}
          onSaved={() => { setStreamDialog(null); invalidate(); ctx.notify('Stream saved.'); }}
        />
      )}
    </div>
  );
}

function ClassDialog({ cls, onClose, onSaved }: { cls: ClassRow | null; onClose: () => void; onSaved: () => void }) {
  const ctx = useAcademic();
  const yearsQ = useAcademicYears();
  const gradesQ = useGradeLevels();
  const streamsQ = useStreams();
  const staffQ = useStaff();

  const [yearId, setYearId] = useState(cls?.academicYearId ?? ctx.yearId);
  const [gradeId, setGradeId] = useState(cls?.gradeLevelId ?? '');
  const [streamId, setStreamId] = useState(cls?.streamId ?? '');
  const [name, setName] = useState(cls?.name ?? '');
  const [teacherId, setTeacherId] = useState(cls?.classTeacherId ?? '');
  const [capacity, setCapacity] = useState(String(cls?.capacity ?? 40));
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: () => {
      const createBody = {
        academic_year_id: yearId,
        grade_level_id: gradeId,
        stream_id: streamId || undefined,
        name: name.trim(),
        class_teacher_id: teacherId || undefined,
        capacity: Number(capacity),
      };
      return cls
        ? api(`/classes/${cls.id}`, send('PATCH', updateClassSchema.parse({
            academic_year_id: yearId,
            grade_level_id: gradeId,
            stream_id: streamId || null,
            name: name.trim(),
            class_teacher_id: teacherId || null,
            capacity: Number(capacity),
          })))
        : api('/classes', send('POST', createClassSchema.parse(createBody)));
    },
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save the class.'),
  });

  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };

  return (
    <Modal isOpen onClose={onClose} title={cls ? 'Edit class' : 'Add class'} size="md">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={2}>
          <FormField label="Class name" required hint="e.g. Grade 8 East">
            <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Grade 8 East" />
          </FormField>
          <FormField label="Capacity" required>
            <Input type="number" min={1} max={500} value={capacity} onChange={(e) => setCapacity(e.target.value)} />
          </FormField>
          <FormField label="Academic year" required>
            <Select value={yearId} onChange={(e) => setYearId(e.target.value)} options={(yearsQ.data?.data ?? []).map((y) => ({ value: y.id, label: y.name }))} placeholder="Select year" />
          </FormField>
          <FormField label="Grade level" required>
            <Select value={gradeId} onChange={(e) => setGradeId(e.target.value)} options={(gradesQ.data?.data ?? []).map((g) => ({ value: g.id, label: g.name }))} placeholder="Select grade" />
          </FormField>
          <FormField label="Stream">
            <Select value={streamId} onChange={(e) => setStreamId(e.target.value)} options={(streamsQ.data?.data ?? []).map((s) => ({ value: s.id, label: s.name }))} placeholder="No stream" />
          </FormField>
          <FormField label="Class teacher">
            <Select value={teacherId} onChange={(e) => setTeacherId(e.target.value)} options={(staffQ.data?.data ?? []).map((s) => ({ value: s.id, label: `${s.firstName} ${s.lastName}` }))} placeholder="Not assigned" />
          </FormField>
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>{cls ? 'Save changes' : 'Add class'}</Button>
        </div>
      </form>
    </Modal>
  );
}

function StreamDialog({ stream, onClose, onSaved }: { stream: StreamRow | null; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(stream?.name ?? '');
  const [code, setCode] = useState(stream?.code ?? '');
  const [active, setActive] = useState(stream?.isActive ?? true);
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () => {
      const body = { name: name.trim(), code: code.trim() || undefined, is_active: active };
      return stream
        ? api(`/streams/${stream.id}`, send('PATCH', updateStreamSchema.parse({ ...body, code: code.trim() || null })))
        : api('/streams', send('POST', createStreamSchema.parse(body)));
    },
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save the stream.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title={stream ? 'Edit stream' : 'Add stream'} size="sm">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={1}>
          <FormField label="Stream name" required><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="East" /></FormField>
          <FormField label="Code"><Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="E" /></FormField>
          <Checkbox label="Active" hint="Inactive streams cannot be chosen for new classes." checked={active} onChange={(e) => setActive(e.target.checked)} />
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>{stream ? 'Save changes' : 'Add stream'}</Button>
        </div>
      </form>
    </Modal>
  );
}

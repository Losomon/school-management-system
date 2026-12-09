import { useMemo, useState, type FormEvent } from 'react';
import { useMutation } from '@tanstack/react-query';
import {
  ClipboardList,
  Download,
  Eye,
  Lock,
  Plus,
  RotateCcw,
  Send,
  Trash2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { createAssessmentTargetSchema } from '@hsms/shared';
import { Can } from '../../../components/Can';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  EmptyState,
  FormField,
  FormLayout,
  Input,
  Modal,
  Pagination,
  SearchInput,
  Select,
  Tabs,
  Tab,
} from '../../../components/ui';
import { api, send } from '../../../lib/api';
import {
  ContextBar,
  PageHeader,
  SampleBanner,
  TargetStatusChip,
  downloadCsv,
  isSampleId,
} from '../components';
import { useClasses, useLearningAreas, useStrands, useTerms } from '../hooks';
import { useAcademic } from '../store';
import {
  SAMPLE_CLASSES,
  SAMPLE_SUBJECTS,
  SAMPLE_TERMS,
  SAMPLE_YEAR,
  isUuid,
} from '../sample';
import type { AssessmentTargetRow, TargetMode, TargetStatus } from '../types';

const PAGE_SIZE = 10;
const STATUS_TABS: Array<{ value: string; label: string }> = [
  { value: 'all', label: 'All' },
  { value: 'draft', label: 'Draft' },
  { value: 'submitted', label: 'Submitted' },
  { value: 'returned', label: 'Returned' },
  { value: 'approved', label: 'Approved' },
  { value: 'locked', label: 'Locked' },
];

export default function Assessments() {
  const ctx = useAcademic();
  const [tab, setTab] = useState('all');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [createOpen, setCreateOpen] = useState(false);
  const [submitTarget, setSubmitTarget] = useState<AssessmentTargetRow | null>(null);
  const [removeTarget, setRemoveTarget] = useState<AssessmentTargetRow | null>(null);
  const [lockedNote, setLockedNote] = useState<AssessmentTargetRow | null>(null);

  const classesQ = useClasses(ctx.yearId);
  const termsQ = useTerms(ctx.yearId);
  const areasQ = useLearningAreas();

  const classNameOf = (id: string): string => {
    const live = classesQ.data?.data.find((c) => c.id === id);
    if (live) return live.name;
    return SAMPLE_CLASSES.find((c) => c.id === id)?.name ?? 'Class';
  };
  const subjectNameOf = (id: string): string => {
    const live = areasQ.data?.find((a) => a.id === id);
    if (live) return live.name;
    return SAMPLE_SUBJECTS.find((s) => s.id === id)?.name ?? 'Learning area';
  };

  const filtered = useMemo(() => {
    let rows = ctx.targets;
    if (ctx.classId) rows = rows.filter((t) => t.classId === ctx.classId);
    if (ctx.subjectId) rows = rows.filter((t) => t.learningAreaId === ctx.subjectId);
    if (ctx.termId) rows = rows.filter((t) => t.termId === ctx.termId);
    if (tab !== 'all') rows = rows.filter((t) => t.status === tab);
    const q = query.trim().toLowerCase();
    if (q) rows = rows.filter((t) => t.name.toLowerCase().includes(q));
    return rows;
  }, [ctx.targets, ctx.classId, ctx.subjectId, ctx.termId, tab, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRows = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const hasSample = filtered.some((t) => isSampleId(t.id));

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of ctx.targets) map.set(t.status, (map.get(t.status) ?? 0) + 1);
    return map;
  }, [ctx.targets]);

  const confirmSubmit = () => {
    if (!submitTarget) return;
    if (isSampleId(submitTarget.id)) {
      ctx.setTargetStatus(submitTarget.id, 'submitted');
      ctx.notify(`“${submitTarget.name}” marked Submitted in the demo list.`);
    } else {
      ctx.notify(
        'Draft saved. The draft → submitted transition endpoint does not exist yet (dependency: targetSubmit) — ask the API team, then this button will submit for real.',
        'warning',
      );
    }
    setSubmitTarget(null);
  };

  const exportCsv = () => {
    downloadCsv(
      'assessments.csv',
      ['Name', 'Class', 'Learning area', 'Mode', 'Max marks', 'Status', 'Source'],
      filtered.map((t) => [
        t.name,
        classNameOf(t.classId),
        subjectNameOf(t.learningAreaId),
        t.mode,
        t.maxMarks ?? '',
        t.status,
        isSampleId(t.id) ? 'Sample' : 'Live',
      ]),
    );
    ctx.notify('Assessment list exported to CSV.');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Assessment planning"
        description="Plan level, marks and rubric assessments by class and learning area. Drafts autosave in the entry grid, then submit for HOD / coordinator review."
        actions={
          <>
            <Button variant="secondary" icon={<Download size={16} />} onClick={exportCsv}>
              Export CSV
            </Button>
            <Can permission="assessment_results.create">
              <Button icon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>
                New assessment
              </Button>
            </Can>
          </>
        }
      />

      <ContextBar />

      <SampleBanner>
        There is no <code>GET /assessment-targets</code> list endpoint yet, so this queue mixes
        live targets you create here (labelled <strong>Live</strong>) with labelled sample
        targets. Creation, entry and review use the real assessment APIs.
      </SampleBanner>

      <Card padding="none">
        <CardBody className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="w-full max-w-md">
              <label htmlFor="assess-search" className="label mb-1.5">Search assessments</label>
              <SearchInput
                id="assess-search"
                placeholder="Name contains…"
                value={query}
                onChange={(v) => { setQuery(v); setPage(1); }}
                onClear={() => { setQuery(''); setPage(1); }}
              />
            </div>
            <p className="text-sm text-slate-500" role="status">
              {filtered.length} result{filtered.length === 1 ? '' : 's'}
              {hasSample ? ' · includes sample rows' : ''}
            </p>
          </div>

          <Tabs defaultValue="all" onChange={(v) => { setTab(v); setPage(1); }}>
            {STATUS_TABS.map((t) => (
              <Tab key={t.value} value={t.value} label={`${t.label}${t.value !== 'all' ? ` (${counts.get(t.value) ?? 0})` : ''}`}>
                <span className="hidden">{t.label}</span>
              </Tab>
            ))}
          </Tabs>
        </CardBody>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Assessment</th>
                <th scope="col">Class</th>
                <th scope="col" className="hidden md:table-cell">Learning area</th>
                <th scope="col" className="hidden lg:table-cell">Mode</th>
                <th scope="col">Status</th>
                <th scope="col">Source</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((t) => (
                <tr key={t.id}>
                  <td>
                    <p className="font-medium text-slate-900">{t.name}</p>
                    <p className="text-xs text-slate-500">
                      {t.mode === 'marks' && t.maxMarks ? `Max marks ${t.maxMarks}` : t.mode}
                    </p>
                  </td>
                  <td>{classNameOf(t.classId)}</td>
                  <td className="hidden md:table-cell">{subjectNameOf(t.learningAreaId)}</td>
                  <td className="hidden lg:table-cell capitalize">{t.mode}</td>
                  <td><TargetStatusChip status={t.status} /></td>
                  <td>
                    {isSampleId(t.id) ? <Badge variant="warning" size="sm">Sample</Badge> : <Badge variant="success" size="sm">Live</Badge>}
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        to={`/academics/assessments/${t.id}/entry`}
                        aria-label={`Open ${t.name}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <Eye size={18} aria-hidden="true" />
                      </Link>
                      {t.status === 'draft' && (
                        <Can permission="assessment_results.submit">
                          <button
                            type="button"
                            aria-label={`Submit ${t.name} for review`}
                            onClick={() => setSubmitTarget(t)}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-teal-50 hover:text-teal-700 focus:outline-none focus:ring-2 focus:ring-primary"
                          >
                            <Send size={18} aria-hidden="true" />
                          </button>
                        </Can>
                      )}
                      {t.status === 'returned' && (
                        <Link
                          to={`/academics/assessments/${t.id}/entry`}
                          aria-label={`Rework ${t.name}`}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <RotateCcw size={18} aria-hidden="true" />
                        </Link>
                      )}
                      {t.status === 'locked' && (
                        <button
                          type="button"
                          aria-label={`${t.name} is locked`}
                          onClick={() => setLockedNote(t)}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <Lock size={18} aria-hidden="true" />
                        </button>
                      )}
                      {isSampleId(t.id) && (
                        <button
                          type="button"
                          aria-label={`Remove sample ${t.name}`}
                          onClick={() => setRemoveTarget(t)}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-red-50 hover:text-red-600 focus:outline-none focus:ring-2 focus:ring-red-500"
                        >
                          <Trash2 size={18} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={<ClipboardList size={44} aria-hidden="true" />}
                      title={query || tab !== 'all' ? 'No assessments match' : 'No assessments yet'}
                      description={
                        query || tab !== 'all'
                          ? 'Try clearing the search or choosing a different status tab.'
                          : 'Create an assessment to start recording levels and marks.'
                      }
                      action={
                        <Can permission="assessment_results.create">
                          <Button icon={<Plus size={16} />} onClick={() => setCreateOpen(true)}>
                            New assessment
                          </Button>
                        </Can>
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <Pagination
          page={safePage}
          pageSize={PAGE_SIZE}
          total={filtered.length}
          onPageChange={setPage}
        />
      </Card>

      {createOpen && (
        <CreateAssessmentDialog
          onClose={() => setCreateOpen(false)}
          onCreated={(t) => {
            ctx.addTarget(t);
            setCreateOpen(false);
            ctx.notify(`Assessment “${t.name}” created${isSampleId(t.id) ? ' (sample — API lists unavailable)' : ''}.`);
          }}
        />
      )}

      <ConfirmDialog
        isOpen={!!submitTarget}
        onClose={() => setSubmitTarget(null)}
        onConfirm={confirmSubmit}
        title="Submit for review?"
        message={`Submit “${submitTarget?.name ?? ''}” for HOD / coordinator review? Once submitted, the entry grid becomes read-only until it is approved or returned${isSampleId(submitTarget?.id ?? '') ? '' : '. Note: the submit transition endpoint is a documented backend dependency — your draft is saved either way.'}`}
        confirmLabel="Submit for review"
        variant="primary"
      />

      <ConfirmDialog
        isOpen={!!removeTarget}
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => {
          if (removeTarget) {
            ctx.setTargetStatus(removeTarget.id, 'draft');
            ctx.notify('Sample target removed from this demo list (local state only).');
          }
          setRemoveTarget(null);
        }}
        title="Remove sample assessment?"
        message="This only removes the labelled sample row from the demo list. Live records are never deleted from here — there is no delete assessment API."
        confirmLabel="Remove sample"
        variant="danger"
      />

      <ConfirmDialog
        isOpen={!!lockedNote}
        onClose={() => setLockedNote(null)}
        onConfirm={() => setLockedNote(null)}
        title="Assessment locked"
        message={`“${lockedNote?.name ?? ''}” is locked by the Academic Admin. To make changes, ask them to unlock it (assessment_results.unlock). Viewing remains available.`}
        confirmLabel="Understood"
        variant="primary"
      />
    </div>
  );
}

/* ------------------------------------------------------------- create dialog */

function CreateAssessmentDialog({
  onClose,
  onCreated,
}: {
  onClose: () => void;
  onCreated: (t: AssessmentTargetRow) => void;
}) {
  const ctx = useAcademic();
  const classesQ = useClasses(ctx.yearId);
  const termsQ = useTerms(ctx.yearId);
  const areasQ = useLearningAreas();

  const [name, setName] = useState('');
  const [termId, setTermId] = useState(ctx.termId && isUuid(ctx.termId) ? ctx.termId : '');
  const [classId, setClassId] = useState(ctx.classId && isUuid(ctx.classId) ? ctx.classId : '');
  const [areaId, setAreaId] = useState(ctx.subjectId && isUuid(ctx.subjectId) ? ctx.subjectId : '');
  const [strandId, setStrandId] = useState('');
  const [mode, setMode] = useState<TargetMode>('level');
  const [maxMarks, setMaxMarks] = useState('50');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const strandsQ = useStrands(areaId);

  const liveClasses = classesQ.data?.data ?? [];
  const liveTerms = termsQ.data?.data ?? [];
  const liveAreas = areasQ.data ?? [];

  const createMutation = useMutation({
    mutationFn: (body: Record<string, unknown>) =>
      api<AssessmentTargetRow>('/assessment-targets', send('POST', body)),
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!name.trim()) next.name = 'Give the assessment a name, e.g. “Mathematics — End term”.';
    if (!termId) next.termId = 'Choose a term.';
    if (!classId) next.classId = 'Choose a class.';
    if (!areaId) next.areaId = 'Choose a learning area.';
    if (mode === 'marks' && (!maxMarks || Number(maxMarks) < 1)) next.maxMarks = 'Enter maximum marks (at least 1).';
    setErrors(next);
    if (Object.keys(next).length > 0) return;

    const allUuid = isUuid(termId) && isUuid(classId) && isUuid(areaId);

    if (allUuid) {
      const body = {
        term_id: termId,
        class_id: classId,
        learning_area_id: areaId,
        ...(strandId ? { strand_id: strandId } : {}),
        name: name.trim(),
        mode,
        max_marks: mode === 'marks' ? Number(maxMarks) : null,
      };
      const parsed = createAssessmentTargetSchema.safeParse(body);
      if (!parsed.success) {
        setErrors({ form: parsed.error.issues[0]?.message ?? 'Check the form fields.' });
        return;
      }
      createMutation.mutate(parsed.data as unknown as Record<string, unknown>, {
        onSuccess: (row) => onCreated(row),
        onError: (err) => setErrors({ form: err instanceof Error ? err.message : 'Could not create the assessment.' }),
      });
      return;
    }

    // Sample scope: no live term/class/area is available, create a labelled demo target.
    const target: AssessmentTargetRow = {
      id: `sample-target-${Date.now()}`,
      termId: termId || SAMPLE_TERMS[1]!.id,
      classId: classId || SAMPLE_CLASSES[0]!.id,
      learningAreaId: areaId || SAMPLE_SUBJECTS[0]!.id,
      strandId: strandId || null,
      subStrandId: null,
      name: name.trim(),
      mode,
      maxMarks: mode === 'marks' ? Number(maxMarks) : null,
      teacherId: null,
      status: 'draft',
    };
    onCreated(target);
  };

  return (
    <Modal isOpen onClose={onClose} title="New assessment" size="lg">
      <form onSubmit={handleSubmit} className="space-y-5" noValidate>
        <p className="text-sm text-slate-600">
          Year context: <strong>{SAMPLE_YEAR.name}</strong>. If live terms, classes or learning
          areas are unavailable for your role, a clearly labelled sample assessment is created
          instead — the entry grid behaves identically.
        </p>
        <FormLayout columns={2}>
          <FormField label="Assessment name" required error={errors.name} className="sm:col-span-2">
            <Input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Mathematics — End term assessment"
              error={errors.name}
            />
          </FormField>
          <FormField label="Term" required error={errors.termId}>
            <Select
              value={termId}
              onChange={(e) => setTermId(e.target.value)}
              options={
                liveTerms.length > 0
                  ? liveTerms.map((t) => ({ value: t.id, label: t.name }))
                  : SAMPLE_TERMS.map((t) => ({ value: t.id, label: `${t.name} (sample)` }))
              }
              placeholder="Select term"
              error={errors.termId}
            />
          </FormField>
          <FormField label="Class" required error={errors.classId}>
            <Select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              options={
                liveClasses.length > 0
                  ? liveClasses.map((c) => ({ value: c.id, label: c.name }))
                  : SAMPLE_CLASSES.map((c) => ({ value: c.id, label: `${c.name} (sample)` }))
              }
              placeholder="Select class"
              error={errors.classId}
            />
          </FormField>
          <FormField label="Learning area" required error={errors.areaId}>
            <Select
              value={areaId}
              onChange={(e) => { setAreaId(e.target.value); setStrandId(''); }}
              options={
                liveAreas.length > 0
                  ? liveAreas.map((a) => ({ value: a.id, label: a.name }))
                  : SAMPLE_SUBJECTS.map((s) => ({ value: s.id, label: `${s.name} (sample)` }))
              }
              placeholder="Select learning area"
              error={errors.areaId}
            />
          </FormField>
          <FormField label="Strand (optional)" hint="Strands load from the selected learning area.">
            <Select
              value={strandId}
              onChange={(e) => setStrandId(e.target.value)}
              disabled={!areaId || !isUuid(areaId)}
              options={(strandsQ.data ?? []).map((s) => ({ value: s.id, label: s.name }))}
              placeholder={areaId && isUuid(areaId) ? 'No strand' : 'Available for live learning areas'}
            />
          </FormField>
          <FormField label="Mode" required>
            <Select
              value={mode}
              onChange={(e) => setMode(e.target.value as TargetMode)}
              options={[
                { value: 'level', label: 'Level (EE1–BE2 chips)' },
                { value: 'marks', label: 'Marks (score → level)' },
                { value: 'rubric', label: 'Rubric (criteria levels)' },
              ]}
            />
          </FormField>
          {mode === 'marks' && (
            <FormField label="Maximum marks" required error={errors.maxMarks} hint="Levels are derived with the shared CBC bands.">
              <Input type="number" min={1} value={maxMarks} onChange={(e) => setMaxMarks(e.target.value)} error={errors.maxMarks} />
            </FormField>
          )}
        </FormLayout>

        {errors.form && (
          <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">
            {errors.form}
          </p>
        )}

        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={createMutation.isPending}>Create assessment</Button>
        </div>
      </form>
    </Modal>
  );
}

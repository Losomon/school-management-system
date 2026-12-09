import { useEffect, useMemo, useRef, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  MessageSquareText,
  Paperclip,
  Printer,
  Save,
  Send,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import {
  EXAMPLE_SCORE_BANDS,
  scoreToLevel,
  submitAssessmentResultsSchema,
} from '@hsms/shared';
import { Can } from '../../../components/Can';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  Drawer,
  EmptyState,
  Input,
  Select,
  Textarea,
} from '../../../components/ui';
import { LevelChip } from '../../../design-system/components/LevelChip';
import { api, send } from '../../../lib/api';
import {
  LevelPicker,
  PageHeader,
  QueryError,
  SampleBanner,
  TargetStatusChip,
  isSampleId,
} from '../components';
import { useClasses, useLearningAreas, useStudents } from '../hooks';
import { learnerName, sampleRoster, isUuid } from '../sample';
import { useAcademic } from '../store';
import type { AssessmentResultRow, ResultStatus, StudentRow } from '../types';

interface GridRow {
  learner: StudentRow;
  score: string;
  level: string;
  status: ResultStatus;
  remark: string;
}

const READ_ONLY: Array<string> = ['submitted', 'approved', 'locked'];

export default function EntryGrid() {
  const { id = '' } = useParams();
  const ctx = useAcademic();
  const sample = isSampleId(id);
  const target = ctx.getTarget(id);

  const classesQ = useClasses(target?.classId && isUuid(target.classId) ? '' : '');
  const areasQ = useLearningAreas();
  const rosterQ = useStudents({
    page: 1,
    pageSize: 100,
    classId: target && isUuid(target.classId) ? target.classId : undefined,
  });
  const liveResultsQ = useQuery({
    queryKey: ['assessment-results', id],
    queryFn: () =>
      api<{ target: unknown; results: AssessmentResultRow[] }>(`/assessment-targets/${id}/results`),
    enabled: !!target && isUuid(id),
  });

  const className =
    classesQ.data?.data.find((c) => c.id === target?.classId)?.name ??
    (target?.classId === 'sample-class-g8w'
      ? 'Grade 8 West'
      : target?.classId === 'sample-class-g9e'
        ? 'Grade 9 East'
        : target?.classId === 'sample-class-g10s'
          ? 'Grade 10 South'
          : 'Grade 8 East');
  const subjectName =
    areasQ.data?.find((a) => a.id === target?.learningAreaId)?.name ??
    (target?.learningAreaId === 'sample-sub-eng'
      ? 'English'
      : target?.learningAreaId === 'sample-sub-bio'
        ? 'Biology'
        : target?.learningAreaId === 'sample-sub-kis'
          ? 'Kiswahili'
          : target?.learningAreaId === 'sample-sub-chem'
            ? 'Chemistry'
            : 'Mathematics');

  const roster: StudentRow[] = useMemo(() => {
    if (sample) return sampleRoster(className);
    return rosterQ.data?.data ?? [];
  }, [sample, className, rosterQ.data]);

  const [rows, setRows] = useState<GridRow[] | null>(null);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [activeLearner, setActiveLearner] = useState<StudentRow | null>(null);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [unlockNote, setUnlockNote] = useState(false);
  const gridRef = useRef<HTMLDivElement>(null);

  // Initialise rows once roster/results are known.
  useEffect(() => {
    if (!target || rows !== null) return;
    if (sample) {
      const stored = ctx.sampleResults[target.id] ?? [];
      const byLearner = new Map(stored.map((r) => [r.learnerId, r]));
      setRows(
        roster.map((learner) => {
          const r = byLearner.get(learner.id);
          return {
            learner,
            score: r?.score != null ? String(r.score) : '',
            level: r?.level ?? '',
            status: r?.status ?? 'entered',
            remark: r?.remark ?? '',
          };
    }),
      );
      return;
    }
    if (rosterQ.data && liveResultsQ.data) {
      const byLearner = new Map(liveResultsQ.data.results.map((r) => [r.learnerId, r]));
      setRows(
        roster.map((learner) => {
          const r = byLearner.get(learner.id);
          return {
            learner,
            score: r?.score != null ? String(r.score) : '',
            level: r?.level ?? '',
            status: r?.status ?? 'entered',
            remark: r?.remark ?? '',
          };
        }),
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, roster, liveResultsQ.data, rosterQ.data]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const readOnly = !target || READ_ONLY.includes(target.status);
  const canEdit = target && !readOnly;

  const updateRow = (learnerId: string, patch: Partial<GridRow>) => {
    setRows((prev) =>
      (prev ?? []).map((r) => (r.learner.id === learnerId ? { ...r, ...patch } : r)),
    );
    setDirty(true);
    setRowErrors((prev) => {
      const next = { ...prev };
      delete next[learnerId];
      return next;
    });
  };

  const derivedLevel = (row: GridRow): string | null => {
    if (target?.mode !== 'marks' || !row.score) return null;
    const score = Number(row.score);
    if (Number.isNaN(score) || !(target.maxMarks ?? 0)) return null;
    try {
      return scoreToLevel(score, target.maxMarks, EXAMPLE_SCORE_BANDS);
    } catch {
      return null;
    }
  };

  const validate = (current: GridRow[]): boolean => {
    const errors: Record<string, string> = {};
    const max = target?.maxMarks ?? null;
    for (const row of current) {
      if (row.status !== 'entered') continue;
      if (target?.mode === 'marks') {
        if (!row.score) errors[row.learner.id] = 'Enter a score or mark the learner absent/exempt.';
        else if (max != null && Number(row.score) > max) errors[row.learner.id] = `Score must not exceed ${max}.`;
        else if (Number(row.score) < 0) errors[row.learner.id] = 'Score cannot be negative.';
      } else if (!row.level) {
        errors[row.learner.id] = 'Choose a level or mark the learner absent/exempt.';
      }
    }
    setRowErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const saveMutation = useMutation({
    mutationFn: (payload: AssessmentResultRow[]) =>
      api(`/assessment-targets/${id}/results`, send('PUT', { results: payload })),
  });

  const handleSave = () => {
    if (!target || !rows) return;
    if (!validate(rows)) {
      ctx.notify('Some rows need attention — highlighted below.', 'warning');
      return;
    }
    const payload: AssessmentResultRow[] = rows.map((r) => ({
      learnerId: r.learner.id,
      score: target.mode === 'marks' && r.status === 'entered' ? Number(r.score) : null,
      level: target.mode === 'marks' ? derivedLevel(r) : r.level || null,
      status: r.status,
      remark: r.remark.trim() || null,
    }));

    if (sample) {
      ctx.setSampleResults(target.id, payload);
      setSavedAt(new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }));
      setDirty(false);
      ctx.notify('Draft saved (sample target — stored locally).');
      return;
    }

    const parsed = submitAssessmentResultsSchema.safeParse({
      results: payload.map((p) => ({
        learner_id: p.learnerId,
        score: p.score,
        level: p.level,
        status: p.status,
        remark: p.remark,
      })),
    });
    if (!parsed.success) {
      ctx.notify(parsed.error.issues[0]?.message ?? 'Validation failed.', 'error');
      return;
    }
    saveMutation.mutate(payload, {
      onSuccess: () => {
        setSavedAt(new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' }));
        setDirty(false);
        ctx.notify('Draft saved to the server.');
      },
      onError: (err) =>
        ctx.notify(err instanceof Error ? err.message : 'Save failed. Your entries are still on screen.', 'error'),
    });
  };

  const handleSubmit = () => {
    setConfirmSubmit(false);
    if (!target) return;
    handleSave();
    if (sample) {
      ctx.setTargetStatus(target.id, 'submitted');
      ctx.notify('Submitted for review (sample target). The grid is now read-only.');
    } else {
      ctx.notify(
        'Draft saved. Submitting needs POST /assessment-targets/:id/submit, which is not implemented yet (dependency: targetSubmit).',
        'warning',
      );
    }
  };

  const onGridKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const current = (e.target as HTMLElement).closest<HTMLElement>('[data-entry-row]');
    if (!current) return;
    const index = Number(current.dataset.entryRow ?? 0);
    const nextIndex = e.key === 'ArrowDown' ? index + 1 : index - 1;
    const next = gridRef.current?.querySelector<HTMLElement>(`[data-entry-row="${nextIndex}"] button:not([disabled])`);
    if (next) {
      e.preventDefault();
      next.focus();
    }
  };

  if (!target) {
    return (
      <div className="space-y-6">
        <PageHeader title="Assessment not found" description="This assessment is not in your planning list. It may have been created in another session (the list endpoint is a documented dependency), or the link is wrong." />
        <Card>
          <CardBody>
            <EmptyState
              title="Open Planning to choose an assessment"
              description="Live targets you create in this browser session appear in Planning immediately."
              action={
                <Link to="/academics/assessments" className="btn btn-primary">Go to Planning</Link>
              }
            />
          </CardBody>
        </Card>
      </div>
    );
  }

  const enteredCount = (rows ?? []).filter(
    (r) => r.status !== 'entered' || (target.mode === 'marks' ? r.score !== '' : r.level !== ''),
  ).length;

  return (
    <div className="space-y-6">
      <Link to="/academics/assessments" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> Back to Planning
      </Link>

      <PageHeader
        title={target.name}
        description={`${className} · ${subjectName} · Mode: ${target.mode}${target.mode === 'marks' && target.maxMarks ? ` (max ${target.maxMarks})` : ''}`}
        actions={
          <>
            <TargetStatusChip status={target.status} />
            <Button variant="secondary" icon={<Printer size={16} />} onClick={() => window.print()}>
              Print grid
            </Button>
          </>
        }
      />

      {sample && (
        <SampleBanner>
          Sample assessment — entries are stored locally in this browser session. Live
          assessments (created with real term/class/learning-area IDs) save through{' '}
          <code>PUT /assessment-targets/:id/results</code>.
        </SampleBanner>
      )}

      {target.status === 'returned' && (
        <Alert variant="error">
          <strong>Returned for correction.</strong> Your reviewer&apos;s comment is not exposed
          by an API yet (no GET reviews endpoint — dependency). Check with your HOD, correct the
          highlighted rows, save, then submit again.
        </Alert>
      )}
      {readOnly && target.status === 'submitted' && (
        <Alert variant="warning">
          Submitted — this grid is read-only while it is with your reviewer. You will be notified
          of the outcome.
        </Alert>
      )}
      {(target.status === 'approved' || target.status === 'locked') && (
        <Alert variant="info">
          <span className="flex flex-wrap items-center gap-2">
            <Lock size={15} aria-hidden="true" />
            {target.status === 'locked' ? 'This assessment is locked by the Academic Admin.' : 'Approved assessments are frozen for reporting.'}
            <Can permission="assessment_results.unlock">
              <Button size="sm" variant="secondary" onClick={() => setUnlockNote(true)}>
                Request unlock
              </Button>
            </Can>
          </span>
        </Alert>
      )}

      <Card>
        <CardBody className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-slate-700" role="status" aria-live="polite">
            {readOnly ? (
              <>Read-only · {enteredCount} of {rows?.length ?? 0} learners recorded</>
            ) : dirty ? (
              <>Unsaved changes · {enteredCount} of {rows?.length ?? 0} recorded</>
            ) : savedAt ? (
              <>Saved {savedAt} · {enteredCount} of {rows?.length ?? 0} recorded</>
            ) : (
              <>{enteredCount} of {rows?.length ?? 0} recorded</>
            )}
          </p>
          {!readOnly && (
            <div className="flex flex-wrap gap-2">
              <Can permission="assessment_results.update">
                <Button loading={saveMutation.isPending} onClick={handleSave} icon={<Save size={16} />}>
                  Save draft
                </Button>
              </Can>
              <Can permission="assessment_results.submit">
                <Button variant="secondary" icon={<Send size={16} />} onClick={() => setConfirmSubmit(true)}>
                  Submit for review
                </Button>
              </Can>
            </div>
          )}
        </CardBody>
      </Card>

      {!sample && rosterQ.isError && <QueryError error={rosterQ.error} onRetry={() => void rosterQ.refetch()} />}
      {!sample && liveResultsQ.isError && <QueryError error={liveResultsQ.error} onRetry={() => void liveResultsQ.refetch()} />}

      {target.mode === 'marks' && !readOnly && (
        <Alert variant="info">
          Levels are derived in your browser with the shared CBC helper and the demo score bands
          from <code>@hsms/shared</code> until the school&apos;s rating scales are configured
          (dependency: ratingScales). The server stores the level you send.
        </Alert>
      )}

      <Card padding="none">
        <div ref={gridRef} onKeyDown={onGridKeyDown} className="table-container">
          <table className="table" aria-label={`Entry grid for ${target.name}`}>
            <thead>
              <tr>
                <th scope="col" className="w-10">#</th>
                <th scope="col">Learner</th>
                <th scope="col">{target.mode === 'marks' ? `Score (max ${target.maxMarks ?? '—'})` : 'Level'}</th>
                {target.mode === 'marks' && <th scope="col">Derived level</th>}
                <th scope="col">Attendance in this assessment</th>
                <th scope="col">Feedback</th>
              </tr>
            </thead>
            <tbody>
              {(rows ?? []).map((row, index) => {
                const derived = derivedLevel(row);
                return (
                  <tr key={row.learner.id} className={rowErrors[row.learner.id] ? 'bg-red-50/60' : ''}>
                    <td className="text-slate-500">{index + 1}</td>
                    <td>
                      <p className="font-medium text-slate-900">{learnerName(row.learner)}</p>
                      <p className="text-xs text-slate-500">Adm. {row.learner.admissionNo}</p>
                      {rowErrors[row.learner.id] && (
                        <p className="mt-1 text-xs font-medium text-red-700" role="alert">{rowErrors[row.learner.id]}</p>
                      )}
                    </td>
                    <td data-entry-row={index}>
                      {target.mode === 'marks' ? (
                        <Input
                          aria-label={`Score for ${learnerName(row.learner)}`}
                          type="number"
                          min={0}
                          max={target.maxMarks ?? undefined}
                          value={row.score}
                          disabled={readOnly || row.status !== 'entered'}
                          onChange={(e) => updateRow(row.learner.id, { score: e.target.value })}
                          className="w-24"
                          error={rowErrors[row.learner.id]}
                        />
                      ) : (
                        <LevelPicker
                          name={learnerName(row.learner)}
                          value={row.level}
                          disabled={readOnly || row.status !== 'entered'}
                          onChange={(v) => updateRow(row.learner.id, { level: v })}
                        />
                      )}
                    </td>
                    {target.mode === 'marks' && (
                      <td>
                        {derived ? <LevelChip code={derived} showLabel /> : <span className="text-slate-400">—</span>}
                      </td>
                    )}
                    <td>
                      <Select
                        aria-label={`Status for ${learnerName(row.learner)}`}
                        value={row.status}
                        disabled={readOnly}
                        onChange={(e) => updateRow(row.learner.id, { status: e.target.value as ResultStatus })}
                        options={[
                          { value: 'entered', label: 'Entered' },
                          { value: 'absent', label: 'Absent' },
                          { value: 'exempt', label: 'Exempt' },
                        ]}
                        className="w-36"
                      />
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Feedback for ${learnerName(row.learner)}`}
                          onClick={() => setActiveLearner(row.learner)}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          {row.remark ? <CheckCircle2 size={18} className="text-teal-600" aria-hidden="true" /> : <MessageSquareText size={18} aria-hidden="true" />}
                        </button>
                        <button
                          type="button"
                          aria-label={`Evidence for ${learnerName(row.learner)}`}
                          onClick={() => setActiveLearner(row.learner)}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <Paperclip size={18} aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {rows !== null && rows.length === 0 && (
                <tr>
                  <td colSpan={target.mode === 'marks' ? 6 : 5}>
                    <EmptyState
                      title="No learners in this class yet"
                      description="Enrol learners in this class, or pick another class from Planning."
                    />
                  </td>
                </tr>
              )}
              {rows === null && (
                <tr>
                  <td colSpan={target.mode === 'marks' ? 6 : 5} className="py-10 text-center text-sm text-slate-500" role="status">
                    Loading class list…
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <p className="text-xs text-slate-500">
        Keyboard: Tab through levels, ↑ ↓ move between learners. Level codes always show their
        meaning on hover/focus — colour is never the only signal.
      </p>

      {/* Feedback / evidence drawer */}
      <Drawer
        isOpen={!!activeLearner}
        onClose={() => setActiveLearner(null)}
        title={activeLearner ? learnerName(activeLearner) : 'Learner feedback'}
      >
        {activeLearner && rows && (
          <LearnerFeedbackDrawer
            row={rows.find((r) => r.learner.id === activeLearner.id)!}
            readOnly={readOnly}
            mode={target.mode}
            isSample={sample}
            onChange={(patch) => updateRow(activeLearner.id, patch)}
            onClose={() => setActiveLearner(null)}
          />
        )}
      </Drawer>

      <SubmitConfirm
        open={confirmSubmit}
        targetName={target.name}
        onCancel={() => setConfirmSubmit(false)}
        onConfirm={handleSubmit}
      />
      <UnlockNote open={unlockNote} onClose={() => setUnlockNote(false)} onDone={() => { setUnlockNote(false); ctx.notify('Unlock requested. Your Academic Admin will be notified (demo — no unlock-request endpoint yet).', 'info'); }} />
    </div>
  );
}

function LearnerFeedbackDrawer({
  row,
  readOnly,
  mode,
  isSample,
  onChange,
  onClose,
}: {
  row: GridRow;
  readOnly: boolean;
  mode: string;
  isSample: boolean;
  onChange: (patch: Partial<GridRow>) => void;
  onClose: () => void;
}) {
  const [rubricRows, setRubricRows] = useState<Array<{ criterion: string; level: string }>>([
    { criterion: '', level: '' },
  ]);
  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-slate-500">Admission number</p>
        <p className="font-medium text-slate-900">{row.learner.admissionNo}</p>
      </div>

      <div>
        <label htmlFor="drawer-remark" className="label mb-1.5">Teacher remark / next step</label>
        <Textarea
          id="drawer-remark"
          value={row.remark}
          disabled={readOnly}
          onChange={(e) => onChange({ remark: e.target.value })}
          placeholder="One specific, kind observation and a next step…"
          rows={5}
        />
        <p className="hint">Saved with the grid when you press “Save draft”. Max 1,000 characters (API schema).</p>
      </div>

      <div>
        <p className="label mb-1.5">Evidence</p>
        <p className="flex items-start gap-2 rounded-lg border border-dashed border-slate-300 p-3 text-sm text-slate-600">
          <Paperclip size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Evidence upload is not wired yet — there is no assessment-evidence endpoint
            (documents exist for learners, not per-result). Attachments will appear here when
            the API lands; remarks above save today.
          </span>
        </p>
      </div>

      {mode === 'rubric' && (
        <div>
          <p className="label mb-1.5">Rubric criteria</p>
          {isSample ? (
            <div className="space-y-3">
              {rubricRows.map((r, i) => (
                <div key={i} className="space-y-2 rounded-lg border border-slate-200 p-3">
                  <Input
                    aria-label={`Criterion ${i + 1} name`}
                    placeholder="Criterion name, e.g. Accuracy of measurement"
                    value={r.criterion}
                    disabled={readOnly}
                    onChange={(e) =>
                      setRubricRows((prev) => prev.map((x, xi) => (xi === i ? { ...x, criterion: e.target.value } : x)))
                    }
                  />
                  <LevelPicker
                    name={`criterion ${i + 1}`}
                    value={r.level}
                    disabled={readOnly}
                    onChange={(v) => setRubricRows((prev) => prev.map((x, xi) => (xi === i ? { ...x, level: v } : x)))}
                  />
                </div>
              ))}
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={readOnly}
                onClick={() => setRubricRows((prev) => [...prev, { criterion: '', level: '' }])}
              >
                Add criterion (demo)
              </Button>
              <p className="hint">Demo criteria are preview-only: the live API needs criterion UUIDs from a rubric.</p>
            </div>
          ) : (
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
              Rubric criteria for live rubrics load from <code>GET /rubrics</code>, but there is no
              endpoint to fetch criteria for a rubric yet — this panel activates when it lands.
            </p>
          )}
        </div>
      )}

      <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
        <Badge variant="slate">{row.status}</Badge>
        <Button type="button" variant="secondary" onClick={onClose}>Close</Button>
      </div>
    </div>
  );
}

function SubmitConfirm({
  open,
  targetName,
  onCancel,
  onConfirm,
}: {
  open: boolean;
  targetName: string;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onCancel()}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="submit-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="submit-title" className="text-lg font-semibold text-slate-900">Submit for review?</h2>
        <p className="mt-2 text-sm text-slate-600">
          “{targetName}” will be locked for editing and sent to your reviewer. Make sure every
          learner is entered, marked absent, or marked exempt.
        </p>
        <div className="action-bar mt-5">
          <Button variant="secondary" onClick={onCancel}>Keep editing</Button>
          <Button onClick={onConfirm} icon={<Send size={16} />}>Submit for review</Button>
        </div>
      </div>
    </div>
  );
}

function UnlockNote({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const [reason, setReason] = useState('');
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4" role="presentation" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-labelledby="unlock-title" className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <h2 id="unlock-title" className="text-lg font-semibold text-slate-900">Request unlock</h2>
        <p className="mt-2 text-sm text-slate-600">
          Explain what needs correcting. There is no unlock-request endpoint yet, so this records
          the request in this browser session and tells you who to contact.
        </p>
        <label htmlFor="unlock-reason" className="label mb-1.5 mt-4">Reason</label>
        <Textarea id="unlock-reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} placeholder="e.g. Two scores were transposed for Grade 8 East…" />
        <div className="action-bar mt-5">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={onDone} disabled={!reason.trim()}>Send request</Button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { ConfirmDialog } from '../../../design-system/components/ConfirmDialog';
import { ContextBar, type Context } from '../../../design-system/components/ContextBar';
import { StatusBadge } from '../../../design-system/components/StatusBadge';
import { Tabs } from '../../../design-system/components/Tabs';
import { useToast } from '../../../design-system/components/Toast';
import { Alert, Button, Field, inputCls } from '../../../design-system/primitives/ui';
import { EntryGrid } from '../../../features/assessments/EntryGrid';
import {
  canSubmit,
  completion,
  emptyRows,
  isEditable,
  nextStatus,
  type Action,
  type Mode,
  type Row,
  type Status,
} from '../../../features/assessments/entryModel';
import { useAuth } from '../../../lib/auth';
import { AREAS, CLASSES, CLASS_LEARNERS, TERMS, YEARS } from '../../../mock/data';

interface QueueItem {
  id: string;
  title: string;
  by: string;
  learners: number;
  status: Status;
  reason?: string;
}
const OTHERS: QueueItem[] = [
  {
    id: 'q1',
    title: 'Mathematics · Grade 8 West',
    by: 'Mr. Kamau',
    learners: 8,
    status: 'submitted',
  },
  {
    id: 'q2',
    title: 'English · Grade 9 East',
    by: 'Ms. Atieno',
    learners: 28,
    status: 'submitted',
  },
];

export default function AssessmentPage() {
  const { can } = useAuth();
  const toast = useToast();
  const [ctx, setCtx] = useState<Context>({
    year: '2026',
    term: 't2',
    classId: '8E',
    area: 'Mathematics',
  });
  const [mode, setMode] = useState<Mode>('level');
  const learners = useMemo(() => CLASS_LEARNERS(ctx.classId), [ctx.classId]);
  const [rows, setRows] = useState<Row[]>(() => emptyRows(learners.map((l) => l.id)));
  const [status, setStatus] = useState<Status>('draft');
  const [reason, setReason] = useState<string | null>(null);
  const [saved, setSaved] = useState<string>('Not saved yet');
  const [queue, setQueue] = useState<QueueItem[]>(OTHERS);
  const [dialog, setDialog] = useState<null | { kind: 'return' | 'unlock'; id?: string }>(null);

  // a new context means a new grid
  useEffect(() => {
    setRows(emptyRows(learners.map((l) => l.id)));
    setStatus('draft');
    setReason(null);
    setSaved('Not saved yet');
  }, [learners]);

  // simulated autosave (replace with a debounced PUT /assessment-targets/:id/results)
  useEffect(() => {
    if (!isEditable(status) || rows.every((r) => r.level === null && !r.absent)) return;
    setSaved('Saving…');
    const t = setTimeout(
      () =>
        setSaved(
          `Saved ${new Date().toLocaleTimeString('en-KE', { hour: '2-digit', minute: '2-digit' })}`,
        ),
      600,
    );
    return () => clearTimeout(t);
  }, [rows, status]);

  const move = (a: Action, why?: string) => {
    const next = nextStatus(status, a);
    if (!next) return;
    setStatus(next);
    if (a === 'return') setReason(why ?? null);
    toast.success(
      {
        submit: 'Submitted for review',
        approve: 'Approved',
        return: 'Returned to the teacher',
        lock: 'Locked',
        unlock: 'Unlock request sent',
      }[a],
    );
  };

  const c = completion(rows);
  const canEnter = can('assessment_results.create');
  const caption = `${ctx.area}, ${CLASSES.find((x) => x.value === ctx.classId)?.label}, end of term`;

  const entry = (
    <div className="space-y-3">
      {status === 'returned' && reason && (
        <Alert>
          <b>Returned for correction:</b> {reason}
        </Alert>
      )}
      {status === 'submitted' && (
        <Alert kind="info">
          Submitted. Waiting for review. You can’t edit until it is returned.
        </Alert>
      )}
      {status === 'locked' && (
        <Alert kind="info">Locked. To change results, request an unlock with a reason.</Alert>
      )}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3">
          <StatusBadge status={status} />
          <span aria-live="polite" className="text-xs text-ink-600">
            {saved}
          </span>
        </div>
        <Field label="Recording mode">
          <select
            className={`${inputCls} w-40`}
            value={mode}
            disabled={!isEditable(status)}
            onChange={(e) => setMode(e.target.value as Mode)}
          >
            <option value="level">Performance level</option>
            <option value="marks">Marks → level</option>
          </select>
        </Field>
      </div>
      <EntryGrid
        learners={learners}
        rows={rows}
        onChange={setRows}
        mode={mode}
        status={status}
        caption={caption}
      />
      <div className="flex flex-wrap justify-end gap-2">
        {canEnter && isEditable(status) && (
          <Button disabled={!canSubmit(rows)} onClick={() => move('submit')}>
            Submit for review
          </Button>
        )}
        {isEditable(status) && !canSubmit(rows) && (
          <p className="self-center text-xs text-ink-600">
            {c.total - c.done} learner(s) still need a level or an absence mark.
          </p>
        )}
        {status === 'approved' && can('assessment_results.lock') && (
          <Button onClick={() => move('lock')}>Lock results</Button>
        )}
        {status === 'locked' && (
          <Button variant="secondary" onClick={() => setDialog({ kind: 'unlock' })}>
            {can('assessment_results.unlock') ? 'Unlock…' : 'Request unlock…'}
          </Button>
        )}
      </div>
    </div>
  );

  const review = (
    <div className="space-y-3">
      {!can('assessment_results.review') && (
        <Alert kind="info">You can see the queue but only reviewers can approve or return.</Alert>
      )}
      <ul className="divide-y divide-line rounded-card border border-line bg-surface">
        {[
          {
            id: 'live',
            title: `${ctx.area} · ${CLASSES.find((x) => x.value === ctx.classId)?.label}`,
            by: 'You',
            learners: learners.length,
            status,
          } as QueueItem,
          ...queue,
        ].map((q) => (
          <li key={q.id} className="flex flex-wrap items-center justify-between gap-3 p-3 text-sm">
            <div>
              <div className="font-medium">{q.title}</div>
              <div className="text-xs text-ink-600">
                {q.by} · {q.learners} learners
              </div>
            </div>
            <div className="flex items-center gap-2">
              <StatusBadge status={q.status} />
              {q.status === 'submitted' && (
                <>
                  <Button
                    disabled={!can('assessment_results.review')}
                    onClick={() =>
                      q.id === 'live'
                        ? move('approve')
                        : (setQueue((l) =>
                            l.map((x) => (x.id === q.id ? { ...x, status: 'approved' } : x)),
                          ),
                          toast.success('Approved'))
                    }
                  >
                    Approve
                  </Button>
                  <Button
                    variant="secondary"
                    disabled={!can('assessment_results.review')}
                    onClick={() => setDialog({ kind: 'return', id: q.id })}
                  >
                    Return…
                  </Button>
                </>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Assessment</h1>
      <ContextBar
        value={ctx}
        onChange={setCtx}
        years={YEARS}
        terms={TERMS}
        classes={CLASSES}
        areas={AREAS}
      />
      <Alert kind="info">Sample learners and results; nothing is saved to the server yet.</Alert>
      <Tabs
        tabs={[
          ...(can('assessment_results.create') || can('assessment_results.view')
            ? [{ id: 'entry', label: 'Record', panel: entry }]
            : []),
          ...(can('assessment_results.review')
            ? [
                {
                  id: 'review',
                  label: 'Review queue',
                  badge:
                    queue.filter((q) => q.status === 'submitted').length +
                    (status === 'submitted' ? 1 : 0),
                  panel: review,
                },
              ]
            : []),
        ]}
      />
      {dialog?.kind === 'return' && (
        <ConfirmDialog
          title="Return to teacher"
          message="The teacher will be notified and can correct and resubmit."
          confirmLabel="Return"
          requireReason
          onCancel={() => setDialog(null)}
          onConfirm={(why) => {
            if (dialog.id === 'live') move('return', why);
            else {
              setQueue((l) =>
                l.map((x) => (x.id === dialog.id ? { ...x, status: 'returned', reason: why } : x)),
              );
              toast.info('Returned to the teacher');
            }
            setDialog(null);
          }}
        />
      )}
      {dialog?.kind === 'unlock' && (
        <ConfirmDialog
          title={can('assessment_results.unlock') ? 'Unlock results' : 'Request unlock'}
          message="Unlocking reopens the grid. Every change is recorded with the old and new value."
          confirmLabel={can('assessment_results.unlock') ? 'Unlock' : 'Send request'}
          requireReason
          onCancel={() => setDialog(null)}
          onConfirm={() => {
            if (can('assessment_results.unlock')) move('unlock');
            else toast.info('Unlock request sent to the Academic Administrator');
            setDialog(null);
          }}
        />
      )}
    </div>
  );
}

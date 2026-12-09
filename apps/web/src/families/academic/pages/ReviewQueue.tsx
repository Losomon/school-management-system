import { useMemo, useState } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, Inbox, Lock, RotateCcw } from 'lucide-react';
import { Link } from 'react-router-dom';
import { reviewAssessmentTargetSchema } from '@hsms/shared';
import {
  Badge,
  Button,
  Card,
  CardBody,
  Drawer,
  EmptyState,
  Modal,
  Tabs,
  Tab,
  Textarea,
} from '../../../components/ui';
import { LevelChip } from '../../../design-system/components/LevelChip';
import { api, send } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';
import {
  AccessDenied,
  ContextBar,
  PageHeader,
  SampleBanner,
  TargetStatusChip,
  isSampleId,
} from '../components';
import { useClasses, useLearningAreas } from '../hooks';
import { learnerName, sampleRoster, isUuid } from '../sample';
import { useAcademic } from '../store';
import type { AssessmentResultRow, AssessmentTargetRow } from '../types';

type ReviewTab = 'submitted' | 'approved' | 'returned' | 'locked';

export default function ReviewQueue() {
  const { can } = useAuth();
  const ctx = useAcademic();
  const [tab, setTab] = useState<ReviewTab>('submitted');
  const [selected, setSelected] = useState<AssessmentTargetRow | null>(null);
  const [decisionOpen, setDecisionOpen] = useState<'approved' | 'returned' | null>(null);
  const [comment, setComment] = useState('');
  const [commentError, setCommentError] = useState('');

  const classesQ = useClasses('');
  const areasQ = useLearningAreas();

  const classNameOf = (t: AssessmentTargetRow): string =>
    classesQ.data?.data.find((c) => c.id === t.classId)?.name ??
    (t.classId === 'sample-class-g8w'
      ? 'Grade 8 West'
      : t.classId === 'sample-class-g9e'
        ? 'Grade 9 East'
        : t.classId === 'sample-class-g10s'
          ? 'Grade 10 South'
          : 'Grade 8 East');
  const subjectNameOf = (t: AssessmentTargetRow): string =>
    areasQ.data?.find((a) => a.id === t.learningAreaId)?.name ??
    ({ 'sample-sub-eng': 'English', 'sample-sub-bio': 'Biology', 'sample-sub-kis': 'Kiswahili', 'sample-sub-chem': 'Chemistry' }[t.learningAreaId] ?? 'Mathematics');

  const rows = useMemo(
    () =>
      ctx.targets.filter(
        (t) =>
          t.status === tab &&
          (!ctx.classId || t.classId === ctx.classId) &&
          (!ctx.subjectId || t.learningAreaId === ctx.subjectId) &&
          (!ctx.termId || t.termId === ctx.termId),
      ),
    [ctx.targets, ctx.classId, ctx.subjectId, ctx.termId, tab],
  );

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const t of ctx.targets) map.set(t.status, (map.get(t.status) ?? 0) + 1);
    return map;
  }, [ctx.targets]);

  const liveResultsQ = useQuery({
    queryKey: ['review-results', selected?.id],
    queryFn: () =>
      api<{ target: unknown; results: AssessmentResultRow[] }>(
        `/assessment-targets/${selected!.id}/results`,
      ),
    enabled: !!selected && isUuid(selected.id),
  });

  const reviewMutation = useMutation({
    mutationFn: (body: { decision: 'approved' | 'returned'; comment?: string }) =>
      api(`/assessment-targets/${selected!.id}/review`, send('POST', body)),
  });

  if (!can('assessment_results.review')) {
    return (
      <div className="space-y-6">
        <PageHeader title="Review queue" description="Decisions on submitted assessments." />
        <AccessDenied>
          Reviewing assessments needs the <code>assessment_results.review</code> permission
          (Academic Admin / CBC Coordinator / HOD default). Your account does not have it, so
          this queue is hidden — the API would reject the actions anyway.
        </AccessDenied>
      </div>
    );
  }

  const openDecision = (decision: 'approved' | 'returned') => {
    setDecisionOpen(decision);
    setComment('');
    setCommentError('');
  };

  const confirmDecision = () => {
    if (!selected || !decisionOpen) return;
    const parsed = reviewAssessmentTargetSchema.safeParse({
      decision: decisionOpen,
      comment: comment.trim() || undefined,
    });
    if (!parsed.success) {
      setCommentError(parsed.error.issues[0]?.message ?? 'A comment is required when returning.');
      return;
    }

    const finishLocal = () => {
      ctx.setTargetStatus(selected.id, decisionOpen);
      ctx.notify(
        decisionOpen === 'approved'
          ? `Approved “${selected.name}”. It can now be locked for reporting.`
          : `Returned “${selected.name}” with your comment. The teacher will see it in the entry grid banner.`,
      );
      setDecisionOpen(null);
      setSelected(null);
    };

    if (isSampleId(selected.id)) {
      finishLocal();
      return;
    }
    reviewMutation.mutate(
      { decision: decisionOpen, comment: comment.trim() || undefined },
      {
        onSuccess: finishLocal,
        onError: (err) =>
          ctx.notify(err instanceof Error ? err.message : 'Review failed. Nothing was changed.', 'error'),
      },
    );
  };

  const resultsForSelected: AssessmentResultRow[] =
    selected && isSampleId(selected.id)
      ? (ctx.sampleResults[selected.id] ?? [])
      : (liveResultsQ.data?.results ?? []);

  const rosterById = new Map(
    sampleRoster(selected ? classNameOf(selected) : '').map((l) => [l.id, l]),
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Review queue"
        description="Approve or return submitted assessments. Returning always needs a comment — the teacher sees it at the top of their entry grid."
      />
      <ContextBar />
      <SampleBanner>
        There is no target-list endpoint yet, so submitted sample assessments appear here
        alongside live ones. Decisions on live targets post to the real review API; sample
        decisions update this demo list.
      </SampleBanner>

      <Card padding="none">
        <CardBody className="space-y-4">
          <Tabs defaultValue="submitted" onChange={(v) => setTab(v as ReviewTab)}>
            {(['submitted', 'approved', 'returned', 'locked'] as ReviewTab[]).map((t) => (
              <Tab key={t} value={t} label={`${t[0]!.toUpperCase() + t.slice(1)} (${counts.get(t) ?? 0})`}>
                <span className="hidden">{t}</span>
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
                <th scope="col">Status</th>
                <th scope="col">Source</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.id}>
                  <td className="font-medium text-slate-900">{t.name}</td>
                  <td>{classNameOf(t)}</td>
                  <td className="hidden md:table-cell">{subjectNameOf(t)}</td>
                  <td><TargetStatusChip status={t.status} /></td>
                  <td>
                    {isSampleId(t.id) ? <Badge variant="warning" size="sm">Sample</Badge> : <Badge variant="success" size="sm">Live</Badge>}
                  </td>
                  <td>
                    <div className="flex items-center justify-end gap-2">
                      <Button size="sm" variant="secondary" onClick={() => setSelected(t)}>
                        Inspect
                      </Button>
                      {t.status === 'submitted' && (
                        <>
                          <Button size="sm" onClick={() => { setSelected(t); openDecision('approved'); }} icon={<CheckCircle2 size={14} />}>
                            Approve
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => { setSelected(t); openDecision('returned'); }} icon={<RotateCcw size={14} />}>
                            Return
                          </Button>
                        </>
                      )}
                      {t.status === 'approved' && (
                        <Button
                          size="sm"
                          variant="secondary"
                          icon={<Lock size={14} />}
                          onClick={() => {
                            if (isSampleId(t.id)) {
                              ctx.setTargetStatus(t.id, 'locked');
                              ctx.notify(`Locked “${t.name}” (sample).`);
                            } else {
                              ctx.notify('Locking needs a lock transition endpoint that does not exist yet (dependency). Approved targets are already frozen for editing.', 'warning');
                            }
                          }}
                        >
                          Lock
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <EmptyState
                      icon={<Inbox size={44} aria-hidden="true" />}
                      title={tab === 'submitted' ? 'Queue is clear' : `No ${tab} assessments`}
                      description={
                        tab === 'submitted'
                          ? 'New submissions will appear here as soon as teachers submit them.'
                          : 'Assessments in this state will appear here.'
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Drawer isOpen={!!selected} onClose={() => setSelected(null)} title={selected?.name ?? 'Assessment'}>
        {selected && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <TargetStatusChip status={selected.status} />
              <Badge variant="slate" size="sm">{isSampleId(selected.id) ? 'Sample target' : 'Live target'}</Badge>
              <Badge variant="slate" size="sm">{classNameOf(selected)}</Badge>
              <Badge variant="slate" size="sm">{subjectNameOf(selected)}</Badge>
            </div>
            <p className="text-sm text-slate-600">
              Mode: <strong className="capitalize text-slate-900">{selected.mode}</strong>
              {selected.mode === 'marks' && selected.maxMarks ? ` · max ${selected.maxMarks}` : ''}.{' '}
              <Link to={`/academics/assessments/${selected.id}/entry`} className="font-medium text-primary hover:underline">
                Open the full entry grid
              </Link>
            </p>

            {liveResultsQ.isLoading && !isSampleId(selected.id) && (
              <p className="text-sm text-slate-500" role="status">Loading submitted results…</p>
            )}
            {liveResultsQ.isError && !isSampleId(selected.id) && (
              <p className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">
                Could not load results: {liveResultsQ.error instanceof Error ? liveResultsQ.error.message : 'unknown error'}
              </p>
            )}

            <div className="space-y-2">
              {resultsForSelected.map((r) => {
                const learner = rosterById.get(r.learnerId);
                return (
                  <div key={r.learnerId} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
                    <div>
                      <p className="text-sm font-medium text-slate-900">
                        {learner ? learnerName(learner) : 'Learner'}
                      </p>
                      {r.remark && <p className="text-xs text-slate-500">{r.remark}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      {r.status !== 'entered' ? (
                        <Badge variant="warning" size="sm">{r.status}</Badge>
                      ) : r.level ? (
                        <LevelChip code={r.level} showLabel />
                      ) : r.score != null ? (
                        <Badge variant="slate">{r.score}{selected.maxMarks ? ` / ${selected.maxMarks}` : ''}</Badge>
                      ) : (
                        <Badge variant="danger" size="sm">Missing</Badge>
                      )}
                    </div>
                  </div>
                );
              })}
              {resultsForSelected.length === 0 && !liveResultsQ.isLoading && (
                <p className="text-sm text-slate-600">No results recorded for this assessment.</p>
              )}
            </div>

            {selected.status === 'submitted' && (
              <div className="flex flex-wrap gap-2 border-t border-slate-200 pt-4">
                <Button onClick={() => openDecision('approved')} icon={<CheckCircle2 size={16} />}>Approve</Button>
                <Button variant="outline" onClick={() => openDecision('returned')} icon={<RotateCcw size={16} />}>Return with comment</Button>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {decisionOpen && selected && (
        <Modal isOpen onClose={() => setDecisionOpen(null)} title={decisionOpen === 'approved' ? 'Approve assessment?' : 'Return assessment?'} size="md">
          <div className="space-y-4">
            <p className="text-sm text-slate-600">
              {decisionOpen === 'approved'
                ? <>Approve <strong>“{selected.name}”</strong>? Results become eligible for report forms. You can still lock it afterwards.</>
                : <>Return <strong>“{selected.name}”</strong> to the teacher? Describe exactly what to correct — this comment is required and audited.</>}
            </p>
            <div>
              <label htmlFor="review-comment" className="label mb-1.5">
                Comment {decisionOpen === 'returned' ? '(required)' : '(optional)'}
              </label>
              <Textarea
                id="review-comment"
                autoFocus={decisionOpen === 'returned'}
                value={comment}
                onChange={(e) => { setComment(e.target.value); setCommentError(''); }}
                placeholder={
                  decisionOpen === 'returned'
                    ? 'e.g. Three learners are missing levels and two scores look transposed. Please check rows 4 and 9.'
                    : 'Optional note for moderation records…'
                }
                error={commentError}
                rows={4}
              />
            </div>
            <div className="action-bar">
              <Button variant="secondary" onClick={() => setDecisionOpen(null)}>Cancel</Button>
              <Button
                variant={decisionOpen === 'returned' ? 'danger' : 'primary'}
                loading={reviewMutation.isPending}
                onClick={confirmDecision}
                icon={decisionOpen === 'approved' ? <CheckCircle2 size={16} /> : <RotateCcw size={16} />}
              >
                {decisionOpen === 'approved' ? 'Approve assessment' : 'Return assessment'}
              </Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}

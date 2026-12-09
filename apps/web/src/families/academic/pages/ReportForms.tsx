import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CheckCircle2,
  Download,
  Eye,
  FileText,
  PenSquare,
  Plus,
  Printer,
  Send,
} from 'lucide-react';
import {
  generateReportFormsSchema,
  publishReportFormsSchema,
  updateReportRemarksSchema,
} from '@hsms/shared';
import { Can } from '../../../components/Can';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  ConfirmDialog,
  Drawer,
  EmptyState,
  FormField,
  FormLayout,
  Modal,
  Pagination,
  Select,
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
  QueryError,
  ReportStatusChip,
  downloadCsv,
  formatDateKe,
} from '../components';
import { useClasses, useLearningAreas, useReportForms, useStudents, useTerms } from '../hooks';
import { SAMPLE_LEARNERS, isUuid, learnerName } from '../sample';
import { useAcademic } from '../store';
import type { PrintReport, ReportFormRow } from '../types';

type StatusTab = 'all' | 'draft' | 'approved' | 'published';

export default function ReportForms() {
  const { can } = useAuth();
  const ctx = useAcademic();
  const queryClient = useQueryClient();

  const [tab, setTab] = useState<StatusTab>('all');
  const [page, setPage] = useState(1);
  const [generateOpen, setGenerateOpen] = useState(false);
  const [publishOpen, setPublishOpen] = useState(false);
  const [remarksFor, setRemarksFor] = useState<ReportFormRow | null>(null);
  const [printFor, setPrintFor] = useState<ReportFormRow | null>(null);
  const [approveFor, setApproveFor] = useState<ReportFormRow | null>(null);

  const liveTerm = ctx.termId && isUuid(ctx.termId) ? ctx.termId : '';
  const liveClass = ctx.classId && isUuid(ctx.classId) ? ctx.classId : '';

  const reportsQ = useReportForms({
    page,
    termId: liveTerm || undefined,
    classId: liveClass || undefined,
    status: tab === 'all' ? undefined : tab,
  });

  const learnersQ = useStudents({ page: 1, pageSize: 100, classId: liveClass || undefined });
  const nameOf = (learnerId: string): string => {
    const live = (learnersQ.data?.data ?? []).find((l) => l.id === learnerId);
    if (live) return learnerName(live);
    const sample = SAMPLE_LEARNERS.find((l) => l.id === learnerId);
    return sample ? `${learnerName(sample)} (sample)` : learnerId.slice(0, 8) + '…';
  };

  const invalidate = () => void queryClient.invalidateQueries({ queryKey: ['report-forms'] });

  const approveMutation = useMutation({
    mutationFn: (id: string) => api(`/report-forms/${id}/approve`, send('POST')),
    onSuccess: () => { invalidate(); ctx.notify('Report form approved.'); },
    onError: (err) => ctx.notify(err instanceof Error ? err.message : 'Approval failed.', 'error'),
  });

  if (!can('report_forms.view')) {
    return (
      <div className="space-y-6">
        <PageHeader title="Report forms" description="Generate, remark, approve and publish term report forms." />
        <AccessDenied>
          Report forms need <code>report_forms.view</code>. Class Teachers normally hold it for
          their class; Academic Admins can generate and publish. Without the permission this page
          is hidden and the API rejects the calls.
        </AccessDenied>
      </div>
    );
  }

  const rows = reportsQ.data?.data ?? [];
  const canPublish = !!liveTerm && !!liveClass;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Report forms"
        description="Generate drafts from approved assessments, add class teacher remarks, approve, then publish the whole class at once. Published forms are what parents see."
        actions={
          <>
            <Button
              variant="secondary"
              icon={<Download size={16} />}
              onClick={() => {
                downloadCsv(
                  'report-forms.csv',
                  ['Learner', 'Status', 'Class teacher remark', 'Generated'],
                  rows.map((r) => [nameOf(r.learnerId), r.status, r.classTeacherRemark ?? '', r.generatedAt ?? '']),
                );
                ctx.notify('Report form list exported to CSV.');
              }}
            >
              Export CSV
            </Button>
            <Can permission="report_forms.create">
              <Button icon={<Plus size={16} />} onClick={() => setGenerateOpen(true)}>Generate forms</Button>
            </Can>
            <Can permission="report_forms.publish">
              <Button
                variant="outline"
                icon={<Send size={16} />}
                disabled={!canPublish}
                title={canPublish ? 'Publish approved forms for the selected term and class' : 'Select a live term and class in the context bar first'}
                onClick={() => setPublishOpen(true)}
              >
                Publish class
              </Button>
            </Can>
          </>
        }
      />

      <ContextBar />
      {!canPublish && (
        <Alert variant="info">
          Pick a <strong>live term and class</strong> in the context bar to enable publishing
          and precise filtering. The list below still shows matching forms where the API allows.
        </Alert>
      )}

      <Card padding="none">
        <CardBody className="space-y-4">
          <Tabs defaultValue="all" onChange={(v) => { setTab(v as StatusTab); setPage(1); }}>
            {(['all', 'draft', 'approved', 'published'] as StatusTab[]).map((t) => (
              <Tab key={t} value={t} label={t === 'all' ? 'All forms' : t[0]!.toUpperCase() + t.slice(1)}>
                <span className="hidden">{t}</span>
              </Tab>
            ))}
          </Tabs>
          {reportsQ.isError && <QueryError error={reportsQ.error} onRetry={() => void reportsQ.refetch()} />}
        </CardBody>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Learner</th>
                <th scope="col">Status</th>
                <th scope="col" className="hidden md:table-cell">Class teacher remark</th>
                <th scope="col" className="hidden lg:table-cell">Generated</th>
                <th scope="col" className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {reportsQ.isLoading ? (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-sm text-slate-500" role="status">Loading report forms…</td>
                </tr>
              ) : rows.map((r) => (
                <tr key={r.id}>
                  <td className="font-medium text-slate-900">{nameOf(r.learnerId)}</td>
                  <td><ReportStatusChip status={r.status} /></td>
                  <td className="hidden max-w-xs truncate md:table-cell">
                    {r.classTeacherRemark ? r.classTeacherRemark : <span className="text-amber-700">Not written yet</span>}
                  </td>
                  <td className="hidden lg:table-cell">{r.generatedAt ? formatDateKe(r.generatedAt) : '—'}</td>
                  <td>
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        aria-label={`Preview report for ${nameOf(r.learnerId)}`}
                        onClick={() => setPrintFor(r)}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary"
                      >
                        <Eye size={18} aria-hidden="true" />
                      </button>
                      <Can permission="report_forms.create">
                        <button
                          type="button"
                          aria-label={`Edit remarks for ${nameOf(r.learnerId)}`}
                          disabled={r.status === 'published'}
                          onClick={() => setRemarksFor(r)}
                          className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-40"
                        >
                          <PenSquare size={18} aria-hidden="true" />
                        </button>
                      </Can>
                      {r.status === 'draft' && (
                        <Can permission="report_forms.approve">
                          <button
                            type="button"
                            aria-label={`Approve report for ${nameOf(r.learnerId)}`}
                            onClick={() => setApproveFor(r)}
                            className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-primary"
                          >
                            <CheckCircle2 size={18} aria-hidden="true" />
                          </button>
                        </Can>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {!reportsQ.isLoading && rows.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <EmptyState
                      icon={<FileText size={44} aria-hidden="true" />}
                      title={tab === 'all' ? 'No report forms yet' : `No ${tab} report forms`}
                      description="Generate report forms for a term and class to start the remark → approve → publish flow."
                      action={
                        <Can permission="report_forms.create">
                          <Button icon={<Plus size={16} />} onClick={() => setGenerateOpen(true)}>Generate forms</Button>
                        </Can>
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <Pagination page={page} pageSize={25} total={reportsQ.data?.meta.total ?? 0} onPageChange={setPage} disabled={reportsQ.isLoading} />
      </Card>

      {generateOpen && (
        <GenerateDialog
          onClose={() => setGenerateOpen(false)}
          onDone={(count) => {
            setGenerateOpen(false);
            invalidate();
            ctx.notify(`Generated ${count} report form(s) for the selected class. Drafts now need remarks and approval.`);
          }}
        />
      )}

      {remarksFor && (
        <RemarksDrawer
          report={remarksFor}
          learnerName={nameOf(remarksFor.learnerId)}
          onClose={() => setRemarksFor(null)}
          onSaved={() => { setRemarksFor(null); invalidate(); ctx.notify('Remarks saved.'); }}
        />
      )}

      {printFor && (
        <PrintPreviewDrawer report={printFor} learnerName={nameOf(printFor.learnerId)} onClose={() => setPrintFor(null)} />
      )}

      <ConfirmDialog
        isOpen={!!approveFor}
        onClose={() => setApproveFor(null)}
        onConfirm={() => approveFor && approveMutation.mutate(approveFor.id, { onSuccess: () => setApproveFor(null) })}
        title="Approve this report form?"
        message={`Approve the report form for ${approveFor ? nameOf(approveFor.learnerId) : ''}? Approved forms are eligible for class publishing. Remarks can still be edited until publishing.`}
        confirmLabel="Approve report"
        variant="primary"
        loading={approveMutation.isPending}
      />

      <ConfirmDialog
        isOpen={publishOpen}
        onClose={() => setPublishOpen(false)}
        onConfirm={() => {
          const parsed = publishReportFormsSchema.safeParse({ term_id: liveTerm, class_id: liveClass });
          if (!parsed.success) {
            ctx.notify('Select a live term and class first.', 'warning');
            setPublishOpen(false);
            return;
          }
          api(`/report-forms/publish`, send('POST', parsed.data))
            .then((data) => {
              const count = Array.isArray(data) ? data.length : 0;
              invalidate();
              ctx.notify(`Published ${count} approved report form(s). Parents can now see them.`);
            })
            .catch((err) => ctx.notify(err instanceof Error ? err.message : 'Publishing failed.', 'error'))
            .finally(() => setPublishOpen(false));
        }}
        title="Publish approved forms for this class?"
        message="Publishing makes every approved report form in the selected term and class visible to parents immediately. Drafts are not published. This cannot be undone from here."
        confirmLabel="Publish class forms"
        variant="primary"
      />
    </div>
  );
}

/* --------------------------------------------------------------- generate */

function GenerateDialog({ onClose, onDone }: { onClose: () => void; onDone: (count: number) => void }) {
  const ctx = useAcademic();
  const termsQ = useTerms(ctx.yearId);
  const classesQ = useClasses(ctx.yearId);
  const [termId, setTermId] = useState(ctx.termId && isUuid(ctx.termId) ? ctx.termId : '');
  const [classId, setClassId] = useState(ctx.classId && isUuid(ctx.classId) ? ctx.classId : '');
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: (body: { term_id: string; class_id: string }) =>
      api<unknown>('/report-forms/generate', send('POST', body)),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const parsed = generateReportFormsSchema.safeParse({ term_id: termId, class_id: classId });
    if (!parsed.success) {
      setError('Choose a term and a class. (Sample IDs cannot generate live forms.)');
      return;
    }
    mutation.mutate(parsed.data, {
      onSuccess: (data) => onDone(Array.isArray(data) ? data.length : 0),
      onError: (err) => setError(err instanceof Error ? err.message : 'Generation failed.'),
    });
  };

  return (
    <Modal isOpen onClose={onClose} title="Generate report forms" size="md">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <p className="text-sm text-slate-600">
          One draft form is created (or refreshed) per actively enrolled learner in the class,
          using approved assessment results for the term.
        </p>
        <FormLayout columns={1}>
          <FormField label="Term" required>
            <Select
              value={termId}
              onChange={(e) => setTermId(e.target.value)}
              options={(termsQ.data?.data ?? []).map((t) => ({ value: t.id, label: t.name }))}
              placeholder="Select term"
            />
          </FormField>
          <FormField label="Class" required>
            <Select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              options={(classesQ.data?.data ?? []).map((c) => ({ value: c.id, label: c.name }))}
              placeholder="Select class"
            />
          </FormField>
        </FormLayout>
        {(termsQ.data?.data.length ?? 0) === 0 && (
          <Alert variant="warning">No live terms/classes loaded — your role may lack <code>academic.view / classes.view</code>. Ask the Academic Admin to generate forms.</Alert>
        )}
        {error && <Alert variant="error">{error}</Alert>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>Generate forms</Button>
        </div>
      </form>
    </Modal>
  );
}

/* ----------------------------------------------------------------- remarks */

function RemarksDrawer({
  report,
  learnerNameLabel,
  onClose,
  onSaved,
}: {
  report: ReportFormRow;
  learnerNameLabel: string;
  onClose: () => void;
  onSaved: () => void;
}) {
  const ctx = useAcademic();
  const [classRemark, setClassRemark] = useState(report.classTeacherRemark ?? '');
  const [principalRemark, setPrincipalRemark] = useState(report.principalRemark ?? '');
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      api(`/report-forms/${report.id}/remarks`, send('PATCH', {
        class_teacher_remark: classRemark.trim() || null,
        principal_remark: principalRemark.trim() || null,
      })),
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save remarks.'),
  });

  const save = () => {
    const parsed = updateReportRemarksSchema.safeParse({
      class_teacher_remark: classRemark.trim() || null,
      principal_remark: principalRemark.trim() || null,
    });
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Check the remarks.'); return; }
    if (classRemark === (report.classTeacherRemark ?? '') && principalRemark === (report.principalRemark ?? '')) {
      ctx.notify('No changes to save.', 'info');
      onClose();
      return;
    }
    mutation.mutate();
  };

  return (
    <Drawer isOpen onClose={onClose} title={`Remarks — ${learnerNameLabel}`} size="lg">
      <div className="space-y-5">
        <div className="flex items-center gap-2">
          <ReportStatusChip status={report.status} />
          <Badge variant="slate" size="sm">Generated {report.generatedAt ? formatDateKe(report.generatedAt) : '—'}</Badge>
        </div>
        <div>
          <label htmlFor="ct-remark" className="label mb-1.5">Class teacher remark</label>
          <Textarea
            id="ct-remark"
            autoFocus
            value={classRemark}
            onChange={(e) => setClassRemark(e.target.value)}
            rows={5}
            maxLength={2000}
            placeholder="Strengths, character, guidance for next term…"
          />
          <p className="hint">{classRemark.length} / 2,000 characters. Printed exactly as written.</p>
        </div>
        <div>
          <label htmlFor="p-remark" className="label mb-1.5">Principal’s remark (optional)</label>
          <Textarea
            id="p-remark"
            value={principalRemark}
            onChange={(e) => setPrincipalRemark(e.target.value)}
            rows={4}
            maxLength={2000}
            placeholder="Only the Principal edits this in the office flow; the API accepts it with report_forms.create today."
          />
        </div>
        {error && <Alert variant="error">{error}</Alert>}
        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button onClick={save} loading={mutation.isPending}>Save remarks</Button>
        </div>
      </div>
    </Drawer>
  );
}

/* ------------------------------------------------------------- print preview */

function PrintPreviewDrawer({
  report,
  learnerNameLabel,
  onClose,
}: {
  report: ReportFormRow;
  learnerNameLabel: string;
  onClose: () => void;
}) {
  const areasQ = useLearningAreas();
  const printQ = useQuery({
    queryKey: ['report-print', report.id],
    queryFn: () => api<PrintReport>(`/report-forms/${report.id}/print`),
  });
  const data = printQ.data;
  const areaName = (id: string) => areasQ.data?.find((a) => a.id === id)?.name ?? id.slice(0, 8) + '…';

  const grouped = useMemo(() => {
    const map = new Map<string, PrintReport['performance'][number][]>();
    for (const p of data?.performance ?? []) {
      const rows = map.get(p.learningAreaId) ?? [];
      rows.push(p);
      map.set(p.learningAreaId, rows);
    }
    return [...map.entries()];
  }, [data]);

  return (
    <Drawer isOpen onClose={onClose} title={`Report preview — ${learnerNameLabel}`} size="lg">
      <div className="space-y-4 print:shadow-none">
        {printQ.isLoading && <p className="text-sm text-slate-500" role="status">Loading report…</p>}
        {printQ.isError && <QueryError error={printQ.error} onRetry={() => void printQ.refetch()} />}
        {data && (
          <>
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">{data.learner.name}</p>
                <p className="text-sm text-slate-500">Adm. {data.learner.admission_no}</p>
              </div>
              <ReportStatusChip status={data.report.status} />
            </div>
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Learning area</th>
                    <th scope="col">Score</th>
                    <th scope="col">Level</th>
                    <th scope="col">Teacher remark</th>
                  </tr>
                </thead>
                <tbody>
                  {grouped.map(([areaId, rows]) => (
                    <tr key={areaId}>
                      <td className="font-medium text-slate-900">{areaName(areaId)}</td>
                      <td>{rows.map((r) => (r.score != null ? r.score : '—')).join(', ')}</td>
                      <td>
                        <span className="flex flex-wrap gap-1">
                          {rows.map((r, i) =>
                            r.level ? <LevelChip key={i} code={r.level} showLabel /> : <span key={i} className="text-slate-400">—</span>,
                          )}
                        </span>
                      </td>
                      <td className="text-slate-600">{rows.map((r) => r.remark).filter(Boolean).join(' ') || '—'}</td>
                    </tr>
                  ))}
                  {grouped.length === 0 && (
                    <tr>
                      <td colSpan={4} className="text-slate-600">No approved assessment results feed this report yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
            {data.report.classTeacherRemark && (
              <div>
                <p className="label mb-1">Class teacher remark</p>
                <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-800">{data.report.classTeacherRemark}</p>
              </div>
            )}
            {data.report.principalRemark && (
              <div>
                <p className="label mb-1">Principal’s remark</p>
                <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-800">{data.report.principalRemark}</p>
              </div>
            )}
          </>
        )}
        <div className="flex justify-end gap-2 border-t border-slate-200 pt-4 print:hidden">
          <Button variant="secondary" onClick={onClose}>Close</Button>
          <Button icon={<Printer size={16} />} onClick={() => window.print()} disabled={!data}>Print / PDF</Button>
        </div>
      </div>
    </Drawer>
  );
}

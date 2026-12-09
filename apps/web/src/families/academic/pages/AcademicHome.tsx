import {
  ArrowRight,
  CalendarCheck2,
  ClipboardCheck,
  FileText,
  Gauge,
  GraduationCap,
  Inbox,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Can } from '../../../components/Can';
import {
  Alert,
  Badge,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  StatCard,
} from '../../../components/ui';
import { useAuth } from '../../../lib/auth';
import {
  ContextBar,
  PageHeader,
  QueryError,
  SampleBanner,
  TargetStatusChip,
  isSampleId,
  todayIso,
} from '../components';
import { useAttendanceSessions, useClasses, useReportForms, useStudents } from '../hooks';
import { useAcademic } from '../store';
import { SAMPLE_ATTENDANCE_TODAY, SAMPLE_CLASSES } from '../sample';

export default function AcademicHome() {
  const { user } = useAuth();
  const ctx = useAcademic();
  const today = todayIso();

  const learners = useStudents({ page: 1, pageSize: 1, classId: ctx.classId || undefined });
  const sessions = useAttendanceSessions({ page: 1, pageSize: 50, date: today });
  const classes = useClasses(ctx.yearId);
  const reportsDraft = useReportForms({ page: 1, termId: ctx.termId || undefined, status: 'draft' });

  const inReview = ctx.targets.filter((t) => t.status === 'submitted');
  const returned = ctx.targets.filter((t) => t.status === 'returned');
  const usingSampleClasses = classes.isError || !classes.data || classes.data.data.length === 0;
  const classRows = usingSampleClasses
    ? SAMPLE_CLASSES.map((c) => ({ id: c.id, name: c.name, capacity: c.learners, teacher: c.classTeacher }))
    : (classes.data?.data ?? []).map((c) => ({ id: c.id, name: c.name, capacity: c.capacity, teacher: '—' }));

  const sessionRows = sessions.data?.data ?? [];
  const attendancePct =
    sessionRows.length > 0
      ? `${Math.round((sessionRows.filter((s) => s.submittedAt).length / sessionRows.length) * 100)}%`
      : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Good day, ${user?.name?.split(' ')[0] ?? 'there'}`}
        description="Your Academic Workspace for this term. Everything below is scoped by the year, term, class and learning area you select — change the context and every widget follows."
        actions={
          <>
            <Can permission="attendance.create">
              <Link to="/academics/attendance" className="btn btn-primary">
                <CalendarCheck2 size={16} aria-hidden="true" /> Take attendance
              </Link>
            </Can>
            <Can permission="assessment_results.create">
              <Link to="/academics/assessments" className="btn btn-secondary">
                <ClipboardCheck size={16} aria-hidden="true" /> New assessment
              </Link>
            </Can>
          </>
        }
      />

      <ContextBar />

      <section aria-label="Key figures" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label={ctx.classId ? 'Learners in selected class' : 'Learners (register)'}
          value={learners.isLoading ? '…' : learners.data?.meta.total ?? '—'}
          icon={<Users size={20} aria-hidden="true" />}
        />
        <StatCard
          label="Attendance sessions taken today"
          value={sessions.isLoading ? '…' : `${sessionRows.filter((s) => s.submittedAt).length} of ${sessionRows.length}`}
          icon={<CalendarCheck2 size={20} aria-hidden="true" />}
          trend={attendancePct ? { value: attendancePct === '100%' ? 100 : 0, label: 'submitted' } : null}
        />
        <StatCard
          label="Assessments awaiting review"
          value={inReview.length}
          icon={<Inbox size={20} aria-hidden="true" />}
        />
        <StatCard
          label="Draft report forms"
          value={reportsDraft.data?.meta.total ?? '—'}
          icon={<FileText size={20} aria-hidden="true" />}
        />
      </section>

      {learners.isError && (
        <QueryError error={learners.error} onRetry={() => void learners.refetch()} />
      )}
      {sessions.isError && (
        <QueryError error={sessions.error} onRetry={() => void sessions.refetch()} />
      )}

      <div className="grid gap-6 xl:grid-cols-3">
        <Card padding="none" className="xl:col-span-2">
          <CardHeader
            action={
              <Link to="/academics/assessments" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
                Open planning <ArrowRight size={14} aria-hidden="true" />
              </Link>
            }
          >
            <h2 className="font-semibold text-slate-900">Assessment pipeline</h2>
            <p className="text-sm text-slate-500">
              Draft → Submitted → Approved / Returned → Locked. Sample targets are labelled.
            </p>
          </CardHeader>
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Assessment</th>
                  <th scope="col">Status</th>
                  <th scope="col">Source</th>
                  <th scope="col"><span className="sr-only">Open</span></th>
                </tr>
              </thead>
              <tbody>
                {ctx.targets.slice(0, 6).map((t) => (
                  <tr key={t.id}>
                    <td className="font-medium text-slate-900">{t.name}</td>
                    <td><TargetStatusChip status={t.status} /></td>
                    <td>
                      {isSampleId(t.id) ? (
                        <Badge variant="warning" size="sm">Sample</Badge>
                      ) : (
                        <Badge variant="success" size="sm">Live</Badge>
                      )}
                    </td>
                    <td className="text-right">
                      <Link
                        to={`/academics/assessments/${t.id}/entry`}
                        className="inline-flex min-h-11 items-center gap-1 rounded-lg px-2 text-sm font-medium text-primary hover:bg-primary/5"
                      >
                        Open <ArrowRight size={14} aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                ))}
                {ctx.targets.length === 0 && (
                  <tr>
                    <td colSpan={4}>
                      <EmptyState
                        icon={<ClipboardCheck size={40} aria-hidden="true" />}
                        title="No assessments yet"
                        description="Create your first assessment from Planning."
                      />
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <h2 className="flex items-center gap-2 font-semibold text-slate-900">
                <Gauge size={18} aria-hidden="true" /> Needs attention
              </h2>
            </CardHeader>
            <CardBody className="space-y-3">
              {returned.length === 0 && inReview.length === 0 && (
                <p className="text-sm text-slate-600">
                  Nothing flagged. Returned assessments will appear here with the reviewer&apos;s comment.
                </p>
              )}
              {returned.map((t) => (
                <div key={t.id} className="rounded-lg border border-red-200 bg-red-50 p-3">
                  <p className="text-sm font-medium text-red-900">{t.name}</p>
                  <p className="mt-0.5 text-xs text-red-700">Returned for correction — check the comment in the entry grid.</p>
                  <Link to={`/academics/assessments/${t.id}/entry`} className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-red-800 hover:underline">
                    Review feedback <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                </div>
              ))}
              {inReview.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                  <p className="text-sm font-medium text-amber-900">{inReview.length} assessment(s) submitted</p>
                  <p className="mt-0.5 text-xs text-amber-800">Waiting for HOD / coordinator review.</p>
                  <Can permission="assessment_results.review">
                    <Link to="/academics/review" className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-amber-900 hover:underline">
                      Open review queue <ArrowRight size={14} aria-hidden="true" />
                    </Link>
                  </Can>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="flex items-center gap-2 font-semibold text-slate-900">
                <GraduationCap size={18} aria-hidden="true" /> My classes
              </h2>
            </CardHeader>
            <CardBody className="space-y-2">
              {usingSampleClasses && (
                <SampleBanner>
                  Class list could not be loaded from the API, so sample classes are shown. Live
                  classes appear as soon as <em>classes.view</em> scope allows.
                </SampleBanner>
              )}
              {classRows.slice(0, 6).map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
                  <div>
                    <p className="text-sm font-medium text-slate-900">{c.name}</p>
                    <p className="text-xs text-slate-500">Class teacher: {c.teacher}</p>
                  </div>
                  <Badge variant="slate">{c.capacity} learners</Badge>
                </div>
              ))}
              {classRows.length === 0 && <p className="text-sm text-slate-600">No classes configured for this year yet.</p>}
            </CardBody>
          </Card>
        </div>
      </div>

      <Card padding="none">
        <CardHeader>
          <h2 className="font-semibold text-slate-900">Attendance today</h2>
          <p className="text-sm text-slate-500">Sessions submitted for {today}.</p>
        </CardHeader>
        {sessions.isError || sessionRows.length === 0 ? (
          <CardBody>
            <SampleBanner>
              No live sessions returned for today, so the sample summary below is shown for
              design preview only.
            </SampleBanner>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {SAMPLE_ATTENDANCE_TODAY.map((row) => (
                <div key={row.className} className="rounded-lg border border-slate-200 p-3">
                  <p className="text-sm font-medium text-slate-900">{row.className}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {row.present} present · {row.absent} absent · {row.late} late · {row.excused} excused
                  </p>
                  <p className="text-xs text-slate-500">of {row.total} learners</p>
                </div>
              ))}
            </div>
          </CardBody>
        ) : (
          <div className="table-container">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Class</th>
                  <th scope="col">Date</th>
                  <th scope="col">Status</th>
                </tr>
              </thead>
              <tbody>
                {sessionRows.map((s) => (
                  <tr key={s.id}>
                    <td className="font-medium text-slate-900">{ctx.classId === s.classId ? 'Selected class' : s.classId.slice(0, 8) + '…'}</td>
                    <td>{s.date}</td>
                    <td>
                      {s.submittedAt ? (
                        <Badge variant="success" dot>Submitted</Badge>
                      ) : (
                        <Badge variant="warning" dot>Not submitted</Badge>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <CardBody>
          <Alert variant="info">
            Attendance trend and class-level percentages will be computed from{' '}
            <code>GET /attendance/reports/summary</code> on the Attendance page — numbers here
            are session counts only, not fabricated percentages.
          </Alert>
        </CardBody>
      </Card>
    </div>
  );
}

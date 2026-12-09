import { ArrowLeft, Printer } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { Badge, Button, Card, CardBody, CardHeader, EmptyState, Tabs, Tab } from '../../../components/ui';
import { useAuth } from '../../../lib/auth';
import { AccessDenied, PageHeader, QueryError, ReportStatusChip, SampleBanner, formatDateKe } from '../components';
import { useReportForms, useStudent } from '../hooks';
import { SAMPLE_LEARNERS, isUuid, learnerName } from '../sample';
import { useAcademic } from '../store';
import { LearnerProgressPanel } from './Progress';

const STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  transferred: 'Transferred',
  suspended: 'Suspended',
  graduated: 'Graduated',
  withdrawn: 'Withdrawn',
};

export default function LearnerProfile() {
  const { id = '' } = useParams();
  const { can } = useAuth();
  const ctx = useAcademic();
  const sampleLearner = SAMPLE_LEARNERS.find((l) => l.id === id);
  const liveQ = useStudent(id);
  const learner = sampleLearner ?? liveQ.data;
  const isSample = !!sampleLearner;

  const reportsQ = useReportForms({
    page: 1,
    termId: ctx.termId && isUuid(ctx.termId) ? ctx.termId : undefined,
    classId: ctx.classId && isUuid(ctx.classId) ? ctx.classId : undefined,
  });
  const learnerReports = (reportsQ.data?.data ?? []).filter((r) => r.learnerId === id);

  if (!can('students.view') && !isSample) {
    return (
      <div className="space-y-6">
        <PageHeader title="Learner profile" description="" />
        <AccessDenied>
          Viewing learner profiles needs <code>students.view</code>. Your role does not include
          it, so personal details are hidden here as well as on the API.
        </AccessDenied>
      </div>
    );
  }

  if (!learner && liveQ.isLoading && !isSample) {
    return <p className="text-sm text-slate-500" role="status">Loading learner profile…</p>;
  }

  if (!learner) {
    return (
      <div className="space-y-6">
        <Link to="/academics/learners" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          <ArrowLeft size={16} aria-hidden="true" /> Back to Learners
        </Link>
        <QueryError error={liveQ.error ?? new Error('Learner not found.')} onRetry={() => void liveQ.refetch()} />
        <Card>
          <CardBody>
            <EmptyState title="Learner not found in this session" description="If you opened this from a sample list, use a sample learner ID; live learners load from the register." />
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Link to="/academics/learners" className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
        <ArrowLeft size={16} aria-hidden="true" /> Back to Learners
      </Link>

      <PageHeader
        title={learnerName(learner)}
        description={`Admission number ${learner.admissionNo} · ${STATUS_LABELS[learner.status] ?? learner.status} · ${learner.residence === 'boarder' ? 'Boarder' : 'Day scholar'}`}
        actions={
          <Button variant="secondary" icon={<Printer size={16} />} onClick={() => window.print()}>
            Print profile
          </Button>
        }
      />

      {isSample && (
        <SampleBanner>
          Sample learner — profile details, progress and report links are demonstration data
          only and are clearly labelled wherever they appear.
        </SampleBanner>
      )}
      {liveQ.isError && !isSample && <QueryError error={liveQ.error} onRetry={() => void liveQ.refetch()} />}

      <div className="flex flex-wrap gap-2">
        <Badge variant="slate">Adm. {learner.admissionNo}</Badge>
        <Badge variant={learner.status === 'active' ? 'success' : 'warning'} dot>{STATUS_LABELS[learner.status] ?? learner.status}</Badge>
        {isSample ? <Badge variant="warning" size="sm">Sample</Badge> : <Badge variant="success" size="sm">Live</Badge>}
      </div>

      <Tabs defaultValue="overview" onChange={() => undefined}>
        <Tab value="overview" label="Overview">
          <Card>
            <CardHeader>
              <h2 className="font-semibold text-slate-900">Learner details</h2>
            </CardHeader>
            <CardBody>
              <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
                <div><dt className="text-slate-500">Full name</dt><dd className="font-medium text-slate-900">{learnerName(learner)}</dd></div>
                <div><dt className="text-slate-500">Gender</dt><dd className="capitalize text-slate-900">{learner.gender ?? '—'}</dd></div>
                <div><dt className="text-slate-500">Date of birth</dt><dd className="text-slate-900">{learner.dateOfBirth ? formatDateKe(learner.dateOfBirth) : '—'}</dd></div>
                <div><dt className="text-slate-500">Admitted</dt><dd className="text-slate-900">{learner.admissionDate ? formatDateKe(learner.admissionDate) : '—'}</dd></div>
                <div><dt className="text-slate-500">Nationality</dt><dd className="text-slate-900">{learner.nationality ?? '—'}</dd></div>
                <div><dt className="text-slate-500">Residence</dt><dd className="capitalize text-slate-900">{learner.residence ?? '—'}</dd></div>
                <div className="sm:col-span-2 lg:col-span-3"><dt className="text-slate-500">Previous school</dt><dd className="text-slate-900">{learner.previousSchool ?? '—'}</dd></div>
              </dl>
              <p className="mt-4 text-xs text-slate-500">
                Guardians and contacts load with the guardians module (<code>guardians.view</code>);
                they are intentionally not shown on progress or report screens.
              </p>
            </CardBody>
          </Card>
        </Tab>

        <Tab value="progress" label="Progress">
          <LearnerProgressPanel learner={learner} />
        </Tab>

        <Tab value="reports" label="Report forms">
          <Card padding="none">
            <CardHeader>
              <h2 className="font-semibold text-slate-900">Report forms for this learner</h2>
              <p className="text-sm text-slate-500">Filtered from the live report-form list for the selected term/class.</p>
            </CardHeader>
            <CardBody>
              {reportsQ.isError && <QueryError error={reportsQ.error} onRetry={() => void reportsQ.refetch()} />}
              {isSample && (
                <p className="mb-3 text-sm text-slate-600" role="status">
                  Sample learner — no live report forms exist for this record. Open Report Forms
                  to preview the flow with live classes.
                </p>
              )}
              {!reportsQ.isLoading && learnerReports.length === 0 && !isSample && (
                <EmptyState title="No report forms in this term/class" description="Generate report forms from the Report Forms page for the learner’s class." />
              )}
              <div className="space-y-2">
                {learnerReports.map((r) => (
                  <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 px-3 py-2">
                    <span className="text-sm text-slate-800">
                      <ReportStatusChip status={r.status} />{' '}
                      <span className="ml-2">{r.classTeacherRemark ? 'Class teacher remark added' : 'Awaiting class teacher remark'}</span>
                    </span>
                    <Link to="/academics/report-forms" className="text-sm font-medium text-primary hover:underline">Open in Report Forms</Link>
                  </div>
                ))}
              </div>
            </CardBody>
          </Card>
        </Tab>
      </Tabs>
    </div>
  );
}

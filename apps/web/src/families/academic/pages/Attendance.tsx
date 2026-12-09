import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  CalendarCheck2,
  Check,
  Clock3,
  Download,
  FileX2,
  ListChecks,
  PencilLine,
  Save,
  UserCheck,
  UserX,
} from 'lucide-react';
import {
  createAttendanceSessionSchema,
  submitAttendanceSchema,
} from '@hsms/shared';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  FormField,
  FormLayout,
  Input,
  Pagination,
  Select,
  Tabs,
  Tab,
} from '../../../components/ui';
import { api, send } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';
import {
  AccessDenied,
  ContextBar,
  PageHeader,
  QueryError,
  SampleBanner,
  downloadCsv,
  isSampleId,
  todayIso,
} from '../components';
import { useAttendanceSessions, useClasses, useStudents } from '../hooks';
import { SAMPLE_CLASSES, SAMPLE_LEARNERS, isUuid, learnerName } from '../sample';
import { useAcademic } from '../store';
import type {
  AttendanceSessionRow,
  AttendanceStatus,
  AttendanceSummaryRow,
  StudentRow,
} from '../types';

const STATUS_OPTIONS: Array<{ value: AttendanceStatus; label: string; icon: typeof Check }> = [
  { value: 'present', label: 'Present', icon: UserCheck },
  { value: 'absent', label: 'Absent', icon: UserX },
  { value: 'late', label: 'Late', icon: Clock3 },
  { value: 'excused', label: 'Excused', icon: FileX2 },
];

export default function Attendance() {
  const { can } = useAuth();
  const ctx = useAcademic();
  const queryClient = useQueryClient();
  const [tab, setTab] = useState('take');

  const [classId, setClassId] = useState(ctx.classId);
  const [date, setDate] = useState(todayIso());
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [marks, setMarks] = useState<Record<string, AttendanceStatus>>({});
  const [notes, setNotes] = useState<Record<string, string>>({});
  const [saved, setSaved] = useState(false);
  const [formError, setFormError] = useState('');

  const classesQ = useClasses(ctx.yearId);
  const liveClasses = classesQ.data?.data ?? [];
  const effectiveClassId = classId || ctx.classId;
  const sampleClass = SAMPLE_CLASSES.find((c) => c.id === effectiveClassId);
  const isLiveClass = !!effectiveClassId && isUuid(effectiveClassId);

  const rosterQ = useStudents({
    page: 1,
    pageSize: 100,
    classId: isLiveClass ? effectiveClassId : undefined,
  });

  const roster: StudentRow[] = useMemo(() => {
    if (isLiveClass) return rosterQ.data?.data ?? [];
    if (sampleClass?.name.includes('West')) return SAMPLE_LEARNERS.slice(12, 24);
    return SAMPLE_LEARNERS.slice(0, 12);
  }, [isLiveClass, rosterQ.data, sampleClass]);

  const statusOf = (learnerId: string): AttendanceStatus => marks[learnerId] ?? 'present';
  const counts = useMemo(() => {
    const map: Record<AttendanceStatus, number> = { present: 0, absent: 0, late: 0, excused: 0 };
    for (const l of roster) map[statusOf(l.id)] += 1;
    return map;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [marks, roster]);

  const createSession = useMutation({
    mutationFn: (body: { class_id: string; date: string }) =>
      api<AttendanceSessionRow>('/attendance/sessions', send('POST', body)),
  });
  const submitRecords = useMutation({
    mutationFn: (vars: { sessionId: string; records: Array<{ student_id: string; status: AttendanceStatus; note: string | null }> }) =>
      api(`/attendance/sessions/${vars.sessionId}/records`, send('PUT', { records: vars.records })),
  });

  const resetMarks = (next?: Record<string, AttendanceStatus>) => {
    setMarks(next ?? {});
    setNotes({});
    setSaved(false);
    setFormError('');
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    const records = roster.map((l) => ({
      student_id: l.id,
      status: statusOf(l.id),
      note: notes[l.id]?.trim() ? notes[l.id]!.trim() : null,
    }));

    if (!isLiveClass) {
      ctx.notify(
        `Register saved locally for the sample class (${counts.present} present, ${counts.absent} absent). Live classes save through the attendance API.`,
      );
      setSaved(true);
      return;
    }

    const sessionParsed = createAttendanceSessionSchema.safeParse({
      class_id: effectiveClassId,
      date,
    });
    if (!sessionParsed.success) {
      setFormError(sessionParsed.error.issues[0]?.message ?? 'Check the class and date.');
      return;
    }
    const recordsParsed = submitAttendanceSchema.safeParse({ records });
    if (!recordsParsed.success) {
      setFormError(recordsParsed.error.issues[0]?.message ?? 'Check the register marks.');
      return;
    }

    try {
      let sid = sessionId;
      if (!sid) {
        const row = await createSession.mutateAsync({
          class_id: effectiveClassId,
          date,
        });
        sid = row.id;
        setSessionId(sid);
      }
      await submitRecords.mutateAsync({ sessionId: sid, records });
      setSaved(true);
      ctx.notify('Attendance submitted to the server.');
      void queryClient.invalidateQueries({ queryKey: ['attendance-sessions'] });
    } catch (err) {
      setFormError(
        err instanceof Error
          ? `${err.message} If a session already exists for this class and date, open it from the Sessions tab to continue.`
          : 'Could not save attendance.',
      );
    }
  };

  const markAll = (status: AttendanceStatus) => {
    setMarks(Object.fromEntries(roster.map((l) => [l.id, status])));
    setSaved(false);
  };

  if (!can('attendance.view')) {
    return (
      <div className="space-y-6">
        <PageHeader title="Attendance" description="Daily class registers." />
        <AccessDenied>
          Attendance needs the <code>attendance.view</code> permission. Teachers normally have it
          for their assigned classes; Class Teachers need the school to grant it (see the design
          doc’s permission notes).
        </AccessDenied>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Attendance"
        description="Take the register in under a minute. Everyone starts as Present — tap only the learners who were absent, late or excused, then save."
      />
      <ContextBar />

      <Tabs defaultValue="take" onChange={(v) => { setTab(v); setSaved(false); }}>
        <Tab value="take" label="Take attendance" icon={<CalendarCheck2 size={16} />}>
          <div className="space-y-4">
            {!isLiveClass && (
              <SampleBanner>
                The selected class is a sample class (or no live class is available to your
                role), so this register saves locally. Pick a live class above to save through{' '}
                <code>POST /attendance/sessions</code> + <code>PUT …/records</code>.
              </SampleBanner>
            )}
            {saved && (
              <Alert variant="success">
                Register saved{sesssionLabel(sessionId, isLiveClass)} — {counts.present} present,{' '}
                {counts.absent} absent, {counts.late} late, {counts.excused} excused.
              </Alert>
            )}
            {formError && (
              <Alert variant="error">
                <span role="alert">{formError}</span>
              </Alert>
            )}

            <form onSubmit={handleSave} className="space-y-4">
              <Card>
                <CardBody>
                  <FormLayout columns={3}>
                    <FormField label="Class" required>
                      <Select
                        value={effectiveClassId}
                        onChange={(e) => { setClassId(e.target.value); setSessionId(null); resetMarks(); }}
                        options={
                          liveClasses.length > 0
                            ? liveClasses.map((c) => ({ value: c.id, label: c.name }))
                            : SAMPLE_CLASSES.map((c) => ({ value: c.id, label: `${c.name} (sample)` }))
                        }
                        placeholder="Select class"
                      />
                    </FormField>
                    <FormField label="Date" required>
                      <Input
                        type="date"
                        value={date}
                        max={todayIso()}
                        onChange={(e) => { setDate(e.target.value); setSessionId(null); }}
                      />
                    </FormField>
                    <div className="flex items-end gap-2">
                      <Button type="button" variant="secondary" onClick={() => markAll('present')}>
                        All present
                      </Button>
                      <Button type="button" variant="ghost" onClick={() => resetMarks()}>
                        Reset
                      </Button>
                    </div>
                  </FormLayout>
                  <p className="mt-3 text-sm text-slate-600" role="status">
                    {roster.length} learners · {counts.present} present · {counts.absent} absent ·{' '}
                    {counts.late} late · {counts.excused} excused
                    {sessionId ? ' · continuing saved session' : ''}
                  </p>
                </CardBody>
              </Card>

              <Card padding="none">
                <div className="table-container">
                  <table className="table" aria-label="Class register">
                    <thead>
                      <tr>
                        <th scope="col">Learner</th>
                        <th scope="col">Adm. no.</th>
                        <th scope="col">Mark</th>
                        <th scope="col" className="hidden lg:table-cell">Note (optional)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roster.map((learner) => {
                        const current = statusOf(learner.id);
                        return (
                          <tr key={learner.id}>
                            <td className="font-medium text-slate-900">{learnerName(learner)}</td>
                            <td>{learner.admissionNo}</td>
                            <td>
                              <div className="flex flex-wrap gap-1" role="radiogroup" aria-label={`Attendance for ${learnerName(learner)}`}>
                                {STATUS_OPTIONS.map((opt) => {
                                  const Icon = opt.icon;
                                  const active = current === opt.value;
                                  return (
                                    <button
                                      key={opt.value}
                                      type="button"
                                      role="radio"
                                      aria-checked={active}
                                      onClick={() => { setMarks((m) => ({ ...m, [learner.id]: opt.value })); setSaved(false); }}
                                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-lg px-3 text-sm font-medium ring-1 transition-colors ${
                                        active
                                          ? opt.value === 'present'
                                            ? 'bg-teal-600 text-white ring-teal-600'
                                            : opt.value === 'absent'
                                              ? 'bg-red-600 text-white ring-red-600'
                                              : 'bg-primary text-white ring-primary'
                                          : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50'
                                      }`}
                                    >
                                      <Icon size={16} aria-hidden="true" /> {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </td>
                            <td className="hidden lg:table-cell">
                              <Input
                                aria-label={`Note for ${learnerName(learner)}`}
                                value={notes[learner.id] ?? ''}
                                onChange={(e) => setNotes((n) => ({ ...n, [learner.id]: e.target.value }))}
                                placeholder="Optional note"
                                className="max-w-56"
                              />
                            </td>
                          </tr>
                        );
                      })}
                      {roster.length === 0 && (
                        <tr>
                          <td colSpan={4}>
                            <EmptyState
                              title={isLiveClass ? 'No learners found for this class' : 'No sample learners'}
                              description="Enrol learners in this class first, then take the register here."
                            />
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-slate-500">
                  Notes are limited to the fields above on mobile; on larger screens use the note column.
                </p>
                <Can permission="attendance.create">
                  <Button type="submit" loading={createSession.isPending || submitRecords.isPending} icon={<Save size={16} />}>
                    Save register
                  </Button>
                </Can>
              </div>
            </form>
          </div>
        </Tab>

        <Tab value="sessions" label="Sessions" icon={<ListChecks size={16} />}>
          <SessionsTab
            onContinue={(s) => {
              setClassId(s.classId);
              setDate(s.date);
              setSessionId(s.id);
              setTab('take');
              setSaved(false);
              ctx.notify('Session loaded in “Take attendance”. Saving will replace its records (API behaviour).');
            }}
          />
        </Tab>

        <Tab value="summary" label="Summary" icon={<Download size={16} />}>
          <SummaryTab classId={effectiveClassId} />
        </Tab>
      </Tabs>
    </div>
  );
}

function sesssionLabel(sessionId: string | null, live: boolean): string {
  return live && sessionId ? ' to the server' : ' locally';
}

/* ------------------------------------------------------------------ sessions */

function SessionsTab({ onContinue }: { onContinue: (s: AttendanceSessionRow) => void }) {
  const ctx = useAcademic();
  const [page, setPage] = useState(1);
  const [dateFilter, setDateFilter] = useState('');
  const sessions = useAttendanceSessions({
    page,
    pageSize: 25,
    classId: ctx.classId || undefined,
    date: dateFilter || undefined,
  });
  const classesQ = useClasses(ctx.yearId);
  const nameOf = (id: string) =>
    classesQ.data?.data.find((c) => c.id === id)?.name ??
    SAMPLE_CLASSES.find((c) => c.id === id)?.name ??
    `${id.slice(0, 8)}…`;

  return (
    <Card padding="none">
      <CardHeader>
        <h2 className="font-semibold text-slate-900">Attendance sessions</h2>
      </CardHeader>
      <CardBody className="space-y-4">
        <div className="max-w-xs">
          <label htmlFor="session-date" className="label mb-1.5">Filter by date</label>
          <Input id="session-date" type="date" value={dateFilter} onChange={(e) => { setDateFilter(e.target.value); setPage(1); }} />
        </div>
        {sessions.isError && <QueryError error={sessions.error} onRetry={() => void sessions.refetch()} />}
      </CardBody>
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th scope="col">Class</th>
              <th scope="col">Date</th>
              <th scope="col">Status</th>
              <th scope="col" className="text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {(sessions.data?.data ?? []).map((s) => (
              <tr key={s.id}>
                <td className="font-medium text-slate-900">{nameOf(s.classId)}</td>
                <td>{s.date}</td>
                <td>
                  {s.submittedAt ? (
                    <Badge variant="success" dot>Submitted</Badge>
                  ) : (
                    <Badge variant="warning" dot>Started, not submitted</Badge>
                  )}
                </td>
                <td className="text-right">
                  <Button size="sm" variant="secondary" icon={<PencilLine size={14} />} onClick={() => onContinue(s)}>
                    Continue
                  </Button>
                </td>
              </tr>
            ))}
            {!sessions.isLoading && (sessions.data?.data.length ?? 0) === 0 && (
              <tr>
                <td colSpan={4}>
                  <EmptyState
                    icon={<CalendarCheck2 size={44} aria-hidden="true" />}
                    title="No sessions found"
                    description="Sessions appear here once a register is started for the selected class or date."
                  />
                </td>
              </tr>
            )}
            {sessions.isLoading && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-sm text-slate-500" role="status">Loading sessions…</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pagination page={page} pageSize={25} total={sessions.data?.meta.total ?? 0} onPageChange={setPage} disabled={sessions.isLoading} />
    </Card>
  );
}

/* ------------------------------------------------------------------- summary */

function SummaryTab({ classId }: { classId: string }) {
  const ctx = useAcademic();
  const today = todayIso();
  const [from, setFrom] = useState(() => {
    const d = new Date(Date.now() - 13 * 86_400_000);
    return d.toISOString().slice(0, 10);
  });
  const [to, setTo] = useState(today);
  const [enabled, setEnabled] = useState(false);

  const summaryQ = useQuery({
    queryKey: ['attendance-summary', classId, from, to],
    queryFn: () => {
      const params = new URLSearchParams({ from, to });
      if (classId && isUuid(classId)) params.set('class_id', classId);
      return api<AttendanceSummaryRow[]>(`/attendance/reports/summary?${params}`);
    },
    enabled,
  });

  const learnerNameOf = (id: string): string => {
    const sample = SAMPLE_LEARNERS.find((l) => l.id === id);
    return sample ? learnerName(sample) : id.slice(0, 8) + '…';
  };

  const rows = summaryQ.data ?? [];

  const run = (e: FormEvent) => {
    e.preventDefault();
    if (from > to) {
      ctx.notify('“From” date must be on or before “To”.', 'warning');
      return;
    }
    setEnabled(true);
    void summaryQ.refetch();
  };

  return (
    <Card padding="none">
      <CardHeader>
        <h2 className="font-semibold text-slate-900">Attendance summary</h2>
        <p className="text-sm text-slate-500">Per-learner counts from submitted registers in the period.</p>
      </CardHeader>
      <CardBody>
        <form onSubmit={run} className="flex flex-wrap items-end gap-3">
          <div>
            <label htmlFor="sum-from" className="label mb-1.5">From</label>
            <Input id="sum-from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label htmlFor="sum-to" className="label mb-1.5">To</label>
            <Input id="sum-to" type="date" value={to} max={today} onChange={(e) => setTo(e.target.value)} />
          </div>
          <Button type="submit" loading={summaryQ.isFetching}>Run summary</Button>
          <Button
            type="button"
            variant="secondary"
            icon={<Download size={16} />}
            disabled={rows.length === 0}
            onClick={() => {
              downloadCsv(
                `attendance-summary-${from}-to-${to}.csv`,
                ['Learner', 'Present', 'Absent', 'Late', 'Excused', 'Total', 'Attendance %'],
                rows.map((r) => [
                  learnerNameOf(r.studentId),
                  r.present, r.absent, r.late, r.excused, r.total,
                  r.total ? Math.round(((r.present + r.late) / r.total) * 100) : 0,
                ]),
              );
              ctx.notify('Summary exported to CSV.');
            }}
          >
            Export CSV
          </Button>
        </form>

        {summaryQ.isError && <div className="mt-4"><QueryError error={summaryQ.error} onRetry={() => void summaryQ.refetch()} /></div>}

        {enabled && !summaryQ.isFetching && rows.length === 0 && !summaryQ.isError && (
          <div className="mt-4">
            <EmptyState
              title="No attendance in this period"
              description="Try a wider date range, or check that registers were submitted."
            />
          </div>
        )}

        {rows.length > 0 && (
          <div className="table-container mt-4">
            <table className="table">
              <thead>
                <tr>
                  <th scope="col">Learner</th>
                  <th scope="col">Present</th>
                  <th scope="col">Absent</th>
                  <th scope="col">Late</th>
                  <th scope="col">Excused</th>
                  <th scope="col">Attendance</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const pct = r.total ? Math.round(((r.present + r.late) / r.total) * 100) : 0;
                  return (
                    <tr key={r.studentId}>
                      <td className="font-medium text-slate-900">{learnerNameOf(r.studentId)}</td>
                      <td>{r.present}</td>
                      <td>{r.absent}</td>
                      <td>{r.late}</td>
                      <td>{r.excused}</td>
                      <td>
                        <span className="flex items-center gap-2">
                          <span className="h-2 w-24 overflow-hidden rounded-full bg-slate-200" aria-hidden="true">
                            <span className="block h-full bg-teal-600" style={{ width: `${pct}%` }} />
                          </span>
                          <span className="text-xs font-medium text-slate-700">{pct}%</span>
                          <span className="sr-only">{pct} percent attendance</span>
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

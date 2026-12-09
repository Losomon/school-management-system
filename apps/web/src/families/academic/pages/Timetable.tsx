import { useMemo, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CalendarRange, DoorOpen, ListOrdered, Plus } from 'lucide-react';
import {
  createTimetableEntrySchema,
  createTimetablePeriodSchema,
  createTimetableRoomSchema,
} from '@hsms/shared';
import { Can } from '../../../components/Can';
import {
  Badge,
  Button,
  Card,
  CardBody,
  CardHeader,
  Checkbox,
  EmptyState,
  FormField,
  FormLayout,
  Input,
  Modal,
  Select,
} from '../../../components/ui';
import { api, send } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';
import {
  AccessDenied,
  ContextBar,
  PageHeader,
  QueryError,
  SampleBanner,
} from '../components';
import {
  useClasses,
  useStaff,
  useSubjects,
  useTerms,
  useTimetableEntries,
  useTimetablePeriods,
  useTimetableRooms,
} from '../hooks';
import { SAMPLE_CLASSES, SAMPLE_SUBJECTS, isUuid } from '../sample';
import { useAcademic } from '../store';

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const;

export default function Timetable() {
  const { can } = useAuth();
  const ctx = useAcademic();
  const queryClient = useQueryClient();

  const [entryOpen, setEntryOpen] = useState(false);
  const [periodOpen, setPeriodOpen] = useState(false);
  const [roomOpen, setRoomOpen] = useState(false);

  const periodsQ = useTimetablePeriods();
  const roomsQ = useTimetableRooms();
  const entriesQ = useTimetableEntries(
    ctx.termId && isUuid(ctx.termId) ? ctx.termId : '',
    ctx.classId && isUuid(ctx.classId) ? ctx.classId : '',
  );
  const subjectsQ = useSubjects();
  const staffQ = useStaff();
  const classesQ = useClasses(ctx.yearId);

  const periods = useMemo(
    () => [...(periodsQ.data ?? [])].sort((a, b) => a.sequence - b.sequence),
    [periodsQ.data],
  );
  const entries = entriesQ.data ?? [];
  const usingSample =
    periodsQ.isError || entriesQ.isError || (!periodsQ.isLoading && periods.length === 0);

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: ['timetable-entries'] });
    void queryClient.invalidateQueries({ queryKey: ['timetable-periods'] });
    void queryClient.invalidateQueries({ queryKey: ['timetable-rooms'] });
  };

  const subjectName = (id: string | null) =>
    subjectsQ.data?.data.find((s) => s.id === id)?.name ??
    SAMPLE_SUBJECTS.find((s) => s.id === id)?.name ??
    'Subject';
  const teacherName = (id: string | null) => {
    const t = staffQ.data?.data.find((s) => s.id === id);
    return t ? `${t.firstName} ${t.lastName}` : null;
  };
  const roomName = (id: string | null) =>
    roomsQ.data?.find((r) => r.id === id)?.name ?? null;
  const className =
    classesQ.data?.data.find((c) => c.id === ctx.classId)?.name ??
    SAMPLE_CLASSES.find((c) => c.id === ctx.classId)?.name ??
    'Selected class';

  if (!can('timetable.view')) {
    return (
      <div className="space-y-6">
        <PageHeader title="Timetable" description="Weekly lesson grid for the selected class." />
        <AccessDenied>
          The timetable needs <code>timetable.view</code>. Most teaching roles do not receive it
          by default today — the Academic Admin can grant it for assigned classes. Until then
          this page explains the restriction instead of showing an empty grid.
        </AccessDenied>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timetable"
        description={`Weekly grid for ${className}. Tap an empty slot (with timetable.create) to schedule a lesson.`}
        actions={
          <>
            <Can permission="timetable.create">
              <Button variant="secondary" icon={<ListOrdered size={16} />} onClick={() => setPeriodOpen(true)}>Periods</Button>
              <Button variant="secondary" icon={<DoorOpen size={16} />} onClick={() => setRoomOpen(true)}>Rooms</Button>
              <Button icon={<Plus size={16} />} onClick={() => setEntryOpen(true)}>Add lesson</Button>
            </Can>
          </>
        }
      />
      <ContextBar />

      {entriesQ.isError && <QueryError error={entriesQ.error} onRetry={() => void entriesQ.refetch()} />}
      {periodsQ.isError && <QueryError error={periodsQ.error} onRetry={() => void periodsQ.refetch()} />}
      {usingSample && (
        <SampleBanner>
          No live periods/entries were returned, so the grid below shows the school day
          structure for design preview. Scheduling writes to the real timetable API once
          periods exist.
        </SampleBanner>
      )}

      <Card padding="none">
        <div className="table-container">
          <table className="table min-w-[900px]" aria-label={`Timetable for ${className}`}>
            <thead>
              <tr>
                <th scope="col">Period</th>
                {DAYS.slice(0, 6).map((d) => (
                  <th key={d} scope="col">{d}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(usingSample ? SAMPLE_PERIODS : periods).map((period) => (
                <tr key={period.id}>
                  <th scope="row" className="whitespace-nowrap px-4 py-3 text-left">
                    <span className="block text-sm font-semibold text-slate-900">{period.name}</span>
                    <span className="block text-xs font-normal text-slate-500">
                      {period.startTime} – {period.endTime}
                    </span>
                    {period.isBreak && <Badge variant="warning" size="sm">Break</Badge>}
                  </th>
                  {DAYS.slice(0, 6).map((_, dayIndex) => {
                    const entry = entries.find(
                      (e) => e.dayOfWeek === dayIndex + 1 && e.periodId === period.id,
                    );
                    return (
                      <td key={dayIndex} className="align-top">
                        {entry ? (
                          <div className="rounded-lg bg-primary/5 px-2 py-1.5 ring-1 ring-primary/15">
                            <p className="text-xs font-semibold text-slate-900">{subjectName(entry.subjectId)}</p>
                            {teacherName(entry.teacherId) && (
                              <p className="text-xs text-slate-500">{teacherName(entry.teacherId)}</p>
                            )}
                            {roomName(entry.roomId) && (
                              <p className="text-xs text-slate-500">{roomName(entry.roomId)}</p>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-300" aria-hidden="true">—</span>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
              {periods.length === 0 && !usingSample && (
                <tr>
                  <td colSpan={7}>
                    <EmptyState
                      icon={<CalendarRange size={40} aria-hidden="true" />}
                      title="No periods defined"
                      description="Add the school day periods first, then schedule lessons into them."
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <CardBody>
          <p className="text-xs text-slate-500">
            Entries are scoped by the term and class in the context bar. Sunday is omitted from
            the weekday grid; Saturday lessons (if any) appear in the Saturday column.
          </p>
        </CardBody>
      </Card>

      {entryOpen && (
        <EntryDialog
          periods={periods}
          rooms={roomsQ.data ?? []}
          onClose={() => setEntryOpen(false)}
          onSaved={() => { setEntryOpen(false); invalidate(); ctx.notify('Lesson scheduled.'); }}
        />
      )}
      {periodOpen && (
        <PeriodDialog onClose={() => setPeriodOpen(false)} onSaved={() => { setPeriodOpen(false); invalidate(); ctx.notify('Period saved.'); }} />
      )}
      {roomOpen && (
        <RoomDialog onClose={() => setRoomOpen(false)} onSaved={() => { setRoomOpen(false); invalidate(); ctx.notify('Room saved.'); }} />
      )}
    </div>
  );
}

const SAMPLE_PERIODS = [
  { id: 'sample-p1', name: 'Lesson 1', startTime: '08:00', endTime: '08:40', isBreak: false, sequence: 1 },
  { id: 'sample-p2', name: 'Lesson 2', startTime: '08:40', endTime: '09:20', isBreak: false, sequence: 2 },
  { id: 'sample-break', name: 'Tea break', startTime: '10:40', endTime: '11:00', isBreak: true, sequence: 3 },
  { id: 'sample-p5', name: 'Lesson 5', startTime: '11:00', endTime: '11:40', isBreak: false, sequence: 4 },
  { id: 'sample-p8', name: 'Lesson 8', startTime: '13:40', endTime: '14:20', isBreak: false, sequence: 5 },
];

function EntryDialog({
  periods,
  rooms,
  onClose,
  onSaved,
}: {
  periods: Array<{ id: string; name: string }>;
  rooms: Array<{ id: string; name: string }>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const ctx = useAcademic();
  const termsQ = useTerms(ctx.yearId);
  const classesQ = useClasses(ctx.yearId);
  const subjectsQ = useSubjects();
  const staffQ = useStaff();

  const [termId, setTermId] = useState(ctx.termId && isUuid(ctx.termId) ? ctx.termId : '');
  const [classId, setClassId] = useState(ctx.classId && isUuid(ctx.classId) ? ctx.classId : '');
  const [subjectId, setSubjectId] = useState('');
  const [teacherId, setTeacherId] = useState('');
  const [roomId, setRoomId] = useState('');
  const [day, setDay] = useState('1');
  const [periodId, setPeriodId] = useState('');
  const [error, setError] = useState('');

  const mutation = useMutation({
    mutationFn: () =>
      api('/entries', send('POST', createTimetableEntrySchema.parse({
        term_id: termId,
        class_id: classId,
        subject_id: subjectId || undefined,
        teacher_id: teacherId || undefined,
        room_id: roomId || undefined,
        day_of_week: Number(day),
        period_id: periodId,
      }))),
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not schedule the lesson. That slot may already be taken.'),
  });

  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };

  return (
    <Modal isOpen onClose={onClose} title="Schedule lesson" size="md">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={2}>
          <FormField label="Term" required>
            <Select value={termId} onChange={(e) => setTermId(e.target.value)} options={(termsQ.data?.data ?? []).map((t) => ({ value: t.id, label: t.name }))} placeholder="Select term" />
          </FormField>
          <FormField label="Class" required>
            <Select value={classId} onChange={(e) => setClassId(e.target.value)} options={(classesQ.data?.data ?? []).map((c) => ({ value: c.id, label: c.name }))} placeholder="Select class" />
          </FormField>
          <FormField label="Day" required>
            <Select value={day} onChange={(e) => setDay(e.target.value)} options={DAYS.map((d, i) => ({ value: String(i + 1), label: d }))} />
          </FormField>
          <FormField label="Period" required>
            <Select value={periodId} onChange={(e) => setPeriodId(e.target.value)} options={periods.map((p) => ({ value: p.id, label: p.name }))} placeholder="Select period" />
          </FormField>
          <FormField label="Subject">
            <Select value={subjectId} onChange={(e) => setSubjectId(e.target.value)} options={(subjectsQ.data?.data ?? []).map((s) => ({ value: s.id, label: s.name }))} placeholder="No subject" />
          </FormField>
          <FormField label="Teacher">
            <Select value={teacherId} onChange={(e) => setTeacherId(e.target.value)} options={(staffQ.data?.data ?? []).map((s) => ({ value: s.id, label: `${s.firstName} ${s.lastName}` }))} placeholder="Not assigned" />
          </FormField>
          <FormField label="Room" className="sm:col-span-2">
            <Select value={roomId} onChange={(e) => setRoomId(e.target.value)} options={rooms.map((r) => ({ value: r.id, label: r.name }))} placeholder="No room" />
          </FormField>
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>Schedule lesson</Button>
        </div>
      </form>
    </Modal>
  );
}

function PeriodDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState('');
  const [start, setStart] = useState('08:00');
  const [end, setEnd] = useState('08:40');
  const [sequence, setSequence] = useState('1');
  const [isBreak, setIsBreak] = useState(false);
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () =>
      api('/periods', send('POST', createTimetablePeriodSchema.parse({
        name: name.trim(),
        start_time: start,
        end_time: end,
        is_break: isBreak,
        sequence: Number(sequence) || 0,
      }))),
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save the period.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title="Add period" size="sm">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={1}>
          <FormField label="Period name" required><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Lesson 1" /></FormField>
          <div className="grid grid-cols-2 gap-4">
            <FormField label="Start (24h)" required><Input type="time" value={start} onChange={(e) => setStart(e.target.value)} /></FormField>
            <FormField label="End (24h)" required><Input type="time" value={end} onChange={(e) => setEnd(e.target.value)} /></FormField>
          </div>
          <FormField label="Sequence"><Input type="number" min={0} value={sequence} onChange={(e) => setSequence(e.target.value)} /></FormField>
          <Checkbox label="Break period" hint="Breaks are shown but cannot hold lessons." checked={isBreak} onChange={(e) => setIsBreak(e.target.checked)} />
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>Add period</Button>
        </div>
      </form>
    </Modal>
  );
}

function RoomDialog({ onClose, onSaved }: { onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState('');
  const [type, setType] = useState('');
  const [capacity, setCapacity] = useState('40');
  const [error, setError] = useState('');
  const mutation = useMutation({
    mutationFn: () =>
      api('/rooms', send('POST', createTimetableRoomSchema.parse({
        name: name.trim(),
        type: type.trim() || undefined,
        capacity: Number(capacity) || 0,
      }))),
    onSuccess: onSaved,
    onError: (err) => setError(err instanceof Error ? err.message : 'Could not save the room.'),
  });
  const submit = (e: FormEvent) => { e.preventDefault(); setError(''); mutation.mutate(); };
  return (
    <Modal isOpen onClose={onClose} title="Add room" size="sm">
      <form onSubmit={submit} className="space-y-5" noValidate>
        <FormLayout columns={1}>
          <FormField label="Room name" required><Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="Science Lab 1" /></FormField>
          <FormField label="Type"><Input value={type} onChange={(e) => setType(e.target.value)} placeholder="Laboratory / Classroom" /></FormField>
          <FormField label="Capacity"><Input type="number" min={0} value={capacity} onChange={(e) => setCapacity(e.target.value)} /></FormField>
        </FormLayout>
        {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800">{error}</p>}
        <div className="action-bar">
          <Button type="button" variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" loading={mutation.isPending}>Add room</Button>
        </div>
      </form>
    </Modal>
  );
}

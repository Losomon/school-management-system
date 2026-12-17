import { useMemo, useState } from 'react';
import { useToast } from '../../../design-system/components/Toast';
import { Alert, Button, Field, inputCls } from '../../../design-system/primitives/ui';
import { CLASSES, CLASS_LEARNERS } from '../../../mock/data';

type Mark = 'present' | 'absent' | 'late' | 'excused';
const MARKS: { value: Mark; label: string; short: string }[] = [
  { value: 'present', label: 'Present', short: 'P' },
  { value: 'absent', label: 'Absent', short: 'A' },
  { value: 'late', label: 'Late', short: 'L' },
  { value: 'excused', label: 'Excused', short: 'E' },
];

/** Mobile-first register: default Present, tap exceptions, live summary, one submit. */
export default function AttendancePage() {
  const toast = useToast();
  const [classId, setClassId] = useState('8E');
  const learners = useMemo(() => CLASS_LEARNERS(classId), [classId]);
  const [marks, setMarks] = useState<Record<string, Mark>>({});
  const [submitted, setSubmitted] = useState(false);

  const get = (id: string): Mark => marks[id] ?? 'present';
  const counts = learners.reduce((a, l) => ({ ...a, [get(l.id)]: a[get(l.id)] + 1 }), {
    present: 0,
    absent: 0,
    late: 0,
    excused: 0,
  } as Record<Mark, number>);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Take attendance</h1>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Class">
          <select
            className={`${inputCls} w-48`}
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setMarks({});
              setSubmitted(false);
            }}
          >
            {CLASSES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <p className="pb-2 text-sm text-ink-600">
          {new Date().toLocaleDateString('en-KE', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}{' '}
          · Period 1
        </p>
        <Button variant="secondary" disabled={submitted} onClick={() => setMarks({})}>
          Mark all present
        </Button>
      </div>

      {submitted && (
        <Alert kind="success">
          Attendance saved. Parents of absent learners will be notified. You can still edit today.
        </Alert>
      )}

      <ul
        className="divide-y divide-line rounded-card border border-line bg-surface"
        aria-label={`Register for ${classId}`}
      >
        {learners.map((l) => (
          <li key={l.id} className="flex flex-wrap items-center justify-between gap-2 p-3">
            <span className="text-sm font-medium">{l.name}</span>
            <fieldset className="flex gap-1">
              <legend className="sr-only">Attendance for {l.name}</legend>
              {MARKS.map((m) => (
                <label key={m.value}>
                  <input
                    type="radio"
                    name={`att-${l.id}`}
                    className="peer sr-only"
                    checked={get(l.id) === m.value}
                    onChange={() => {
                      setMarks({ ...marks, [l.id]: m.value });
                      setSubmitted(false);
                    }}
                  />
                  <span
                    title={m.label}
                    className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-md border text-sm font-semibold peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600 ${
                      get(l.id) === m.value
                        ? m.value === 'present'
                          ? 'border-green-700 bg-green-700 text-white'
                          : m.value === 'absent'
                            ? 'border-red-700 bg-red-700 text-white'
                            : 'border-amber-700 bg-amber-700 text-white'
                        : 'border-slate-300 bg-white text-ink-700'
                    }`}
                  >
                    <span aria-hidden="true">{m.short}</span>
                    <span className="sr-only">{m.label}</span>
                  </span>
                </label>
              ))}
            </fieldset>
          </li>
        ))}
      </ul>

      <div className="sticky bottom-2 flex flex-wrap items-center justify-between gap-3 rounded-card border border-line bg-surface p-3 shadow-card">
        <p aria-live="polite" className="text-sm">
          <b className="tabular-nums">{counts.present}</b> present ·{' '}
          <b className="tabular-nums">{counts.absent}</b> absent ·{' '}
          <b className="tabular-nums">{counts.late}</b> late ·{' '}
          <b className="tabular-nums">{counts.excused}</b> excused
        </p>
        <Button
          onClick={() => {
            setSubmitted(true);
            toast.success(
              `Attendance saved for ${CLASSES.find((c) => c.value === classId)?.label}`,
            );
          }}
        >
          {submitted ? 'Update attendance' : 'Submit attendance'}
        </Button>
      </div>
    </div>
  );
}

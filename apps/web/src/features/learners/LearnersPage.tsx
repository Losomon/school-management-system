import { useMemo, useState } from 'react';
import { DataTable, type Column } from '../../design-system/components/DataTable';
import { Drawer } from '../../design-system/components/Drawer';
import { MoneyText } from '../../design-system/components/MoneyText';
import { Alert, Badge, Field, inputCls } from '../../design-system/primitives/ui';
import { useAuth } from '../../lib/auth';
import { BALANCES, CLASSES, LEARNERS, type Learner } from '../../mock/data';

/** Learner directory. Finance details only appear for roles with fee permissions. */
export default function LearnersPage() {
  const { can } = useAuth();
  const [q, setQ] = useState('');
  const [cls, setCls] = useState('');
  const [open, setOpen] = useState<Learner | null>(null);
  const rows = useMemo(
    () =>
      LEARNERS.filter(
        (l) =>
          (!cls || l.classId === cls) &&
          (!q || `${l.name} ${l.adm}`.toLowerCase().includes(q.toLowerCase())),
      ),
    [q, cls],
  );
  const cols: Column<Learner>[] = [
    {
      key: 'name',
      header: 'Name',
      cell: (l) => (
        <button className="font-medium text-brand-700 hover:underline" onClick={() => setOpen(l)}>
          {l.name}
        </button>
      ),
      sort: (a, b) => a.name.localeCompare(b.name),
    },
    {
      key: 'adm',
      header: 'Adm no',
      cell: (l) => l.adm,
      sort: (a, b) => a.adm.localeCompare(b.adm),
    },
    {
      key: 'class',
      header: 'Class',
      cell: (l) => CLASSES.find((c) => c.value === l.classId)?.label,
    },
    {
      key: 'res',
      header: 'Residence',
      cell: (l) => (
        <Badge tone={l.boarder ? 'blue' : 'slate'}>{l.boarder ? 'Boarder' : 'Day'}</Badge>
      ),
    },
  ];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Learners</h1>
      <Alert kind="info">Sample learners (fictional names).</Alert>
      <div className="flex flex-wrap gap-3">
        <Field label="Search name or admission number">
          <input className={`${inputCls} w-64`} value={q} onChange={(e) => setQ(e.target.value)} />
        </Field>
        <Field label="Class">
          <select
            className={`${inputCls} w-48`}
            value={cls}
            onChange={(e) => setCls(e.target.value)}
          >
            <option value="">All classes</option>
            {CLASSES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <p aria-live="polite" className="text-sm text-ink-600">
        {rows.length} learners
      </p>
      <DataTable
        caption="Learners"
        columns={cols}
        rows={rows}
        rowKey={(l) => l.id}
        empty={{ title: 'No learners match', description: 'Try a different name or class.' }}
      />
      {open && (
        <Drawer title={open.name} onClose={() => setOpen(null)}>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-ink-600">Admission number</dt>
              <dd className="font-medium">{open.adm}</dd>
            </div>
            <div>
              <dt className="text-ink-600">Class</dt>
              <dd className="font-medium">
                {CLASSES.find((c) => c.value === open.classId)?.label}
              </dd>
            </div>
            <div>
              <dt className="text-ink-600">Guardian</dt>
              <dd className="font-medium">{open.guardian}</dd>
            </div>
            <div>
              <dt className="text-ink-600">Phone</dt>
              <dd className="font-medium">{open.phone}</dd>
            </div>
            {can('fees.view') && (
              <div>
                <dt className="text-ink-600">Fee balance</dt>
                <dd className="font-medium">
                  <MoneyText cents={BALANCES[open.adm] ?? 0} />
                </dd>
              </div>
            )}
          </dl>
        </Drawer>
      )}
    </div>
  );
}

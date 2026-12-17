import { useState, type FormEvent } from 'react';
import { DataTable, type Column } from '../../../design-system/components/DataTable';
import { StatusBadge } from '../../../design-system/components/StatusBadge';
import { useToast } from '../../../design-system/components/Toast';
import { Alert, Button, Field, Modal, inputCls } from '../../../design-system/primitives/ui';
import { useAuth } from '../../../lib/auth';
import { DISCIPLINE, LEARNERS } from '../../../mock/data';

type Case = (typeof DISCIPLINE)[number];

export default function DisciplinePage() {
  const { can } = useAuth();
  const toast = useToast();
  const [cases, setCases] = useState<Case[]>(DISCIPLINE);
  const [adding, setAdding] = useState(false);
  const [form, setForm] = useState({ learner: LEARNERS[0]!.name, incident: '', action: '' });

  function save(e: FormEvent) {
    e.preventDefault();
    setCases([{ id: `d${cases.length + 1}`, ...form, status: 'pending' }, ...cases]);
    setAdding(false);
    setForm({ ...form, incident: '', action: '' });
    toast.success('Incident recorded. The parent will be notified once you confirm the action.');
  }
  const cols: Column<Case>[] = [
    { key: 'l', header: 'Learner', cell: (c) => c.learner },
    { key: 'i', header: 'Incident', cell: (c) => c.incident },
    { key: 'a', header: 'Action', cell: (c) => c.action || '—' },
    { key: 's', header: 'Status', cell: (c) => <StatusBadge status={c.status} /> },
  ];
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Discipline</h1>
        {can('discipline.create') && (
          <Button onClick={() => setAdding(true)}>Record incident</Button>
        )}
      </div>
      <Alert kind="info">
        Discipline records are restricted. Parents only see items you mark “notify parent”.
      </Alert>
      <DataTable
        caption="Discipline cases"
        columns={cols}
        rows={cases}
        rowKey={(c) => c.id}
        empty={{ title: 'No cases recorded' }}
      />
      {adding && (
        <Modal title="Record incident" onClose={() => setAdding(false)}>
          <form onSubmit={save} className="space-y-3">
            <Field label="Learner">
              <select
                className={inputCls}
                value={form.learner}
                onChange={(e) => setForm({ ...form, learner: e.target.value })}
              >
                {LEARNERS.map((l) => (
                  <option key={l.id}>{l.name}</option>
                ))}
              </select>
            </Field>
            <Field label="What happened">
              <textarea
                required
                className={inputCls}
                rows={3}
                value={form.incident}
                onChange={(e) => setForm({ ...form, incident: e.target.value })}
              />
            </Field>
            <Field label="Action taken">
              <input
                className={inputCls}
                value={form.action}
                onChange={(e) => setForm({ ...form, action: e.target.value })}
              />
            </Field>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setAdding(false)}>
                Cancel
              </Button>
              <Button>Save</Button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}

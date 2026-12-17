import { useMemo, useState } from 'react';
import { ProgressBar } from '../../../design-system/components/charts';
import { DataTable, type Column } from '../../../design-system/components/DataTable';
import { StatusBadge } from '../../../design-system/components/StatusBadge';
import { useToast } from '../../../design-system/components/Toast';
import { Alert, Button, Field, inputCls } from '../../../design-system/primitives/ui';
import { ReportFormPreview } from '../../../features/report-forms/ReportFormPreview';
import { useAuth } from '../../../lib/auth';
import { CLASSES, CLASS_LEARNERS, type Learner } from '../../../mock/data';

type Form = 'draft' | 'approved' | 'published';

export default function ReportFormsPage() {
  const { can } = useAuth();
  const toast = useToast();
  const [classId, setClassId] = useState('8E');
  const learners = useMemo(() => CLASS_LEARNERS(classId), [classId]);
  const [state, setState] = useState<Record<string, Form>>({});
  const [selected, setSelected] = useState<string | null>(null);

  const statusOf = (l: Learner): Form => state[l.id] ?? 'draft';
  const published = learners.filter((l) => statusOf(l) === 'published').length;
  const approved = learners.filter((l) => statusOf(l) !== 'draft').length;
  const setAll = (to: Form) => {
    setState(Object.fromEntries(learners.map((l) => [l.id, to])));
    toast.success(
      to === 'approved'
        ? 'All report forms approved'
        : 'Report forms published. Parents have been notified.',
    );
  };

  const cols: Column<Learner>[] = [
    {
      key: 'name',
      header: 'Learner',
      cell: (l) => (
        <button
          className="font-medium text-brand-700 hover:underline"
          onClick={() => setSelected(l.id)}
        >
          {l.name}
        </button>
      ),
      sort: (a, b) => a.name.localeCompare(b.name),
    },
    { key: 'adm', header: 'Adm no', cell: (l) => l.adm },
    { key: 'status', header: 'Status', cell: (l) => <StatusBadge status={statusOf(l)} /> },
  ];
  const sel = learners.find((l) => l.id === selected);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Report forms</h1>
      <Alert kind="info">
        Sample data. Real forms use the school’s approved template for each level.
      </Alert>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Class">
          <select
            className={`${inputCls} w-48`}
            value={classId}
            onChange={(e) => {
              setClassId(e.target.value);
              setState({});
              setSelected(null);
            }}
          >
            {CLASSES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <div className="min-w-48 flex-1">
          <ProgressBar
            value={(approved / learners.length) * 100}
            label={`Approved ${approved} of ${learners.length}`}
          />
        </div>
        <Button
          disabled={!can('report_forms.approve') || approved === learners.length}
          onClick={() => setAll('approved')}
        >
          Approve all
        </Button>
        <Button
          variant="secondary"
          disabled={
            !can('report_forms.publish') ||
            approved < learners.length ||
            published === learners.length
          }
          onClick={() => setAll('published')}
        >
          Publish to parents
        </Button>
      </div>
      {!can('report_forms.approve') && (
        <p className="text-xs text-ink-600">
          Only the Principal or Deputy can approve. You can preview each learner’s form.
        </p>
      )}
      {can('report_forms.approve') && !can('report_forms.publish') && (
        <p className="text-xs text-ink-600">
          Publishing is done by the Academic Administrator after approval.
        </p>
      )}

      <div className="grid gap-4 xl:grid-cols-[360px_1fr]">
        <DataTable
          caption="Report forms for the class"
          columns={cols}
          rows={learners}
          rowKey={(l) => l.id}
        />
        <div className="space-y-2">
          {sel ? (
            <>
              <div className="flex justify-end">
                <Button variant="secondary" onClick={() => window.print()}>
                  Print / save as PDF
                </Button>
              </div>
              <ReportFormPreview learner={sel} index={learners.indexOf(sel)} />
            </>
          ) : (
            <p className="rounded-card border border-dashed border-line p-8 text-center text-sm text-ink-600">
              Select a learner to preview their report form.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

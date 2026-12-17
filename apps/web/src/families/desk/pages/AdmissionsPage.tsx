import { useState } from 'react';
import { Drawer } from '../../../design-system/components/Drawer';
import { useToast } from '../../../design-system/components/Toast';
import { Alert, Badge, Button } from '../../../design-system/primitives/ui';
import { useAuth } from '../../../lib/auth';
import { APPLICATIONS, STAGES } from '../../../mock/data';

type App = (typeof APPLICATIONS)[number];

/** Pipeline view: one column per stage, a detail drawer, and an explicit "Convert to learner" step. */
export default function AdmissionsPage() {
  const { can } = useAuth();
  const toast = useToast();
  const [apps, setApps] = useState<App[]>(APPLICATIONS);
  const [open, setOpen] = useState<string | null>(null);
  const current = apps.find((a) => a.id === open);

  const move = (a: App, stage: string) => {
    setApps((l) => l.map((x) => (x.id === a.id ? { ...x, stage } : x)));
    toast.success(`${a.name} moved to ${stage}`);
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Admissions</h1>
      <Alert kind="info">Sample applications (fictional).</Alert>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
        {STAGES.map((stage) => {
          const list = apps.filter((a) => a.stage === stage);
          return (
            <section
              key={stage}
              aria-labelledby={`st-${stage}`}
              className="rounded-card border border-line bg-slate-50 p-2"
            >
              <h2
                id={`st-${stage}`}
                className="mb-2 flex items-center justify-between px-1 text-sm font-semibold"
              >
                {stage} <Badge>{list.length}</Badge>
              </h2>
              <ul className="space-y-2">
                {list.map((a) => (
                  <li key={a.id}>
                    <button
                      onClick={() => setOpen(a.id)}
                      className="w-full rounded-md border border-line bg-white p-2 text-left text-sm shadow-card hover:border-brand-600 focus-visible:outline-2 focus-visible:outline-brand-600"
                    >
                      <div className="font-medium">{a.name}</div>
                      <div className="text-xs text-ink-600">
                        {a.grade} · {a.ref}
                      </div>
                    </button>
                  </li>
                ))}
                {list.length === 0 && <li className="p-2 text-xs text-ink-500">None</li>}
              </ul>
            </section>
          );
        })}
      </div>
      {current && (
        <Drawer title={current.name} onClose={() => setOpen(null)}>
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-ink-600">Reference</dt>
              <dd className="font-medium">{current.ref}</dd>
            </div>
            <div>
              <dt className="text-ink-600">Applying for</dt>
              <dd className="font-medium">{current.grade}</dd>
            </div>
            <div>
              <dt className="text-ink-600">Stage</dt>
              <dd>
                <Badge tone="blue">{current.stage}</Badge>
              </dd>
            </div>
            <div>
              <dt className="text-ink-600">Submitted</dt>
              <dd className="font-medium">{current.date}</dd>
            </div>
          </dl>
          <div className="mt-5 flex flex-wrap gap-2">
            {current.stage !== 'Enrolled' && current.stage !== 'Accepted' && (
              <Button
                disabled={!can('applications.decide') && !can('applications.review')}
                onClick={() => move(current, STAGES[STAGES.indexOf(current.stage) + 1]!)}
              >
                Move to {STAGES[STAGES.indexOf(current.stage) + 1]}
              </Button>
            )}
            {current.stage === 'Accepted' && (
              <Button
                disabled={!can('applications.convert')}
                onClick={() => {
                  move(current, 'Enrolled');
                  toast.info(
                    'Learner record, guardians, portal invitation and admission invoice created.',
                  );
                }}
              >
                Convert to learner
              </Button>
            )}
          </div>
          <p className="mt-3 text-xs text-ink-600">
            Converting creates the learner record, guardian accounts and the admission invoice in
            one step.
          </p>
        </Drawer>
      )}
    </div>
  );
}

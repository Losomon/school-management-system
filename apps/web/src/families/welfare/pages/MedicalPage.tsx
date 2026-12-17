import { useState } from 'react';
import { useToast } from '../../../design-system/components/Toast';
import { Alert, Button } from '../../../design-system/primitives/ui';
import { MEDICAL } from '../../../mock/data';

/** Privacy-forward: notes stay masked until opened; every open is logged and shown to the nurse. */
export default function MedicalPage() {
  const toast = useToast();
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const [log, setLog] = useState<string[]>([]);

  const reveal = (id: string, name: string) => {
    setShown({ ...shown, [id]: true });
    setLog([`${new Date().toLocaleTimeString('en-KE')}: opened the record for ${name}`, ...log]);
    toast.info('Access recorded in the audit log');
  };

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Medical records</h1>
      <Alert kind="info">
        Sample records (fictional). Opening a record is logged for accountability.
      </Alert>
      <section
        aria-labelledby="alerts"
        className="rounded-card border border-red-200 bg-red-50 p-3"
      >
        <h2 id="alerts" className="font-semibold text-red-900">
          Allergy alerts
        </h2>
        <ul className="mt-1 text-sm text-red-900">
          {MEDICAL.filter((m) => m.allergy !== 'None known').map((m) => (
            <li key={m.id}>
              <b>{m.learner}</b>: {m.allergy}
            </li>
          ))}
        </ul>
      </section>
      <ul className="space-y-3">
        {MEDICAL.map((m) => (
          <li key={m.id} className="rounded-card border border-line bg-surface p-3 shadow-card">
            <div className="flex items-center justify-between gap-2">
              <div>
                <div className="font-medium">{m.learner}</div>
                <div className="text-xs text-ink-600">Last visit {m.visit}</div>
              </div>
              {!shown[m.id] && (
                <Button variant="secondary" onClick={() => reveal(m.id, m.learner)}>
                  Open record
                </Button>
              )}
            </div>
            <p className="mt-2 text-sm">
              {shown[m.id] ? (
                m.note
              ) : (
                <span aria-label="Hidden until opened" className="select-none text-ink-500">
                  •••••••••••• (hidden until opened)
                </span>
              )}
            </p>
          </li>
        ))}
      </ul>
      {log.length > 0 && (
        <section aria-labelledby="log">
          <h2 id="log" className="text-sm font-semibold">
            Your access this session
          </h2>
          <ul className="mt-1 text-xs text-ink-600">
            {log.map((l) => (
              <li key={l}>{l}</li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

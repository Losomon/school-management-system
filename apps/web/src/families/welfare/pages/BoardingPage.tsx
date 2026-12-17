import { useState } from 'react';
import { useToast } from '../../../design-system/components/Toast';
import { Alert, Button } from '../../../design-system/primitives/ui';
import { BOARDERS } from '../../../mock/data';

/** Evening roll call: one list, big toggles, a banner for anyone not accounted for. */
export default function BoardingPage() {
  const toast = useToast();
  const [here, setHere] = useState<Record<string, boolean>>({});
  const [done, setDone] = useState(false);
  const missing = BOARDERS.filter((b) => here[b.id] === false);
  const marked = BOARDERS.filter((b) => here[b.id] !== undefined).length;

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Boarding roll call</h1>
      <Alert kind="info">
        Sample boarders. Roll call works offline once connected: drafts are kept on the device.
      </Alert>
      {missing.length > 0 && (
        <Alert>
          <b>{missing.length} not accounted for:</b> {missing.map((m) => m.name).join(', ')}. Check
          exeat records before reporting.
        </Alert>
      )}
      <ul className="divide-y divide-line rounded-card border border-line bg-surface">
        {BOARDERS.map((b) => (
          <li key={b.id} className="flex items-center justify-between gap-2 p-3">
            <span className="text-sm font-medium">{b.name}</span>
            <fieldset className="flex gap-1">
              <legend className="sr-only">Roll call for {b.name}</legend>
              {[
                { v: true, l: 'Present' },
                { v: false, l: 'Absent' },
              ].map((o) => (
                <label key={o.l}>
                  <input
                    type="radio"
                    name={`rc-${b.id}`}
                    className="peer sr-only"
                    checked={here[b.id] === o.v}
                    onChange={() => {
                      setHere({ ...here, [b.id]: o.v });
                      setDone(false);
                    }}
                  />
                  <span
                    className={`inline-flex min-h-11 min-w-20 cursor-pointer items-center justify-center rounded-md border px-3 text-sm font-medium peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600 ${here[b.id] === o.v ? (o.v ? 'border-green-700 bg-green-700 text-white' : 'border-red-700 bg-red-700 text-white') : 'border-slate-300 bg-white'}`}
                  >
                    {o.l}
                  </span>
                </label>
              ))}
            </fieldset>
          </li>
        ))}
      </ul>
      <div className="flex items-center justify-between rounded-card border border-line bg-surface p-3">
        <p aria-live="polite" className="text-sm">
          {marked} of {BOARDERS.length} marked{done ? ' · saved' : ''}
        </p>
        <Button
          disabled={marked < BOARDERS.length}
          onClick={() => {
            setDone(true);
            toast.success('Roll call saved');
          }}
        >
          Save roll call
        </Button>
      </div>
    </div>
  );
}

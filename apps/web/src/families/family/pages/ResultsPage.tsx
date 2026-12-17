import { useState } from 'react';
import { DEFAULT_RATING_LEVELS } from '@hsms/shared';
import { ChildSwitcher } from '../../../design-system/components/ChildSwitcher';
import { LevelChip } from '../../../design-system/components/LevelChip';
import { Alert } from '../../../design-system/primitives/ui';
import { LEVEL_STYLES, levelBand, trend } from '../../../design-system/tokens/levels';
import { useExperience } from '../../../experiences/ExperienceProvider';
import { AREAS, CHILDREN, sampleLevel } from '../../../mock/data';

const pts = (c: string) => DEFAULT_RATING_LEVELS.find((l) => l.code === c)?.points ?? null;
const WORDS = { up: 'Improved', down: 'Needs attention', flat: 'Same as last term' } as const;

/** Parents only ever see PUBLISHED results; wording is plain and constructive. */
export default function ResultsPage() {
  const { experience } = useExperience();
  const kids = experience?.id === 'student' ? [CHILDREN[0]!] : CHILDREN;
  const [id, setId] = useState(kids[0]!.id);
  const idx = Math.max(
    0,
    kids.findIndex((c) => c.id === id),
  );
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Results · Term 2</h1>
      <ChildSwitcher items={kids} value={id} onChange={setId} />
      <Alert kind="info">
        Sample published report. Only published results are ever shown here.
      </Alert>
      <ul className="space-y-2">
        {AREAS.map((a, i) => {
          const now = sampleLevel(idx + 1, i, 1);
          const before = sampleLevel(idx + 1, i, 0);
          const dir = trend(pts(before), pts(now));
          return (
            <li
              key={a.value}
              className="rounded-card border border-line bg-surface p-3 shadow-card"
            >
              <div className="flex items-center justify-between">
                <span className="font-medium">{a.label}</span>
                <LevelChip code={now} />
              </div>
              <div className="mt-1 text-sm text-ink-700">{LEVEL_STYLES[levelBand(now)!].label}</div>
              {dir && <div className="text-xs text-ink-600">{WORDS[dir]}</div>}
            </li>
          );
        })}
      </ul>
      <button
        className="min-h-11 w-full rounded-md border border-slate-300 bg-white text-sm font-medium"
        onClick={() => window.print()}
      >
        Download report form (PDF)
      </button>
    </div>
  );
}

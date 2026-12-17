import { useMemo, useState } from 'react';
import { DEFAULT_RATING_LEVELS } from '@hsms/shared';
import { LevelChip } from '../../../design-system/components/LevelChip';
import { Alert, Field, inputCls } from '../../../design-system/primitives/ui';
import { LEVEL_STYLES, levelBand, trend } from '../../../design-system/tokens/levels';
import { AREAS, CLASSES, CLASS_LEARNERS, sampleLevel } from '../../../mock/data';
import { useAuth } from '../../../lib/auth';

const pts = (c: string) => DEFAULT_RATING_LEVELS.find((l) => l.code === c)?.points ?? null;
const TREND_TEXT = { up: '▲ improved', down: '▼ needs attention', flat: '▬ same' } as const;

export default function ProgressPage() {
  const { can } = useAuth();
  const [classId, setClassId] = useState('8E');
  const learners = useMemo(() => CLASS_LEARNERS(classId), [classId]);
  const [learnerId, setLearnerId] = useState(learners[0]!.id);
  const idx = Math.max(
    0,
    learners.findIndex((l) => l.id === learnerId),
  );
  const learner = learners[idx] ?? learners[0]!;

  const rows = AREAS.map((a, i) => {
    const t1 = sampleLevel(idx + 1, i, 0);
    const t2 = sampleLevel(idx + 1, i, 1);
    return { area: a.label, t1, t2, dir: trend(pts(t1), pts(t2)) };
  });
  const support = rows.filter(
    (r) =>
      ['AE', 'BE'].includes(levelBand(r.t1) ?? '') && ['AE', 'BE'].includes(levelBand(r.t2) ?? ''),
  );

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Learner progress</h1>
      <div className="flex flex-wrap gap-3">
        <Field label="Class">
          <select
            className={`${inputCls} w-48`}
            value={classId}
            onChange={(e) => {
              const c = e.target.value;
              setClassId(c);
              setLearnerId(CLASS_LEARNERS(c)[0]!.id);
            }}
          >
            {CLASSES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Learner">
          <select
            className={`${inputCls} w-56`}
            value={learner.id}
            onChange={(e) => setLearnerId(e.target.value)}
          >
            {learners.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </Field>
      </div>
      <Alert kind="info">Sample results for preview.</Alert>

      {support.length > 0 && can('progress.view') && (
        <Alert>
          <b>Needs support:</b> {learner.name.split(' ')[0]} has been at Approaches or Below
          expectation in {support.map((s) => s.area).join(', ')} for two terms in a row.
        </Alert>
      )}

      <div
        className="overflow-x-auto rounded-card border border-line bg-surface"
        role="region"
        aria-label="Progress by learning area (scrollable)"
        tabIndex={0}
      >
        <table className="w-full text-left text-sm">
          <caption className="sr-only">
            {learner.name}: level per learning area for Term 1 and Term 2
          </caption>
          <thead className="bg-slate-50 text-ink-600">
            <tr>
              <th scope="col" className="p-3">
                Learning area
              </th>
              <th scope="col" className="p-3">
                Term 1
              </th>
              <th scope="col" className="p-3">
                Term 2
              </th>
              <th scope="col" className="p-3">
                Change
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.area} className="border-t border-line">
                <th scope="row" className="p-3 font-medium">
                  {r.area}
                </th>
                <td className="p-3">
                  <LevelChip code={r.t1} />
                </td>
                <td className="p-3">
                  <LevelChip code={r.t2} />
                  <div className="text-xs text-ink-600">{LEVEL_STYLES[levelBand(r.t2)!].label}</div>
                </td>
                <td className="p-3 text-sm">{r.dir ? TREND_TEXT[r.dir] : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

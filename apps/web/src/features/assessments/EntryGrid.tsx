import { DEFAULT_RATING_LEVELS } from '@hsms/shared';
import { LevelChip } from '../../design-system/components/LevelChip';
import { ProgressBar } from '../../design-system/components/charts';
import type { Learner } from '../../mock/data';
import {
  completion,
  isEditable,
  setAbsent,
  setLevel,
  setScore,
  type Mode,
  type Row,
  type Status,
} from './entryModel';

const MAX_MARKS = 50;

/**
 * The hero component of the academic family. Native radio groups give free arrow-key navigation and
 * screen-reader semantics; the level is spelled out in text, never colour alone.
 */
export function EntryGrid({
  learners,
  rows,
  onChange,
  mode,
  status,
  caption,
}: {
  learners: Learner[];
  rows: Row[];
  onChange: (rows: Row[]) => void;
  mode: Mode;
  status: Status;
  caption: string;
}) {
  const editable = isEditable(status);
  const c = completion(rows);
  return (
    <div className="space-y-3">
      <ProgressBar value={c.pct} label={`Entered ${c.done} of ${c.total} learners`} />
      <div
        className="overflow-x-auto rounded-card border border-line bg-surface"
        role="region"
        aria-label={`${caption} (scrollable)`}
        tabIndex={0}
      >
        <table className="w-full text-left text-sm">
          <caption className="sr-only">{caption}</caption>
          <thead className="bg-slate-50 text-ink-600">
            <tr>
              <th scope="col" className="p-3">
                Learner
              </th>
              <th scope="col" className="p-3">
                {mode === 'level' ? 'Performance level' : `Score (out of ${MAX_MARKS})`}
              </th>
              <th scope="col" className="p-3">
                Absent
              </th>
            </tr>
          </thead>
          <tbody>
            {learners.map((l, i) => {
              const row = rows[i]!;
              return (
                <tr key={l.id} className="border-t border-line align-top">
                  <th scope="row" className="p-3 font-medium">
                    {l.name}
                    <div className="text-xs font-normal text-ink-500">Adm {l.adm}</div>
                  </th>
                  <td className="p-3">
                    {mode === 'level' ? (
                      <fieldset disabled={!editable || row.absent} className="flex flex-wrap gap-1">
                        <legend className="sr-only">Performance level for {l.name}</legend>
                        {DEFAULT_RATING_LEVELS.map((lv) => (
                          <label key={lv.code} className="cursor-pointer">
                            <input
                              type="radio"
                              name={`level-${l.id}`}
                              value={lv.code}
                              checked={row.level === lv.code}
                              onChange={() => onChange(setLevel(rows, l.id, lv.code))}
                              className="peer sr-only"
                            />
                            <span className="inline-flex min-h-9 min-w-11 items-center justify-center rounded-md border border-slate-300 bg-white px-2 text-xs font-semibold text-ink-700 peer-checked:border-brand-600 peer-checked:bg-brand-600 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-600 peer-disabled:opacity-50">
                              {lv.code}
                            </span>
                          </label>
                        ))}
                      </fieldset>
                    ) : (
                      <div className="flex items-center gap-2">
                        <label>
                          <span className="sr-only">Score for {l.name}</span>
                          <input
                            type="number"
                            inputMode="decimal"
                            min={0}
                            max={MAX_MARKS}
                            step="0.5"
                            disabled={!editable || row.absent}
                            value={row.score ?? ''}
                            onChange={(e) =>
                              onChange(setScore(rows, l.id, e.target.value, MAX_MARKS))
                            }
                            className="min-h-10 w-24 rounded-md border border-slate-300 px-2 text-right tabular-nums"
                          />
                        </label>
                        {row.level && <LevelChip code={row.level} />}
                      </div>
                    )}
                  </td>
                  <td className="p-3">
                    <label className="flex min-h-10 items-center gap-2">
                      <input
                        type="checkbox"
                        disabled={!editable}
                        checked={row.absent}
                        onChange={(e) => onChange(setAbsent(rows, l.id, e.target.checked))}
                      />
                      <span className="text-xs">
                        Absent<span className="sr-only"> ({l.name})</span>
                      </span>
                    </label>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

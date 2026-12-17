import { LEVEL_STYLES, type LevelBand } from '../tokens/levels';

/** Tiny trend line. The accessible name carries the numbers, since the picture alone is not enough. */
export function Sparkline({ values, label }: { values: number[]; label: string }) {
  if (values.length < 2) return null;
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const pts = values
    .map((v, i) => `${(i / (values.length - 1)) * 100},${28 - ((v - min) / span) * 24}`)
    .join(' ');
  return (
    <svg
      viewBox="0 0 100 32"
      className="h-10 w-full text-brand-600"
      role="img"
      aria-label={`${label}: from ${values[0]} to ${values[values.length - 1]} (low ${min}, high ${max})`}
    >
      <polyline
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        points={pts}
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/** Horizontal bars with visible numbers (no hover-only data). */
export function BarList({
  items,
  max,
  unit = '',
}: {
  items: { label: string; value: number }[];
  max?: number;
  unit?: string;
}) {
  const top = max ?? Math.max(1, ...items.map((i) => i.value));
  return (
    <ul className="space-y-2">
      {items.map((i) => (
        <li key={i.label} className="text-sm">
          <div className="flex justify-between">
            <span>{i.label}</span>
            <span className="tabular-nums text-ink-600">
              {i.value}
              {unit}
            </span>
          </div>
          <div className="mt-1 h-2 rounded bg-slate-100" aria-hidden="true">
            <div
              className="h-2 rounded bg-brand-600"
              style={{ width: `${Math.min(100, (i.value / top) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Stacked distribution of performance levels, with a text legend that carries the counts. */
export function LevelDistribution({ counts }: { counts: Record<LevelBand, number> }) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0) || 1;
  const bar: Record<LevelBand, string> = {
    EE: 'bg-green-600',
    ME: 'bg-blue-600',
    AE: 'bg-amber-500',
    BE: 'bg-red-600',
  };
  return (
    <div>
      <div className="flex h-3 overflow-hidden rounded" aria-hidden="true">
        {(Object.keys(counts) as LevelBand[]).map((b) => (
          <div key={b} className={bar[b]} style={{ width: `${(counts[b] / total) * 100}%` }} />
        ))}
      </div>
      <ul className="mt-2 grid grid-cols-2 gap-1 text-xs text-ink-700">
        {(Object.keys(counts) as LevelBand[]).map((b) => (
          <li key={b}>
            <span aria-hidden="true">{LEVEL_STYLES[b].icon} </span>
            {b}: <b className="tabular-nums">{counts[b]}</b> (
            {Math.round((counts[b] / total) * 100)}%)
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProgressBar({ value, label }: { value: number; label: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div>
      <div className="flex justify-between text-sm">
        <span>{label}</span>
        <span className="tabular-nums text-ink-600">{v}%</span>
      </div>
      <div
        role="progressbar"
        aria-valuenow={v}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={label}
        className="mt-1 h-2 rounded bg-slate-100"
      >
        <div className="h-2 rounded bg-brand-600" style={{ width: `${v}%` }} />
      </div>
    </div>
  );
}

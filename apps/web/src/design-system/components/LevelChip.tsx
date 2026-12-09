import { LEVEL_STYLES, levelBand } from '../tokens/levels';

/** Performance level pill: icon + code + (optionally) the full band name. Never colour alone. */
export function LevelChip({ code, showLabel = false }: { code: string; showLabel?: boolean }) {
  const band = levelBand(code);
  if (!band) {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-300">
        {code}
      </span>
    );
  }
  const s = LEVEL_STYLES[band];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${s.chip}`}
      title={s.label}
    >
      <span aria-hidden="true">{s.icon}</span>
      {code}
      {showLabel && <span className="font-normal">· {s.label}</span>}
    </span>
  );
}

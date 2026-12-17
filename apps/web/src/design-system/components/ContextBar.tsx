/** The academic family's always-visible scope: Year · Term · Class · Learning area. */
export interface Context {
  year: string;
  term: string;
  classId: string;
  area: string;
}

interface Option {
  value: string;
  label: string;
}

export function ContextBar({
  value,
  onChange,
  years,
  terms,
  classes,
  areas,
}: {
  value: Context;
  onChange: (c: Context) => void;
  years: Option[];
  terms: Option[];
  classes: Option[];
  areas: Option[];
}) {
  const sel = (label: string, key: keyof Context, options: Option[]) => (
    <label className="flex min-w-32 flex-1 flex-col text-xs font-medium text-ink-600">
      {label}
      <select
        className="mt-1 min-h-10 rounded-md border border-slate-300 bg-white px-2 py-1 text-sm text-ink-900 focus-visible:outline-2 focus-visible:outline-brand-600"
        value={value[key]}
        onChange={(e) => onChange({ ...value, [key]: e.target.value })}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <section
      aria-label="Working context"
      className="sticky top-0 z-10 flex flex-wrap gap-3 rounded-card border border-line bg-surface p-3 shadow-card"
    >
      {sel('Academic year', 'year', years)}
      {sel('Term', 'term', terms)}
      {sel('Class', 'classId', classes)}
      {sel('Learning area', 'area', areas)}
    </section>
  );
}

export interface Child {
  id: string;
  name: string;
  className: string;
}

export function ChildSwitcher({
  items,
  value,
  onChange,
}: {
  items: Child[];
  value: string;
  onChange: (id: string) => void;
}) {
  if (items.length <= 1) {
    const c = items[0];
    return c ? (
      <div className="text-lg font-semibold">
        {c.name} <span className="text-sm font-normal text-ink-600">· {c.className}</span>
      </div>
    ) : null;
  }
  return (
    <label className="block text-xs font-medium text-ink-600">
      Showing
      <select
        className="mt-1 min-h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-base text-ink-900"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      >
        {items.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name} · {c.className}
          </option>
        ))}
      </select>
    </label>
  );
}

import { Link } from 'react-router-dom';
import { EmptyState } from '../../design-system/components/EmptyState';
import { StatCard } from '../../design-system/components/StatCard';
import { StatusBadge } from '../../design-system/components/StatusBadge';
import {
  BarList,
  LevelDistribution,
  ProgressBar,
  Sparkline,
} from '../../design-system/components/charts';
import type { WidgetDef } from './catalog';

/** Renders one catalogue entry as an accessible card. Each widget is a labelled region with its own heading. */
export function Widget({ def }: { def: WidgetDef }) {
  const d = def.data;
  const headingId = `w-${def.id}`;

  if (d.kind === 'stat') {
    return (
      <StatCard label={def.title} value={d.value} hint={d.hint} delta={d.delta} href={def.href} />
    );
  }

  return (
    <section
      aria-labelledby={headingId}
      className={`rounded-card border border-line bg-surface p-4 shadow-card ${def.wide ? 'lg:col-span-2' : ''}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 id={headingId} className="text-sm font-semibold text-ink-900">
          {def.title}
        </h2>
        {def.href && (
          <Link
            to={def.href}
            className="text-xs font-medium text-brand-700 hover:underline focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            View all<span className="sr-only"> {def.title}</span>
          </Link>
        )}
      </div>
      {d.kind === 'list' &&
        (d.items.length === 0 ? (
          <EmptyState title={d.empty ?? 'All clear'} />
        ) : (
          <ul className="divide-y divide-line text-sm">
            {d.items.map((i) => (
              <li key={i.primary} className="flex items-start justify-between gap-3 py-2">
                <div>
                  <div className="font-medium text-ink-900">{i.primary}</div>
                  {i.secondary && <div className="text-xs text-ink-600">{i.secondary}</div>}
                </div>
                {i.status && <StatusBadge status={i.status} />}
              </li>
            ))}
          </ul>
        ))}
      {d.kind === 'bars' && <BarList items={d.items} unit={d.unit} max={d.max} />}
      {d.kind === 'spark' && (
        <div>
          <Sparkline values={d.values} label={def.title} />
          <p className="text-sm text-ink-700">{d.caption}</p>
        </div>
      )}
      {d.kind === 'levels' && <LevelDistribution counts={d.counts} />}
      {d.kind === 'progress' && (
        <div className="space-y-3">
          {d.items.map((i) => (
            <ProgressBar key={i.label} label={i.label} value={i.value} />
          ))}
        </div>
      )}
    </section>
  );
}

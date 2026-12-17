import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

export interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  /** e.g. "+2.1% vs last week". Direction is conveyed by the text/arrow, not colour alone. */
  delta?: { text: string; direction: 'up' | 'down' | 'flat'; good?: boolean };
  href?: string;
}

export function StatCard({ label, value, hint, delta, href }: StatCardProps) {
  const arrow = delta?.direction === 'up' ? '▲' : delta?.direction === 'down' ? '▼' : '▬';
  const tone = delta
    ? delta.good === false
      ? 'text-red-700'
      : delta.good
        ? 'text-green-700'
        : 'text-ink-600'
    : '';
  const body = (
    <>
      <div className="text-sm text-ink-600">{label}</div>
      <div className="mt-1 text-2xl font-semibold tabular-nums text-ink-900">{value}</div>
      {delta && (
        <div className={`mt-1 text-xs ${tone}`}>
          <span aria-hidden="true">{arrow} </span>
          {delta.text}
        </div>
      )}
      {hint && <div className="mt-1 text-xs text-ink-500">{hint}</div>}
    </>
  );
  const cls = 'block rounded-card border border-line bg-surface p-4 shadow-card';
  return href ? (
    <Link
      to={href}
      className={`${cls} hover:border-brand-600 focus-visible:outline-2 focus-visible:outline-brand-600`}
    >
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

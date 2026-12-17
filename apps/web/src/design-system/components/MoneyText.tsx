import { formatKsh } from './money';

export function MoneyText({ cents, className = '' }: { cents: number; className?: string }) {
  return <span className={`tabular-nums ${className}`}>{formatKsh(cents)}</span>;
}

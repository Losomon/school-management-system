import { useMemo, useState, type ReactNode } from 'react';
import { EmptyState } from './EmptyState';
import { SkeletonRows } from './Skeleton';

export interface Column<T> {
  key: string;
  header: string;
  cell: (row: T) => ReactNode;
  /** Provide a comparator to make the column sortable. */
  sort?: (a: T, b: T) => number;
  align?: 'left' | 'right';
}

interface Props<T> {
  /** Accessible table name, shown to screen readers (and visually if `showCaption`). */
  caption: string;
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  empty?: { title: string; description?: string; action?: ReactNode };
  onRowClick?: (row: T) => void;
  initialSort?: { key: string; dir: 'asc' | 'desc' };
  showCaption?: boolean;
}

export function DataTable<T>({
  caption,
  columns,
  rows,
  rowKey,
  loading,
  empty = { title: 'Nothing to show yet' },
  onRowClick,
  initialSort,
  showCaption = false,
}: Props<T>) {
  const [sort, setSort] = useState(initialSort ?? null);
  const sorted = useMemo(() => {
    const col = columns.find((c) => c.key === sort?.key);
    if (!col?.sort || !sort) return rows;
    const out = [...rows].sort(col.sort);
    return sort.dir === 'desc' ? out.reverse() : out;
  }, [rows, columns, sort]);

  if (loading) return <SkeletonRows />;

  return (
    <div
      className="overflow-x-auto rounded-card border border-line bg-surface"
      role="region"
      aria-label={`${caption} (scrollable)`}
      tabIndex={0}
    >
      <table className="w-full text-left text-sm">
        <caption className={showCaption ? 'p-3 text-left font-semibold' : 'sr-only'}>
          {caption}
        </caption>
        <thead className="sticky top-0 bg-slate-50 text-ink-600">
          <tr>
            {columns.map((c) => {
              const active = sort?.key === c.key;
              return (
                <th
                  key={c.key}
                  scope="col"
                  className={`p-3 font-medium ${c.align === 'right' ? 'text-right' : ''}`}
                  aria-sort={
                    active
                      ? sort!.dir === 'asc'
                        ? 'ascending'
                        : 'descending'
                      : c.sort
                        ? 'none'
                        : undefined
                  }
                >
                  {c.sort ? (
                    <button
                      className="inline-flex items-center gap-1 hover:text-ink-900 focus-visible:outline-2 focus-visible:outline-brand-600"
                      onClick={() =>
                        setSort(
                          active && sort!.dir === 'asc'
                            ? { key: c.key, dir: 'desc' }
                            : { key: c.key, dir: 'asc' },
                        )
                      }
                    >
                      {c.header}
                      <span aria-hidden="true">
                        {active ? (sort!.dir === 'asc' ? '▲' : '▼') : '↕'}
                      </span>
                    </button>
                  ) : (
                    c.header
                  )}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {sorted.map((r) => (
            <tr
              key={rowKey(r)}
              className={`border-t border-line ${onRowClick ? 'cursor-pointer hover:bg-slate-50' : ''}`}
              onClick={onRowClick ? () => onRowClick(r) : undefined}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={`p-3 align-top ${c.align === 'right' ? 'text-right tabular-nums' : ''}`}
                >
                  {c.cell(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {sorted.length === 0 && <EmptyState {...empty} />}
    </div>
  );
}

import { DataTable, type Column } from '../../../design-system/components/DataTable';
import { StatusBadge } from '../../../design-system/components/StatusBadge';
import { useToast } from '../../../design-system/components/Toast';
import { Alert, Button } from '../../../design-system/primitives/ui';
import { ASSETS, LOANS, ROUTES } from '../../../mock/data';

/** One desk layout for three catalogues: library loans, inventory assets and transport routes. */
interface Config<T> {
  title: string;
  caption: string;
  rows: T[];
  rowKey: (r: T) => string;
  columns: Column<T>[];
  actionLabel: string;
  toastText: (r: T) => string;
}

function Catalogue<T>({ cfg }: { cfg: Config<T> }) {
  const toast = useToast();
  const cols: Column<T>[] = [
    ...cfg.columns,
    {
      key: 'act',
      header: 'Action',
      cell: (r) => (
        <Button variant="secondary" onClick={() => toast.success(cfg.toastText(r))}>
          {cfg.actionLabel}
        </Button>
      ),
    },
  ];
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">{cfg.title}</h1>
      <Alert kind="info">Sample records.</Alert>
      <DataTable caption={cfg.caption} columns={cols} rows={cfg.rows} rowKey={cfg.rowKey} />
    </div>
  );
}

type Loan = (typeof LOANS)[number];
type Asset = (typeof ASSETS)[number];
type Route = (typeof ROUTES)[number];

export const LibraryPage = () => (
  <Catalogue<Loan>
    cfg={{
      title: 'Library',
      caption: 'Current loans',
      rows: LOANS,
      rowKey: (r) => r.id,
      actionLabel: 'Mark returned',
      toastText: (r) => `${r.title} returned`,
      columns: [
        {
          key: 't',
          header: 'Title',
          cell: (r) => r.title,
          sort: (a, b) => a.title.localeCompare(b.title),
        },
        { key: 'b', header: 'Borrower', cell: (r) => r.borrower },
        { key: 'd', header: 'Due', cell: (r) => r.due, sort: (a, b) => a.due.localeCompare(b.due) },
        { key: 's', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
      ],
    }}
  />
);
export const InventoryPage = () => (
  <Catalogue<Asset>
    cfg={{
      title: 'Inventory',
      caption: 'Assets',
      rows: ASSETS,
      rowKey: (r) => r.id,
      actionLabel: 'Log movement',
      toastText: (r) => `Movement logged for ${r.tag}`,
      columns: [
        { key: 'tag', header: 'Tag', cell: (r) => r.tag },
        {
          key: 'n',
          header: 'Item',
          cell: (r) => r.name,
          sort: (a, b) => a.name.localeCompare(b.name),
        },
        { key: 'l', header: 'Location', cell: (r) => r.location },
        { key: 'c', header: 'Condition', cell: (r) => r.condition },
        { key: 's', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
      ],
    }}
  />
);
export const TransportPage = () => (
  <Catalogue<Route>
    cfg={{
      title: 'Transport',
      caption: 'Routes',
      rows: ROUTES,
      rowKey: (r) => r.id,
      actionLabel: 'View stops',
      toastText: (r) => `Stops for ${r.name.split(':')[0]}`,
      columns: [
        { key: 'n', header: 'Route', cell: (r) => r.name },
        { key: 'v', header: 'Vehicle', cell: (r) => r.vehicle },
        {
          key: 'l',
          header: 'Learners',
          cell: (r) => r.learners,
          align: 'right',
          sort: (a, b) => a.learners - b.learners,
        },
        { key: 's', header: 'Status', cell: (r) => <StatusBadge status={r.status} /> },
      ],
    }}
  />
);

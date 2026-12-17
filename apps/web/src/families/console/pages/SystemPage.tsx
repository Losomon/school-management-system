import { useToast } from '../../../design-system/components/Toast';
import { StatusBadge } from '../../../design-system/components/StatusBadge';
import { Alert, Button } from '../../../design-system/primitives/ui';
import { useAuth } from '../../../lib/auth';

const CHECKS = [
  { name: 'API', detail: 'Responding · 120 ms', status: 'active' },
  { name: 'Database', detail: 'Healthy · migrations up to date', status: 'active' },
  { name: 'File storage', detail: 'Not configured', status: 'pending' },
  {
    name: 'Email provider',
    detail: 'Not configured: reset links only print to the server log',
    status: 'pending',
  },
  { name: 'SMS gateway', detail: 'Not configured', status: 'pending' },
  { name: 'Backups', detail: 'Last: today 02:00 · restore test due', status: 'pending' },
];

export default function SystemPage() {
  const { can } = useAuth();
  const toast = useToast();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">System</h1>
      <Alert kind="info">
        Sample status. These checks will read from the API health endpoints.
      </Alert>
      <ul className="divide-y divide-line rounded-card border border-line bg-surface">
        {CHECKS.map((c) => (
          <li key={c.name} className="flex items-center justify-between gap-3 p-3 text-sm">
            <div>
              <div className="font-medium">{c.name}</div>
              <div className="text-xs text-ink-600">{c.detail}</div>
            </div>
            <StatusBadge status={c.status} />
          </li>
        ))}
      </ul>
      <Button disabled={!can('backups.create')} onClick={() => toast.success('Backup started')}>
        Run backup now
      </Button>
      {!can('backups.create') && (
        <p className="text-xs text-ink-600">Only administrators can start a backup.</p>
      )}
    </div>
  );
}

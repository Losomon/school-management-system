import { useState } from 'react';
import type { PermissionKey } from '@hsms/shared';
import { ConfirmDialog } from '../../../design-system/components/ConfirmDialog';
import { DataTable, type Column } from '../../../design-system/components/DataTable';
import { useToast } from '../../../design-system/components/Toast';
import { Alert, Badge, Button } from '../../../design-system/primitives/ui';
import { useAuth } from '../../../lib/auth';
import { APPROVALS } from '../../../mock/data';

type Item = (typeof APPROVALS)[number];
const NEEDS: Record<string, PermissionKey> = {
  'Report forms': 'report_forms.approve',
  Waiver: 'adjustments.approve',
  Expense: 'expenses.approve',
  'Unlock request': 'assessment_results.unlock',
};

/** One queue for everything that needs a decision. Reasons are mandatory when returning or rejecting. */
export default function ApprovalsPage() {
  const { can } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState<Item[]>(APPROVALS);
  const [returning, setReturning] = useState<Item | null>(null);
  const remove = (id: string) => setItems((l) => l.filter((x) => x.id !== id));

  const cols: Column<Item>[] = [
    {
      key: 'kind',
      header: 'Type',
      cell: (i) => <Badge tone="blue">{i.kind}</Badge>,
      sort: (a, b) => a.kind.localeCompare(b.kind),
    },
    {
      key: 'title',
      header: 'Request',
      cell: (i) => (
        <>
          <div className="font-medium">{i.title}</div>
          <div className="text-xs text-ink-600">
            From {i.by} · {i.date}
          </div>
        </>
      ),
    },
    {
      key: 'actions',
      header: 'Decision',
      cell: (i) => {
        const ok = can(NEEDS[i.kind]!);
        return ok ? (
          <div className="flex gap-2">
            <Button
              onClick={() => {
                remove(i.id);
                toast.success(`${i.kind} approved`);
              }}
            >
              Approve
            </Button>
            <Button variant="secondary" onClick={() => setReturning(i)}>
              Return…
            </Button>
          </div>
        ) : (
          <span className="text-xs text-ink-600">Needs another approver</span>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Approvals</h1>
      <Alert kind="info">
        Sample requests. Decisions are recorded in the audit log once connected.
      </Alert>
      <DataTable
        caption="Requests waiting for a decision"
        columns={cols}
        rows={items}
        rowKey={(i) => i.id}
        empty={{
          title: 'Nothing waiting for you',
          description: 'New requests appear here as soon as they are submitted.',
        }}
      />
      {returning && (
        <ConfirmDialog
          title={`Return: ${returning.title}`}
          message="The sender will see your reason and can correct and resubmit."
          confirmLabel="Return"
          requireReason
          onCancel={() => setReturning(null)}
          onConfirm={() => {
            remove(returning.id);
            toast.info('Returned with your reason');
            setReturning(null);
          }}
        />
      )}
    </div>
  );
}

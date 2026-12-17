import { Badge } from '../primitives/ui';

type Tone = 'slate' | 'green' | 'red' | 'blue';

/** Workflow statuses used across families, each with an icon so colour is never the only signal. */
export const STATUS: Record<string, { label: string; tone: Tone; icon: string }> = {
  draft: { label: 'Draft', tone: 'slate', icon: '✎' },
  submitted: { label: 'Submitted', tone: 'blue', icon: '➜' },
  returned: { label: 'Returned', tone: 'red', icon: '↩' },
  approved: { label: 'Approved', tone: 'green', icon: '✓' },
  locked: { label: 'Locked', tone: 'slate', icon: '🔒' },
  published: { label: 'Published', tone: 'green', icon: '●' },
  pending: { label: 'Pending', tone: 'blue', icon: '…' },
  paid: { label: 'Paid', tone: 'green', icon: '✓' },
  overdue: { label: 'Overdue', tone: 'red', icon: '!' },
  active: { label: 'Active', tone: 'green', icon: '●' },
  inactive: { label: 'Inactive', tone: 'red', icon: '○' },
};

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS[status] ?? { label: status, tone: 'slate' as Tone, icon: '•' };
  return (
    <Badge tone={s.tone}>
      <span aria-hidden="true">{s.icon} </span>
      {s.label}
    </Badge>
  );
}

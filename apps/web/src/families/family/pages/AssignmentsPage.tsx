import { StatusBadge } from '../../../design-system/components/StatusBadge';
import { Alert } from '../../../design-system/primitives/ui';
import { ASSIGNMENTS } from '../../../mock/data';

export default function AssignmentsPage() {
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Assignments</h1>
      <Alert kind="info">Sample assignments.</Alert>
      <ul className="space-y-2">
        {ASSIGNMENTS.map((a) => (
          <li
            key={a.id}
            className="flex items-center justify-between gap-3 rounded-card border border-line bg-surface p-3 shadow-card"
          >
            <div>
              <div className="font-medium">{a.title}</div>
              <div className="text-xs text-ink-600">
                {a.area} · due {a.due}
              </div>
            </div>
            <StatusBadge status={a.status} />
          </li>
        ))}
      </ul>
    </div>
  );
}

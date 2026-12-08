import { useAuth } from '../lib/auth';
import { useEffect, useState } from 'react';
import { api } from '../lib/api';

interface ParentDashboard {
  selected_child: { id: string; admissionNo: string; firstName: string; middleName: string | null; lastName: string; status: string };
  children: { id: string; admissionNo: string; firstName: string; middleName: string | null; lastName: string }[];
  fee_balance_cents: number;
  attendance: { sessions: number; present: number; rate_percent: number | null };
  latest_published_report: { id: string; status: string } | null;
}

export default function Dashboard() {
  const { user } = useAuth();
  const [parent, setParent] = useState<ParentDashboard | null>(null);
  const [studentId, setStudentId] = useState('');

  useEffect(() => {
    if (user?.roles.includes('PARENT')) {
      api<ParentDashboard>(`/parent/dashboard${studentId ? `?student_id=${studentId}` : ''}`)
        .then(setParent)
        .catch(() => setParent(null));
    }
  }, [user, studentId]);

  if (user?.roles.includes('PARENT')) {
    const child = parent?.selected_child;
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <h1 className="text-2xl font-semibold">Parent dashboard</h1>
          {parent?.children.length ? (
            <select className="rounded border px-3 py-2" value={studentId} onChange={(e) => setStudentId(e.target.value)}>
              {parent.children.map((c) => (
                <option key={c.id} value={c.id}>
                  {[c.firstName, c.middleName, c.lastName].filter(Boolean).join(' ')}
                </option>
              ))}
            </select>
          ) : null}
        </div>
        {child ? (
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">Fee balance</p>
              <p className="mt-2 text-2xl font-semibold">KSh {(parent?.fee_balance_cents ?? 0) / 100}</p>
            </div>
            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">Attendance</p>
              <p className="mt-2 text-2xl font-semibold">{parent?.attendance.rate_percent ?? '--'}%</p>
              <p className="text-xs text-slate-500">{parent?.attendance.present ?? 0} present / {parent?.attendance.sessions ?? 0} sessions</p>
            </div>
            <div className="rounded-xl border bg-white p-5">
              <p className="text-sm text-slate-500">Latest report</p>
              <p className="mt-2 font-semibold">{parent?.latest_published_report ? 'Published' : 'No published report'}</p>
            </div>
          </div>
        ) : (
          <p className="text-slate-600">Loading linked learner information...</p>
        )}
      </div>
    );
  }
  return (
    <div className="space-y-2">
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="text-slate-600">
        Signed in as <b>{user?.name}</b>. This is the role-based empty dashboard (Phase 0 exit
        criteria). Role dashboards are specified in docs/CBC-SPECIFICATION.md §6.
      </p>
    </div>
  );
}

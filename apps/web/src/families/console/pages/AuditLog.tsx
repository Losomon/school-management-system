import { Fragment, useCallback, useEffect, useState } from 'react';
import type { AuditEntry } from '@hsms/shared';
import {
  Alert,
  Button,
  Field,
  Pager,
  errMsg,
  inputCls,
} from '../../../design-system/primitives/ui';
import { apiPage } from '../../../lib/api';

export default function AuditLogPage() {
  const [rows, setRows] = useState<AuditEntry[]>([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [action, setAction] = useState('');
  const [resource, setResource] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const qs = new URLSearchParams({ page: String(page), page_size: '25' });
      if (action) qs.set('action', action);
      if (resource) qs.set('resource', resource);
      const res = await apiPage<AuditEntry>(`/audit-logs?${qs}`);
      setRows(res.data);
      setPages(res.meta.total_pages || 1);
      setError(null);
    } catch (e) {
      setError(errMsg(e));
    }
  }, [page, action, resource]);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Audit log</h1>
      <div className="flex flex-wrap items-end gap-3">
        <Field label="Action" hint="e.g. user.create">
          <input
            className={inputCls}
            value={action}
            onChange={(e) => {
              setAction(e.target.value);
              setPage(1);
            }}
          />
        </Field>
        <Field label="Resource" hint="e.g. user, role">
          <input
            className={inputCls}
            value={resource}
            onChange={(e) => {
              setResource(e.target.value);
              setPage(1);
            }}
          />
        </Field>
        <Button variant="secondary" onClick={() => void load()}>
          Refresh
        </Button>
      </div>
      {error && <Alert>{error}</Alert>}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-3">When</th>
              <th className="p-3">Who</th>
              <th className="p-3">Action</th>
              <th className="p-3">Resource</th>
              <th className="p-3">IP</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <Fragment key={r.id}>
                <tr className="border-t border-slate-100">
                  <td className="p-3 whitespace-nowrap">
                    {new Date(r.created_at).toLocaleString()}
                  </td>
                  <td className="p-3">
                    {r.user_name ?? <span className="text-slate-400">anonymous</span>}
                  </td>
                  <td className="p-3 font-mono text-xs">{r.action}</td>
                  <td className="p-3">{r.resource}</td>
                  <td className="p-3 text-slate-500">{r.ip}</td>
                  <td className="p-3 text-right">
                    {Boolean(r.old_values || r.new_values) && (
                      <button
                        className="text-blue-700 hover:underline"
                        onClick={() => setOpen(open === r.id ? null : r.id)}
                      >
                        {open === r.id ? 'Hide' : 'Details'}
                      </button>
                    )}
                  </td>
                </tr>
                {open === r.id && (
                  <tr className="bg-slate-50">
                    <td colSpan={6} className="p-3">
                      <div className="grid gap-3 md:grid-cols-2">
                        <div>
                          <div className="mb-1 text-xs font-semibold text-slate-500">Before</div>
                          <pre className="overflow-auto rounded bg-white p-2 text-xs">
                            {JSON.stringify(r.old_values, null, 2) ?? '—'}
                          </pre>
                        </div>
                        <div>
                          <div className="mb-1 text-xs font-semibold text-slate-500">After</div>
                          <pre className="overflow-auto rounded bg-white p-2 text-xs">
                            {JSON.stringify(r.new_values, null, 2) ?? '—'}
                          </pre>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-500">
                  No entries.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pager page={page} totalPages={pages} onPage={setPage} />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, User, Clock, Database, Edit2, Trash2, Eye, Copy, ExternalLink } from 'lucide-react';
import { api } from '../../../lib/api';
import { Alert, Badge, Button, Card, CardBody, CardHeader } from '../../../components/ui';
import { formatDateTime, formatRelativeTime } from '../../../components/ui';

interface AuditEntry {
  id: string;
  user_id: string | null;
  user_name: string | null;
  action: string;
  resource: string;
  resource_id: string | null;
  old_values: unknown;
  new_values: unknown;
  ip: string | null;
  user_agent: string | null;
  created_at: string;
}

export default function AuditLogDetail() {
  const { id } = useParams<{ id: string }>();
  const [entry, setEntry] = useState<AuditEntry | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    api<AuditEntry>(`/audit-logs/${id}`)
      .then(setEntry)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
  };

  const formatJson = (value: unknown): string => {
    return JSON.stringify(value, null, 2);
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-4">
          <Link to="/settings/audit-log" className="text-slate-400 hover:text-slate-600">
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>
          <div className="animate-pulse space-y-2">
            <div className="h-6 w-48 bg-slate-200 rounded" />
            <div className="h-4 w-64 bg-slate-200 rounded" />
          </div>
        </div>
        <Card>
          <CardBody>
            <div className="space-y-4">
              <div className="h-4 w-3/4 bg-slate-200 rounded animate-pulse" />
              <div className="h-4 w-full bg-slate-200 rounded animate-pulse" />
              <div className="h-4 w-full bg-slate-200 rounded animate-pulse" />
              <div className="h-4 w-full bg-slate-200 rounded animate-pulse" />
              <div className="h-4 w-full bg-slate-200 rounded animate-pulse" />
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  if (error || !entry) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div className="flex items-center gap-4">
          <Link to="/settings/audit-log" className="text-slate-400 hover:text-slate-600">
            <ArrowLeft size={20} aria-hidden="true" />
          </Link>
          <h1 className="text-2xl font-semibold">Audit Log Detail</h1>
        </div>
        <Alert>{error || 'Audit log entry not found'}</Alert>
      </div>
    );
  }

  const getActionBadge = (action: string) => {
    if (action.includes('create')) return <Badge variant="success">{action}</Badge>;
    if (action.includes('update') || action.includes('edit')) return <Badge variant="primary">{action}</Badge>;
    if (action.includes('delete') || action.includes('archive')) return <Badge variant="danger">{action}</Badge>;
    if (action.includes('login') || action.includes('logout')) return <Badge variant="info">{action}</Badge>;
    return <Badge variant="slate">{action}</Badge>;
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/settings/audit-log" className="text-slate-400 hover:text-slate-600">
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <div>
          <p className="text-sm font-medium text-blue-700">Audit Log</p>
          <h1 className="text-2xl font-semibold">Entry Detail</h1>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold text-slate-900 capitalize">{entry.action.replaceAll('_', ' ')}</h2>
              <p className="text-sm text-slate-500">{entry.resource} {entry.resource_id ? `· ${entry.resource_id}` : ''}</p>
            </div>
            <div className="flex items-center gap-2">
              {getActionBadge(entry.action)}
              <Button variant="secondary" size="sm" onClick={() => copyToClipboard(entry.id)}>
                <Copy size={16} aria-hidden="true" />
                Copy ID
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <dl className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-slate-500">Timestamp</dt>
                <dd className="mt-1 text-sm text-slate-900">
                  <span className="font-medium">{formatDateTime(entry.created_at)}</span>
                  <span className="ml-2 text-slate-500">({formatRelativeTime(entry.created_at)})</span>
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">Entry ID</dt>
                <dd className="mt-1 font-mono text-sm text-slate-700 break-all">{entry.id}</dd>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <dt className="text-sm font-medium text-slate-500">Performed By</dt>
                <dd className="mt-1 flex items-center gap-2 text-sm text-slate-900">
                  <User size={16} className="text-slate-400" aria-hidden="true" />
                  {entry.user_name || 'System'}
                  {entry.user_id && <span className="text-slate-400">({entry.user_id})</span>}
                </dd>
              </div>
              <div>
                <dt className="text-sm font-medium text-slate-500">IP Address</dt>
                <dd className="mt-1 font-mono text-sm text-slate-700">{entry.ip || 'Not recorded'}</dd>
              </div>
            </div>

            <div>
              <dt className="text-sm font-medium text-slate-500">User Agent</dt>
              <dd className="mt-1 font-mono text-xs text-slate-600 break-all">{entry.user_agent || 'Not recorded'}</dd>
            </div>

            {!!entry.old_values && Object.keys(entry.old_values as Record<string, unknown>).length > 0 && (
              <div>
                <dt className="text-sm font-medium text-slate-500">Previous Values</dt>
                <dd className="mt-2">
                  <pre className="rounded-lg bg-slate-50 p-4 text-xs text-slate-700 overflow-x-auto max-h-64">{formatJson(entry.old_values)}</pre>
                </dd>
              </div>
            )}

            {!!entry.new_values && Object.keys(entry.new_values as Record<string, unknown>).length > 0 && (
              <div>
                <dt className="text-sm font-medium text-slate-500">New Values</dt>
                <dd className="mt-2">
                  <pre className="rounded-lg bg-slate-50 p-4 text-xs text-slate-700 overflow-x-auto max-h-64">{formatJson(entry.new_values)}</pre>
                </dd>
              </div>
            )}
          </dl>
        </CardBody>
      </Card>

      <div className="text-center text-sm text-slate-500">
        <Link to="/settings/audit-log" className="font-medium text-primary hover:text-primary-hover">
          ← Back to Audit Log
        </Link>
      </div>
    </div>
  );
}
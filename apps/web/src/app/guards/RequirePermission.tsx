import { Navigate } from 'react-router-dom';
import { useAuth } from '../../lib/auth';
import type { PermissionKey } from '@hsms/shared';

interface Props {
  anyOf: PermissionKey[];
  children: React.ReactNode;
}

export function RequirePermission({ anyOf, children }: Props) {
  const { user, loading } = useAuth();
  if (loading) return <div className="p-6 text-slate-500">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (anyOf.length === 0) return <>{children}</>;
  const allowed = anyOf.some((p) => (user.permissions?.[p]?.length ?? 0) > 0);
  if (!allowed) return <Navigate to="/" replace />;
  return <>{children}</>;
}

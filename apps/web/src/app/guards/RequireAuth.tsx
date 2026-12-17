import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  if (loading) return <div className="p-6 text-slate-500">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  // temporary/reset passwords must be replaced before using the system (also enforced by the API)
  if (user.must_change_password && pathname !== '/change-password')
    return <Navigate to="/change-password" replace />;
  return <>{children}</>;
}

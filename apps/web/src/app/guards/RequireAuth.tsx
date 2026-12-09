import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../lib/auth';

interface RequireAuthProps {
  children: React.ReactNode;
}

/**
 * Route guard: requires a signed-in user. Redirects to /login when unauthenticated,
 * and to /change-password when the user must rotate their password.
 * The API is the real authorization guard; this is a UX convenience only.
 */
export function RequireAuth({ children }: RequireAuthProps) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();

  if (loading) return <div className="p-6 text-slate-500">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.must_change_password && pathname !== '/change-password')
    return <Navigate to="/change-password" replace />;
  return <>{children}</>;
}

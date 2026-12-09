import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './lib/auth';
import { RequireAuth } from './app/guards/RequireAuth';
import { resolveShell } from './experiences/registry';
import Login from './app/auth/Login';
import ForgotPassword from './app/auth/ForgotPassword';
import ResetPassword from './app/auth/ResetPassword';
import ChangePassword from './app/auth/ChangePassword';
import Dashboard from './families/console/pages/Dashboard';
import MobileShell from './shells/MobileShell';
import ParentHome from './families/family/pages/ParentHome';
import NotFound from './app/NotFound';

/**
 * After login, send the user to their role-specific home shell.
 * Staff (app shell) and parents/learners (mobile shell) land on different layouts.
 */
export default function App() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // On login success or auth state change, route to the correct home shell.
  if (user && !loading) {
    const shell = resolveShell(user.roles);
    const isOnAuthRoute = ['/login', '/forgot-password', '/reset-password'].includes(pathname);
    if (isOnAuthRoute) {
      const home = shell === 'mobile' ? '/family' : '/';
      navigate(home, { replace: true });
    }
  }

  if (loading) {
    return <div className="p-6 text-slate-500">Loading…</div>;
  }

  const shell = resolveShell(user?.roles ?? []);

  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route
        path="/change-password"
        element={
          <RequireAuth>
            <ChangePassword />
          </RequireAuth>
        }
      />
      {shell === 'mobile' ? (
        <Route element={<RequireAuth><MobileShell /></RequireAuth>}>
          <Route index element={<ParentHome />} />
        </Route>
      ) : (
        <Route element={<RequireAuth><Dashboard /></RequireAuth>}>
          <Route path="*" element={<NotFound />} />
        </Route>
      )}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

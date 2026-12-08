import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import AppShell from './layout/AppShell';
import { useAuth } from './lib/auth';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import ChangePassword from './pages/ChangePassword';
import Dashboard from './pages/Dashboard';
import Learners from './pages/Learners';
import CoreModulesPage from './pages/CoreModules';
import UsersPage from './pages/Users';
import RolesPage from './pages/Roles';
import AuditLogPage from './pages/AuditLog';
import AuditLogDetail from './pages/AuditLogDetail';
import ComingSoon from './pages/ComingSoon';
import NotFound from './pages/NotFound';

function RequireAuth({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  if (loading) return <div className="p-6 text-slate-500">Loading…</div>;
  if (!user) return <Navigate to="/login" replace />;
  if (user.must_change_password && pathname !== '/change-password')
    return <Navigate to="/change-password" replace />;
  return <>{children}</>;
}

const IMPLEMENTED = new Set([
  '/students',
  '/admissions',
  '/assignments',
  '/calendar',
  '/curriculum',
  '/documents',
  '/guardians',
  '/houses',
  '/report-forms',
  '/settings/users',
  '/settings/roles',
  '/settings/audit-log',
]);

export default function App() {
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
      <Route
        element={
          <RequireAuth>
            <AppShell />
          </RequireAuth>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="students" element={<Learners />} />
        <Route path="admissions" element={<CoreModulesPage module="admissions" />} />
        <Route path="assignments" element={<CoreModulesPage module="assignments" />} />
        <Route path="calendar" element={<CoreModulesPage module="calendar" />} />
        <Route path="curriculum" element={<CoreModulesPage module="curriculum" />} />
        <Route path="documents" element={<CoreModulesPage module="documents" />} />
        <Route path="guardians" element={<CoreModulesPage module="guardians" />} />
        <Route path="houses" element={<CoreModulesPage module="houses" />} />
        <Route path="report-forms" element={<CoreModulesPage module="report-forms" />} />
        <Route path="settings/users" element={<UsersPage />} />
        <Route path="settings/roles" element={<RolesPage />} />
        <Route path="settings/audit-log" element={<AuditLogPage />} />
        <Route path="settings/audit-log/:id" element={<AuditLogDetail />} />
        {Array.from(new Set([...IMPLEMENTED, '/'])).map((path) => path)}
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
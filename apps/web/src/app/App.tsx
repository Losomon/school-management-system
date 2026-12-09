import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from '../shells/AppShell';
import { RequireAuth } from './guards/RequireAuth';
import { NAV } from '../experiences/nav';
import AuditLogPage from '../families/console/pages/AuditLog';
import ChangePassword from './auth/ChangePassword';
import ComingSoon from './pages/ComingSoon';
import Dashboard from './pages/Dashboard';
import ForgotPassword from './auth/ForgotPassword';
import Login from './auth/Login';
import ResetPassword from './auth/ResetPassword';
import RolesPage from '../families/console/pages/Roles';
import UsersPage from '../families/console/pages/Users';

const IMPLEMENTED = new Set(['/settings/users', '/settings/roles', '/settings/audit-log']);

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
        <Route path="/settings/users" element={<UsersPage />} />
        <Route path="/settings/roles" element={<RolesPage />} />
        <Route path="/settings/audit-log" element={<AuditLogPage />} />
        {NAV.filter((n) => n.to !== '/' && !IMPLEMENTED.has(n.to)).map((n) => (
          <Route key={n.to} path={n.to} element={<ComingSoon title={n.label} />} />
        ))}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

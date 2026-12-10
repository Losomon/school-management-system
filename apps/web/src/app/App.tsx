import { Navigate, Route, Routes } from 'react-router-dom';
import AppShell from '../shells/AppShell';
import { RequireAuth } from './guards/RequireAuth';
import { RequirePermission } from './guards/RequirePermission';
import { NAV } from '../experiences/nav';
import { resolveExperience } from '../experiences/registry';
import { useAuth } from '../lib/auth';
import { AcademicProvider } from '../families/academic/store';
import AuditLogPage from '../families/console/pages/AuditLog';
import AcademicHome from '../families/academic/pages/AcademicHome';
import Assessments from '../families/academic/pages/Assessments';
import Attendance from '../families/academic/pages/Attendance';
import EntryGrid from '../families/academic/pages/EntryGrid';
import LearnerProfile from '../families/academic/pages/LearnerProfile';
import Learners from '../families/academic/pages/Learners';
import Progress from '../families/academic/pages/Progress';
import ReportForms from '../families/academic/pages/ReportForms';
import ReviewQueue from '../families/academic/pages/ReviewQueue';
import Setup from '../families/academic/pages/Setup';
import Timetable from '../families/academic/pages/Timetable';
import ChangePassword from './auth/ChangePassword';
import ComingSoon from './pages/ComingSoon';
import Dashboard from './pages/Dashboard';
import ForgotPassword from './auth/ForgotPassword';
import Login from './auth/Login';
import ResetPassword from './auth/ResetPassword';
import RolesPage from '../families/console/pages/Roles';
import UsersPage from '../families/console/pages/Users';

const IMPLEMENTED = new Set([
  '/',
  '/learners',
  '/academics',
  '/academics/assessments',
  '/academics/attendance',
  '/academics/progress',
  '/academics/report-forms',
  '/academics/review',
  '/academics/setup',
  '/academics/timetable',
  '/settings/users',
  '/settings/roles',
  '/settings/audit-log',
]);

/** Academic-family users land on the Academic Workspace home, not the generic dashboard. */
function IndexRoute() {
  const { user } = useAuth();
  const exp = user ? resolveExperience(user.roles) : null;
  if (exp && exp.family === 'academic') return <Navigate to="/academics" replace />;
  return <Dashboard />;
}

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
            <AcademicProvider>
              <AppShell />
            </AcademicProvider>
          </RequireAuth>
        }
      >
        <Route index element={<IndexRoute />} />

        {/* ---- Academic Workspace (Teacher / Class Teacher / HOD / Academic Admin) ---- */}
        <Route path="/academics" element={<AcademicHome />} />
        <Route path="/academics/assessments" element={<Assessments />} />
        <Route path="/academics/assessments/:id/entry" element={<EntryGrid />} />
        <Route path="/academics/review" element={<ReviewQueue />} />
        <Route path="/academics/attendance" element={<Attendance />} />
        <Route path="/academics/learners" element={<Learners />} />
        <Route path="/academics/learners/:id" element={<LearnerProfile />} />
        <Route path="/learners" element={<Learners />} />
        <Route path="/learners/:id" element={<LearnerProfile />} />
        <Route path="/academics/progress" element={<Progress />} />
        <Route path="/academics/report-forms" element={<ReportForms />} />
        <Route path="/academics/setup" element={<Setup />} />
        <Route path="/academics/timetable" element={<Timetable />} />

        {/* Legacy top-level bookmarks from the flat nav */}
        <Route path="/assessment" element={<Navigate to="/academics/assessments" replace />} />
        <Route path="/attendance" element={<Navigate to="/academics/attendance" replace />} />
        <Route path="/report-forms" element={<Navigate to="/academics/report-forms" replace />} />
        <Route path="/timetable" element={<Navigate to="/academics/timetable" replace />} />

        <Route path="/settings/users" element={<RequirePermission anyOf={['users.view']}><UsersPage /></RequirePermission>} />
        <Route path="/settings/roles" element={<RequirePermission anyOf={['roles.view']}><RolesPage /></RequirePermission>} />
        <Route path="/settings/audit-log" element={<RequirePermission anyOf={['audit_logs.view']}><AuditLogPage /></RequirePermission>} />
        {NAV.filter((n) => n.to !== '/' && !IMPLEMENTED.has(n.to)).map((n) => (
          <Route key={n.to} path={n.to} element={<ComingSoon title={n.label} />} />
        ))}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

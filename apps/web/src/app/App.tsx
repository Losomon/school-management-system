import { Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { SkeletonRows } from '../design-system/components/Skeleton';
import { useExperience } from '../experiences/ExperienceProvider';
import AppShell from '../shells/AppShell';
import MobileShell from '../shells/MobileShell';
import ChangePassword from './auth/ChangePassword';
import ForgotPassword from './auth/ForgotPassword';
import Login from './auth/Login';
import PreviewPage from './auth/PreviewPage';
import ResetPassword from './auth/ResetPassword';
import { RequireAuth } from './guards/RequireAuth';
import { RequirePermission } from './guards/RequirePermission';
import HomePage from './pages/HomePage';
import { ROUTES } from './routes';

/** Parents and learners get the mobile shell; everyone else gets the staff shell. */
function ShellSwitch() {
  const { experience } = useExperience();
  return experience?.shell === 'mobile' ? <MobileShell /> : <AppShell />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/preview" element={<PreviewPage />} />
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
            <ShellSwitch />
          </RequireAuth>
        }
      >
        <Route index element={<HomePage />} />
        {ROUTES.map(({ path, component: Page, anyOf }) => (
          <Route
            key={path}
            path={path}
            element={
              <RequirePermission anyOf={anyOf}>
                <Suspense fallback={<SkeletonRows />}>
                  <Page />
                </Suspense>
              </RequirePermission>
            }
          />
        ))}
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

import { render } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { RoleId } from '@hsms/shared';
import App from '../app/App';
import { ToastProvider } from '../design-system/components/Toast';
import { ExperienceProvider } from '../experiences/ExperienceProvider';
import { AuthProvider } from '../lib/auth';

/** Mounts the whole app as a sample user of `role` (uses the dev-preview session, no API). */
export function renderApp(role: RoleId, route = '/') {
  sessionStorage.setItem('hsms_preview_role', role);
  return render(
    <MemoryRouter initialEntries={[route]}>
      <AuthProvider>
        <ExperienceProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </ExperienceProvider>
      </AuthProvider>
    </MemoryRouter>,
  );
}

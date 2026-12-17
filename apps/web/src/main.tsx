import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './app/App';
import { ToastProvider } from './design-system/components/Toast';
import { ExperienceProvider } from './experiences/ExperienceProvider';
import { AuthProvider } from './lib/auth';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <ExperienceProvider>
          <ToastProvider>
            <App />
          </ToastProvider>
        </ExperienceProvider>
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
);

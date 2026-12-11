/*
 * Shared site layout — Gospel Victory Academy
 * Header, page transitions, footer. Content integrity: contact details are placeholders
 * pending school confirmation (see docs content notes).
 */

import { Outlet } from 'react-router-dom';
import { Header } from '../components/Header';
import { Footer } from '../components/Footer';
import { Preloader } from '../components/Preloader';
import { PageTransition } from '../components/PageTransition';

export function SiteLayout() {
  return (
    <div className="min-h-screen flex flex-col text-charcoal-900">
      <a href="#main-content" className="skip-link">Skip to main content</a>
      <Preloader>
        <Header />
        <main id="main-content" className="flex-1 relative" tabIndex={-1}>
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
        <Footer />
      </Preloader>
    </div>
  );
}

export default SiteLayout;

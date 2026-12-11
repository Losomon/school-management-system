/*
 * Shared site layout — Gospel Victory Academy
 * Header, page transitions, footer. Content integrity: contact details are placeholders
 * pending school confirmation (see docs content notes).
 */

import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Footer } from './Footer';
import { Preloader } from './Preloader';
import { PageTransition } from './PageTransition';

export function SiteLayout() {
  return (
    <div className="min-h-screen flex flex-col text-charcoal-900">
      <Preloader>
        <Header />
        <main className="flex-1 relative">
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

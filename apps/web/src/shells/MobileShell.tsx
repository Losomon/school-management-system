import { NavLink, Outlet, Link } from 'react-router-dom';
import { visibleMobileNav } from '../experiences/nav';
import { useAuth } from '../lib/auth';

/** Parent and learner shell: top bar + bottom tab bar, sized for one-handed use at 360 px. */
export default function MobileShell() {
  const { user, logout, isPreview } = useAuth();
  const items = visibleMobileNav(user?.permissions ?? {});
  return (
    <div className="mx-auto flex min-h-screen max-w-xl flex-col bg-canvas">
      <a
        href="#main"
        className="sr-only z-50 rounded bg-white p-2 focus:not-sr-only focus:fixed focus:left-2 focus:top-2"
      >
        Skip to main content
      </a>
      {isPreview && (
        <div role="note" className="bg-amber-100 px-3 py-1 text-center text-xs text-amber-900">
          Preview mode: sample data.{' '}
          <Link to="/preview" className="font-semibold underline">
            Switch role
          </Link>
        </div>
      )}
      <header className="flex items-center justify-between border-b border-line bg-surface px-4 py-3">
        <span className="font-semibold text-brand-800">School</span>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-ink-600">{user?.name}</span>
          <button className="min-h-11 px-2 text-brand-700" onClick={() => void logout()}>
            Sign out
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1} className="flex-1 p-4 pb-24 outline-none">
        <Outlet />
      </main>
      <nav
        aria-label="Main"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
        className="fixed inset-x-0 bottom-0 z-20 mx-auto grid max-w-xl border-t border-line bg-surface"
      >
        {items.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === '/'}
            className={({ isActive }) =>
              `flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs focus-visible:outline-2 focus-visible:outline-brand-600 ${
                isActive ? 'font-semibold text-brand-700' : 'text-ink-600'
              }`
            }
          >
            <span aria-hidden="true" className="text-lg leading-none">
              {n.icon}
            </span>
            {n.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}

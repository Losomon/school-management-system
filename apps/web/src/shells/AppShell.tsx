import { LogOut, Menu, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useExperience } from '../experiences/ExperienceProvider';
import { visibleNav } from '../experiences/nav';
import { useAuth } from '../lib/auth';

/**
 * Staff shell: skip link, labelled landmarks, role-filtered sidebar, mobile drawer, "View as" switcher
 * for people whose roles span several families, and a preview banner when running with sample users.
 */
export default function AppShell() {
  const { user, logout, isPreview } = useAuth();
  const { experience, available, needsSwitcher, switchTo } = useExperience();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const main = useRef<HTMLElement>(null);
  const items = visibleNav(user?.permissions ?? {});

  // close the drawer and move focus to the page on navigation (keyboard and screen-reader friendly)
  useEffect(() => {
    setOpen(false);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  const nav = (
    <nav aria-label="Main" className="flex flex-col gap-1 p-3">
      {items.map((i) => (
        <NavLink
          key={i.to}
          to={i.to}
          end={i.to === '/'}
          className={({ isActive }) =>
            `min-h-10 rounded-md px-3 py-2 text-sm focus-visible:outline-2 focus-visible:outline-brand-600 ${
              isActive
                ? 'bg-brand-50 font-semibold text-brand-800'
                : 'text-ink-700 hover:bg-slate-100'
            }`
          }
        >
          {i.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    <div className="min-h-screen md:flex">
      <a
        href="#main"
        className="sr-only z-50 rounded bg-white p-2 focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:shadow"
      >
        Skip to main content
      </a>

      <aside
        aria-label="Sidebar"
        className="hidden w-60 shrink-0 border-r border-line bg-surface md:block"
      >
        <div className="px-4 py-4 text-lg font-semibold text-brand-800">School System</div>
        {nav}
      </aside>

      {open && (
        <div className="fixed inset-0 z-30 bg-black/30 md:hidden" onClick={() => setOpen(false)}>
          <aside
            aria-label="Menu"
            className="h-full w-64 bg-surface shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-4 py-3">
              <span className="font-semibold text-brand-800">School System</span>
              <button
                aria-label="Close menu"
                className="min-h-10 min-w-10"
                onClick={() => setOpen(false)}
              >
                <X size={20} />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        {isPreview && (
          <div role="note" className="bg-amber-100 px-4 py-1 text-center text-xs text-amber-900">
            Preview mode: sample data, no real records.{' '}
            <Link to="/preview" className="font-semibold underline">
              Switch role
            </Link>
          </div>
        )}
        <header className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-4 py-2">
          <button
            className="min-h-10 min-w-10 md:hidden"
            aria-label="Open menu"
            aria-expanded={open}
            onClick={() => setOpen(true)}
          >
            <Menu size={22} />
          </button>
          <div className="min-w-0 flex-1 text-sm text-ink-600">
            <span className="font-medium text-ink-900">{user?.name}</span>
            {experience && <span> · {experience.label}</span>}
          </div>
          {needsSwitcher && (
            <label className="flex items-center gap-1 text-xs text-ink-600">
              View as
              <select
                className="min-h-9 rounded-md border border-slate-300 bg-white px-2 text-sm text-ink-900"
                value={experience?.id}
                onChange={(e) => switchTo(e.target.value)}
              >
                {available.map((e) => (
                  <option key={e.id} value={e.id}>
                    {e.label}
                  </option>
                ))}
              </select>
            </label>
          )}
          {!isPreview && (
            <Link
              to="/change-password"
              className="min-h-10 rounded-md px-2 py-2 text-sm text-ink-700 hover:bg-slate-100"
            >
              Change password
            </Link>
          )}
          <button
            onClick={() => void logout()}
            className="flex min-h-10 items-center gap-1 rounded-md px-2 text-sm text-ink-700 hover:bg-slate-100"
          >
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </header>
        <main id="main" ref={main} tabIndex={-1} className="flex-1 p-4 outline-none md:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

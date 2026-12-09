import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../lib/auth';

const bottomTabs = [
  { label: 'Home', to: '/family' },
  { label: 'Children', to: '/family/children' },
  { label: 'Fees', to: '/family/fees' },
  { label: 'Messages', to: '/family/messages' },
];

export default function MobileShell() {
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="min-h-screen bg-background text-slate-900">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-border bg-white/80 backdrop-blur-sm px-4 py-3 shadow-sm">
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
          aria-label="Open menu"
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <line x1="3" y1="12" x2="21" y2="12" /><line x1="3" y1="6" x2="21" y2="6" /><line x1="3" y1="18" x2="21" y2="18" />
          </svg>
        </button>
        <div className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-white text-sm font-medium">
            {user?.name?.charAt(0).toUpperCase() || 'P'}
          </div>
          <div className="hidden sm:flex flex-col items-end">
            <p className="text-sm font-medium">{user?.name}</p>
            <p className="text-xs text-slate-500">{user?.roles.join(', ')}</p>
          </div>
        </div>
      </header>

      {menuOpen && (
        <div className="fixed inset-0 z-30 bg-black/40 md:hidden" onClick={() => setMenuOpen(false)} aria-hidden="true" />
      )}
      <aside className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 bg-white border-r border-border w-72 md:hidden ${
        menuOpen ? 'translate-x-0' : '-translate-x-full'
      }`} aria-label="Navigation menu">
        <div className="p-4 space-y-2">
          {bottomTabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3 py-2.5 text-sm rounded-lg transition-colors ${isActive ? 'bg-primary/10 text-primary font-medium' : 'text-slate-600 hover:bg-slate-100'}`
              }
              onClick={() => setMenuOpen(false)}
            >
              <span>{tab.label}</span>
            </NavLink>
          ))}
          <div className="border-t border-border pt-3 mt-2">
            <Link
              to="/change-password"
              className="flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 0 1-9 9m9-9a9 9 0 0 0-9-9" /><path d="M21 12V12" /><path d="M7 3H7" /><path d="M7 3v9" /><path d="M7 12H7" /></svg>
              Sign out
            </Link>
          </div>
        </div>
      </aside>

      <main className="flex-1 p-4">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-white px-4 py-2.5">
        <div className="flex justify-around">
          {bottomTabs.map((tab) => (
            <NavLink
              key={tab.to}
              to={tab.to}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 px-2 py-1.5 text-xs ${isActive ? 'text-primary font-medium' : 'text-slate-500 font-normal'} transition-colors`
              }
              onClick={() => setMenuOpen(false)}
            >
              <span>{tab.label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}

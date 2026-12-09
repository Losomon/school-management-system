import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Bell,
  BookOpen,
  CalendarCheck2,
  CheckCheck,
  ClipboardList,
  CreditCard,
  FileText,
  Gauge,
  GraduationCap,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Settings2,
  ShieldCheck,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { api, apiPage, send } from '../lib/api';
import { visibleNav, type NavItem } from '../experiences/nav';

const ICONS: Record<string, typeof LayoutDashboard> = {
  dashboard: LayoutDashboard,
  learners: Users,
  'academic-home': Gauge,
  assessments: ClipboardList,
  review: Inbox,
  attendance: CalendarCheck2,
  progress: TrendingUp,
  'report-forms': FileText,
  timetable: BookOpen,
  setup: Settings2,
  finance: CreditCard,
  admissions: UserPlus,
  communication: Bell,
  website: GraduationCap,
  users: Users,
  roles: ShieldCheck,
  audit: FileText,
};

interface NotificationRow {
  id: string;
  type: string;
  title: string;
  message: string;
  linkUrl: string | null;
  readAt: string | null;
  createdAt: string;
}

const TITLES: Array<[string, string]> = [
  ['/academics/assessments', 'Assessment entry'],
  ['/academics/review', 'Review queue'],
  ['/academics/attendance', 'Attendance'],
  ['/academics/report-forms', 'Report forms'],
  ['/academics/setup', 'Academic setup'],
  ['/academics/timetable', 'Timetable'],
  ['/academics/progress', 'Progress'],
  ['/academics/assessments', 'Assessments'],
  ['/learners', 'Learners'],
  ['/academics', 'Academic home'],
  ['/settings/users', 'Users'],
  ['/settings/roles', 'Roles'],
  ['/settings/audit-log', 'Audit log'],
  ['/change-password', 'Change password'],
  ['/', 'Dashboard'],
];

function pageTitle(pathname: string): string {
  let best = 'Dashboard';
  let len = -1;
  for (const [route, title] of TITLES) {
    if ((pathname === route || pathname.startsWith(`${route}/`)) && route.length > len) {
      best = title;
      len = route.length;
    }
  }
  return best;
}

export default function AppShell() {
  const { user, logout, can } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [search, setSearch] = useState('');

  const userRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (userRef.current && !userRef.current.contains(e.target as Node)) setUserOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setUserOpen(false);
        setNotifOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  useEffect(() => setMobileOpen(false), [location.pathname]);

  const items = visibleNav(user?.permissions ?? {});

  const notificationsQ = useQuery({
    queryKey: ['shell-notifications'],
    queryFn: () =>
      apiPage<NotificationRow, { unread_count?: number }>(
        '/parent/notifications?page=1&page_size=10',
      ),
    staleTime: 30_000,
  });
  const notifications = notificationsQ.data?.data ?? [];
  const unreadCount = notificationsQ.data?.meta?.unread_count ?? notifications.filter((n) => !n.readAt).length;

  const invalidate = () => void queryClient.invalidateQueries({ queryKey: ['shell-notifications'] });
  const readOne = useMutation({
    mutationFn: (id: string) => api(`/parent/notifications/${id}/read`, send('PATCH')),
    onSuccess: invalidate,
  });
  const readAll = useMutation({
    mutationFn: () => api('/parent/notifications/read-all', send('POST')),
    onSuccess: invalidate,
  });

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = search.trim();
    if (!q) return;
    navigate(`/learners?q=${encodeURIComponent(q)}`);
    setSearch('');
  };

  const renderItems = (list: NavItem[], isCollapsed: boolean) => {
    const groups: Array<{ section?: string; items: NavItem[] }> = [];
    for (const item of list) {
      const last = groups[groups.length - 1];
      if (last && last.section === item.section) last.items.push(item);
      else groups.push({ section: item.section, items: [item] });
    }
    return groups.map((g, gi) => (
      <div key={`${g.section ?? 'main'}-${gi}`} className={gi > 0 ? 'mt-4' : ''}>
        {g.section && !isCollapsed && (
          <p className="px-3 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            {g.section}
          </p>
        )}
        <ul className="space-y-0.5">
          {g.items.map((item) => {
            const Icon = ICONS[item.icon ?? ''] ?? LayoutDashboard;
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.to === '/' || item.to === '/academics'}
                  title={isCollapsed ? item.label : undefined}
                  aria-label={isCollapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors ${
                      isCollapsed ? 'justify-center' : ''
                    } ${
                      isActive
                        ? 'bg-primary font-semibold text-white shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon size={18} className="shrink-0" aria-hidden="true" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </div>
    ));
  };

  const sidebar = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-2.5 border-b border-border px-4 py-4">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-white" aria-hidden="true">
          <GraduationCap size={20} />
        </span>
        {!isCollapsed && (
          <span className="min-w-0">
            <span className="block truncate text-base font-bold leading-tight text-slate-900">HSMS</span>
            <span className="block truncate text-[11px] leading-tight text-slate-500">School Management</span>
          </span>
        )}
      </div>
      <nav className="flex-1 overflow-y-auto p-3" aria-label="Main navigation">
        {renderItems(items, isCollapsed)}
      </nav>
      <div className="border-t border-border p-3">
        <button
          type="button"
          onClick={() => setCollapsed((v) => !v)}
          className="hidden w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 md:flex"
          aria-expanded={!collapsed}
        >
          {collapsed ? <PanelLeftOpen size={18} aria-hidden="true" /> : <PanelLeftClose size={18} aria-hidden="true" />}
          {!collapsed && <span>Collapse sidebar</span>}
        </button>
        <p className={`px-3 pt-2 text-[11px] leading-snug text-slate-400 ${collapsed ? 'hidden' : ''}`}>
          Menu visibility follows your permissions. The API still enforces every action.
        </p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background md:flex">
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 border-r border-border bg-white transition-[width] md:block ${
          collapsed ? 'w-[4.5rem]' : 'w-64'
        }`}
        aria-label="Sidebar"
      >
        {sidebar(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setMobileOpen(false)}>
          <aside
            className="h-full w-72 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
            aria-label="Mobile navigation"
          >
            {sidebar(false)}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur">
          <div className="flex items-center gap-2 px-4 py-3 md:px-6">
            <button
              type="button"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 md:hidden"
              aria-label="Open menu"
              onClick={() => setMobileOpen(true)}
            >
              <Menu size={22} aria-hidden="true" />
            </button>

            <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-1.5 text-sm sm:flex">
              <Link to="/" className="text-slate-500 hover:text-slate-800">Home</Link>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span aria-current="page" className="truncate font-semibold text-slate-900">
                {pageTitle(location.pathname)}
              </span>
              {user?.roles?.length ? (
                <span className="ml-2 hidden rounded-full bg-secondary/10 px-2 py-0.5 text-[11px] font-semibold text-secondary lg:inline">
                  {user.roles.join(', ')}
                </span>
              ) : null}
            </nav>

            <form onSubmit={submitSearch} className="relative ml-auto w-full max-w-xs flex-1 sm:max-w-sm" role="search">
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <label htmlFor="shell-search" className="sr-only">Search learners by name or admission number</label>
              <input
                id="shell-search"
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={can('students.view') ? 'Search learners…' : 'Learner search needs students.view'}
                disabled={!can('students.view')}
                className="input pl-9 disabled:opacity-60"
              />
            </form>

            <div className="relative" ref={notifRef}>
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-expanded={notifOpen}
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
                className="relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
              >
                <Bell size={20} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-xl border border-border bg-white shadow-xl" role="dialog" aria-label="Notifications">
                  <div className="flex items-center justify-between border-b border-border px-4 py-3">
                    <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
                    <button
                      type="button"
                      onClick={() => readAll.mutate()}
                      disabled={unreadCount === 0 || readAll.isPending}
                      className="flex items-center gap-1 text-xs font-medium text-primary disabled:opacity-50"
                    >
                      <CheckCheck size={14} aria-hidden="true" /> Mark all read
                    </button>
                  </div>
                  <div className="max-h-80 overflow-y-auto">
                    {notificationsQ.isLoading ? (
                      <p className="p-4 text-sm text-slate-500" role="status">Loading notifications…</p>
                    ) : notificationsQ.isError ? (
                      <p className="p-4 text-sm text-slate-600">
                        Notifications could not be loaded. They are fetched from{' '}
                        <code>GET /parent/notifications</code> for your user.
                      </p>
                    ) : notifications.length === 0 ? (
                      <p className="p-4 text-sm text-slate-600">No notifications yet. New messages sent to you will appear here.</p>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            if (!n.readAt) readOne.mutate(n.id);
                            setNotifOpen(false);
                            if (n.linkUrl) navigate(n.linkUrl);
                          }}
                          className={`block w-full border-b border-slate-100 px-4 py-3 text-left hover:bg-slate-50 ${n.readAt ? '' : 'bg-primary/5'}`}
                        >
                          <span className="flex items-center gap-2">
                            <span className={`h-2 w-2 shrink-0 rounded-full ${n.readAt ? 'bg-slate-300' : 'bg-secondary'}`} aria-hidden="true" />
                            <span className="truncate text-sm font-semibold text-slate-900">{n.title}</span>
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-slate-600">{n.message}</span>
                          <span className="mt-0.5 block text-[11px] text-slate-400">
                            {new Date(n.createdAt).toLocaleString('en-KE')}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="relative" ref={userRef}>
              <button
                type="button"
                onClick={() => setUserOpen((v) => !v)}
                aria-expanded={userOpen}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-100"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-white" aria-hidden="true">
                  {(user?.name ?? 'U').charAt(0).toUpperCase()}
                </span>
                <span className="hidden max-w-40 text-left lg:block">
                  <span className="block truncate text-sm font-semibold leading-tight text-slate-900">{user?.name}</span>
                  <span className="block truncate text-[11px] leading-tight text-slate-500">{user?.roles.join(', ')}</span>
                </span>
              </button>
              {userOpen && (
                <div className="absolute right-0 top-full mt-2 w-60 overflow-hidden rounded-xl border border-border bg-white shadow-xl" role="menu">
                  <div className="border-b border-border px-4 py-3">
                    <p className="truncate text-sm font-semibold text-slate-900">{user?.name}</p>
                    <p className="truncate text-xs text-slate-500">{user?.email || user?.phone || ''}</p>
                    <p className="mt-1 text-xs text-slate-500">{user?.roles.join(', ')}</p>
                  </div>
                  <div className="py-1">
                    <Link to="/change-password" role="menuitem" className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-50" onClick={() => setUserOpen(false)}>
                      Change password
                    </Link>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => void logout()}
                      className="flex w-full items-center gap-2 px-4 py-2 text-sm text-danger hover:bg-red-50"
                    >
                      <LogOut size={15} aria-hidden="true" /> Sign out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 md:p-6">
          <Outlet />
        </main>

        <footer className="border-t border-border bg-white px-4 py-3 text-center text-xs text-slate-500">
          HSMS — High School Management System · Frontend visibility is not a security boundary; the API enforces permissions.
        </footer>
      </div>
    </div>
  );
}

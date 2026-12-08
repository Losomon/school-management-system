import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { visibleNav, getNavItemIcon, type NavItem } from './nav';
import {
  Menu,
  X,
  ChevronRight,
  ChevronLeft,
  Bell,
  Search,
  User,
  Settings,
  LogOut,
  ChevronDown,
  Globe,
  Shield,
  LayoutDashboard,
  HelpCircle,
  Moon,
  Sun,
} from 'lucide-react';

interface UserMenuItem {
  label: string;
  icon: React.ReactNode;
  onClick?: () => void;
  href?: string;
  danger?: boolean;
}

export default function AppShell() {
  const { user, logout, reloadUser } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const items = visibleNav(user?.permissions ?? {});
  const sidebarRef = useRef<HTMLAsideElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notificationsRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (notificationsRef.current && !notificationsRef.current.contains(e.target as Node)) {
        setNotificationsOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setUserMenuOpen(false);
        setNotificationsOpen(false);
        setSearchOpen(false);
        if (sidebarOpen) setSidebarOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen]);

  const userMenuItems: UserMenuItem[] = [
    { label: 'Profile', icon: <User size={16} />, href: '/profile' },
    { label: 'Settings', icon: <Settings size={16} />, href: '/settings/profile' },
    { label: 'Change Password', icon: <Shield size={16} />, href: '/change-password' },
    { label: 'Sign out', icon: <LogOut size={16} />, onClick: () => void logout(), danger: true },
  ];

  const notifications = [
    { id: '1', title: 'New admission application', message: 'John Doe applied for Grade 7', time: '2 min ago', unread: true, href: '/admissions/applications/1' },
    { id: '2', title: 'Payment received', message: 'KSh 15,000 from Jane Smith', time: '1 hour ago', unread: true, href: '/finance/payments/2' },
    { id: '3', title: 'Report forms ready', message: 'Term 2 reports for Grade 10A', time: '3 hours ago', unread: false, href: '/assessment/report-forms' },
    { id: '4', title: 'System maintenance', message: 'Scheduled for tonight 10 PM - 12 AM', time: 'Yesterday', unread: false, href: '/settings/backups' },
  ];

  const unreadCount = notifications.filter((n) => n.unread).length;

  const renderNavItem = (item: NavItem, depth = 0): React.ReactNode => {
    const hasChildren = item.children && item.children.length > 0;
    const isActive = location.pathname === item.to || (hasChildren && location.pathname.startsWith(item.to + '/'));
    const [expanded, setExpanded] = useState(isActive);

    if (depth > 0) {
      return (
        <NavLink
          to={item.to}
          className={`flex items-center gap-2 px-3 py-2 text-sm rounded-lg transition-colors ${
            isActive
              ? 'bg-primary/10 text-primary font-medium'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          onClick={() => setSidebarOpen(false)}
        >
          {item.icon && !sidebarCollapsed && <span className="flex-shrink-0">{item.icon}</span>}
          <span className={sidebarCollapsed ? 'hidden' : 'flex-1 truncate'}>{item.label}</span>
        </NavLink>
      );
    }

    return (
      <div className="group">
        <button
          type="button"
          onClick={hasChildren ? () => setExpanded(!expanded) : () => setSidebarOpen(false)}
          className={`w-full flex items-center gap-2 px-3 py-2.5 text-sm rounded-lg transition-colors ${
            isActive || expanded
              ? 'bg-primary/10 text-primary font-medium'
              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
          }`}
          aria-expanded={hasChildren ? expanded : undefined}
        >
          {item.icon && <span className="flex-shrink-0">{item.icon}</span>}
          {!sidebarCollapsed && <span className="flex-1 truncate">{item.label}</span>}
          {hasChildren && !sidebarCollapsed && (
            <ChevronRight
              size={16}
              className={`flex-shrink-0 transition-transform ${expanded ? 'rotate-90' : ''}`}
              aria-hidden="true"
            />
          )}
        </button>
        {hasChildren && expanded && !sidebarCollapsed && (
          <div className="mt-1 ml-10 space-y-1 border-l border-slate-200 pl-3">
            {item.children!.map((child) => renderNavItem(child, depth + 1))}
          </div>
        )}
      </div>
    );
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchOpen(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/40 md:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        className={`fixed inset-y-0 left-0 z-40 transform transition-transform duration-300 ease-in-out bg-white border-r border-border ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } md:relative md:translate-x-0 ${sidebarCollapsed ? 'w-16' : 'w-64'}`}
        aria-label="Main navigation"
      >
        <div className="flex h-full flex-col">
          {/* Logo & Brand */}
          <div className="flex h-16 items-center justify-between border-b border-border px-4">
            <Link to="/" className="flex items-center gap-2" aria-label="HSMS Home">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-white">
                <Shield size={20} aria-hidden="true" />
              </div>
              {!sidebarCollapsed && (
                <span className="font-semibold text-lg text-slate-900">HSMS</span>
              )}
            </Link>
            {!sidebarCollapsed && (
              <button
                type="button"
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              >
                {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
              </button>
            )}
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Main menu">
            {items.map((item) => renderNavItem(item))}
          </nav>

          {/* Footer */}
          <div className="border-t border-border p-3">
            {!sidebarCollapsed && (
              <Link
                to="/settings"
                className="flex items-center gap-2 px-3 py-2 text-sm text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg transition-colors"
              >
                <Settings size={18} aria-hidden="true" />
                <span>Settings</span>
              </Link>
            )}
            {sidebarCollapsed && (
              <Link
                to="/settings"
                className="flex h-10 w-10 mx-auto items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
                title="Settings"
              >
                <Settings size={18} aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col md:pl-0">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-border bg-white/80 backdrop-blur-sm px-4 py-3 shadow-sm">
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Open menu"
          >
            <Menu size={22} aria-hidden="true" />
          </button>

          {/* Sidebar Toggle (Desktop) */}
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="hidden md:flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
          </button>

          {/* Global Search */}
          <div className="relative flex-1 max-w-md">
            <form onSubmit={handleGlobalSearch} ref={searchRef}>
              <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setSearchOpen(true)}
                placeholder="Search students, staff, records… (⌘K)"
                className="w-full h-10 rounded-lg border border-slate-200 bg-slate-50 pl-10 pr-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-primary focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors"
                aria-label="Global search"
                autoComplete="off"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                  aria-label="Clear search"
                >
                  <X size={18} aria-hidden="true" />
                </button>
              )}
            </form>
            {searchOpen && searchQuery && (
              <div className="absolute left-0 right-0 top-full mt-2 rounded-lg border border-slate-200 bg-white shadow-lg overflow-hidden">
                <div className="p-3 text-xs text-slate-500">Press Enter to search for "{searchQuery}"</div>
              </div>
            )}
          </div>

          {/* Desktop Actions */}
          <div className="hidden md:flex md:items-center md:gap-2">
            {/* Notifications */}
            <div className="relative" ref={notificationsRef}>
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="relative flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label={`Notifications${unreadCount > 0 ? `, ${unreadCount} unread` : ''}`}
                aria-expanded={notificationsOpen}
              >
                <Bell size={20} aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-danger text-[10px] font-bold text-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 top-full mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden">
                  <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
                    <h3 className="font-semibold text-slate-900">Notifications</h3>
                    <button
                      type="button"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-slate-400 hover:text-slate-600"
                      aria-label="Close notifications"
                    >
                      <X size={18} aria-hidden="true" />
                    </button>
                  </div>
                  <div className="max-h-96 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-500">No notifications</div>
                    ) : (
                      notifications.map((notification) => (
                        <a
                          key={notification.id}
                          href={notification.href}
                          className={`flex items-start gap-3 p-4 border-b border-slate-100 hover:bg-slate-50 transition-colors ${notification.unread ? 'bg-blue-50/50' : ''}`}
                        >
                          <div className="flex-shrink-0 mt-0.5 h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
                          <div className="flex-1 min-w-0">
                            <p className={`text-sm font-medium ${notification.unread ? 'text-slate-900' : 'text-slate-700'}`}>
                              {notification.title}
                            </p>
                            <p className="mt-0.5 text-sm text-slate-500 truncate">{notification.message}</p>
                            <p className="mt-1 text-xs text-slate-400">{notification.time}</p>
                          </div>
                        </a>
                      ))
                    )}
                  </div>
                  <div className="border-t border-slate-200 px-4 py-3">
                    <a href="/notifications" className="text-sm font-medium text-primary hover:text-primary-hover">
                      View all notifications
                    </a>
                  </div>
                </div>
              )}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
            </button>

            {/* User Menu */}
            <div className="relative" ref={userMenuRef}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                aria-label="User menu"
                aria-expanded={userMenuOpen}
              >
                {user?.photoUrl ? (
                  <img src={user.photoUrl} alt="" className="h-8 w-8 rounded-full object-cover" />
                ) : (
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary font-medium">
                    {user?.name?.charAt(0).toUpperCase() || 'U'}
                  </div>
                )}
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden animate-scale-in">
                  <div className="p-3 border-b border-slate-200">
                    <p className="font-medium text-slate-900 truncate">{user?.name}</p>
                    <p className="text-xs text-slate-500 truncate">{user?.email || user?.phone}</p>
                    <p className="mt-1 text-xs text-slate-500">{user?.roles.join(', ')}</p>
                  </div>
                  <nav className="py-1">
                    {userMenuItems.map((item, index) => (
                      <a
                        key={index}
                        href={item.href}
                        onClick={item.onClick}
                        className={`flex items-center gap-2 px-3 py-2 text-sm transition-colors ${item.danger ? 'text-red-600 hover:bg-red-50' : 'text-slate-700 hover:bg-slate-100'}`}
                      >
                        <span className="flex-shrink-0">{item.icon}</span>
                        {item.label}
                      </a>
                    ))}
                  </nav>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Breadcrumbs & Page Header */}
        <div className="border-b border-border bg-white px-4 py-3 md:py-4">
          <nav className="mb-2 flex items-center gap-1 text-sm" aria-label="Breadcrumb">
            <Link to="/" className="text-slate-500 hover:text-slate-700">
              <LayoutDashboard size={16} aria-hidden="true" />
            </Link>
            <ChevronRight size={14} className="text-slate-300" aria-hidden="true" />
            <span className="text-slate-700 font-medium">{getPageTitle(location.pathname)}</span>
          </nav>
        </div>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-6">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="border-t border-border bg-white px-4 py-3 text-center text-xs text-slate-500">
          <p>HSMS — High School Management System © 2026</p>
        </footer>
      </div>
    </div>
  );
}

function getPageTitle(pathname: string): string {
  const routeTitles: Record<string, string> = {
    '/': 'Dashboard',
    '/students': 'Students',
    '/students/admissions': 'Admissions',
    '/students/transfers': 'Transfers',
    '/students/graduated': 'Graduated Students',
    '/students/promotion': 'Promotion',
    '/staff': 'Staff',
    '/staff/teachers': 'Teachers',
    '/staff/departments': 'Departments',
    '/academics': 'Academics',
    '/academics/years-terms': 'Years & Terms',
    '/academics/grades-streams': 'Grades & Streams',
    '/academics/pathways': 'Pathways',
    '/academics/subjects': 'Subjects',
    '/academics/class-allocation': 'Class Allocation',
    '/assessment': 'Assessment',
    '/assessment/plan': 'Assessment Plan',
    '/assessment/record': 'Record Assessment',
    '/assessment/review': 'Review Queue',
    '/assessment/progress': 'Progress',
    '/assessment/report-forms': 'Report Forms',
    '/admissions': 'Admissions',
    '/admissions/applications': 'Applications',
    '/admissions/intakes': 'Intakes',
    '/website': 'Website',
    '/website/pages': 'Pages',
    '/website/news': 'News',
    '/website/gallery': 'Gallery',
    '/website/contact': 'Contact Inbox',
    '/expenses': 'Expenses',
    '/expenses/list': 'Expenses List',
    '/expenses/budgets': 'Budgets',
    '/expenses/petty-cash': 'Petty Cash',
    '/attendance': 'Attendance',
    '/timetable': 'Timetable',
    '/assignments': 'Assignments',
    '/finance': 'Finance',
    '/finance/fee-structures': 'Fee Structures',
    '/finance/invoices': 'Invoices',
    '/finance/payments': 'Payments',
    '/finance/accounts': 'Student Accounts',
    '/finance/arrears': 'Arrears',
    '/finance/waivers': 'Waivers',
    '/boarding': 'Boarding',
    '/boarding/dormitories': 'Dormitories',
    '/boarding/allocation': 'Allocation',
    '/boarding/roll-call': 'Roll Call',
    '/boarding/exeats': 'Exeats',
    '/houses': 'Houses',
    '/discipline': 'Discipline',
    '/medical': 'Medical',
    '/library': 'Library',
    '/transport': 'Transport',
    '/inventory': 'Inventory',
    '/communication': 'Communication',
    '/communication/announcements': 'Announcements',
    '/communication/messages': 'Messages',
    '/communication/notifications': 'Notification Log',
    '/calendar': 'Calendar',
    '/reports': 'Reports',
    '/reports/students': 'Student Reports',
    '/reports/enrolment': 'Enrolment Reports',
    '/reports/academic': 'Academic Reports',
    '/reports/attendance': 'Attendance Reports',
    '/reports/finance': 'Finance Reports',
    '/reports/staff': 'Staff Reports',
    '/settings': 'Settings',
    '/settings/school': 'School Profile',
    '/settings/grading': 'Grading',
    '/settings/users': 'Users',
    '/settings/roles': 'Roles & Permissions',
    '/settings/audit-log': 'Audit Log',
    '/settings/backups': 'Backups',
    '/profile': 'Profile',
    '/settings/profile': 'Profile Settings',
    '/change-password': 'Change Password',
  };

  // Find the longest matching route
  let matchedTitle = 'Dashboard';
  let maxLength = 0;

  for (const [route, title] of Object.entries(routeTitles)) {
    if (pathname === route || pathname.startsWith(route + '/')) {
      if (route.length > maxLength) {
        matchedTitle = title;
        maxLength = route.length;
      }
    }
  }

  return matchedTitle;
}
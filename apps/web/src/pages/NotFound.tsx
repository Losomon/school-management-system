import { Link } from 'react-router-dom';
import { Home, Search, RotateCcw, LayoutDashboard, Users, BookOpen, ClipboardList, FileText, Settings } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center space-y-6">
        <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-slate-100">
          <Search size={48} className="text-slate-400" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-4xl font-bold text-slate-900">404</h1>
          <p className="mt-2 text-lg text-slate-600">Page not found</p>
        </div>
        <p className="text-slate-500 max-w-md mx-auto">
          Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-hover transition-colors"
          >
            <Home size={18} aria-hidden="true" />
            Go to Dashboard
          </Link>
          <button
            onClick={() => window.history.back()}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <RotateCcw size={18} aria-hidden="true" />
            Go Back
          </button>
        </div>
        <div className="pt-6 border-t border-slate-200">
          <p className="text-sm text-slate-500 mb-3">Quick links:</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link to="/" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-primary">
              <LayoutDashboard size={16} aria-hidden="true" />
              Dashboard
            </Link>
            <Link to="/students" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-primary">
              <Users size={16} aria-hidden="true" />
              Students
            </Link>
            <Link to="/academics" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-primary">
              <BookOpen size={16} aria-hidden="true" />
              Academics
            </Link>
            <Link to="/assessment" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-primary">
              <ClipboardList size={16} aria-hidden="true" />
              Assessment
            </Link>
            <Link to="/report-forms" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-primary">
              <FileText size={16} aria-hidden="true" />
              Report Forms
            </Link>
            <Link to="/settings" className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-primary">
              <Settings size={16} aria-hidden="true" />
              Settings
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
import { Link } from 'react-router-dom';
import { ArrowLeft, Clock, AlertCircle, CheckCircle, Loader2, LayoutDashboard } from 'lucide-react';

interface ComingSoonProps {
  title: string;
  description?: string;
  estimatedRelease?: string;
}

export default function ComingSoon({ title, description, estimatedRelease }: ComingSoonProps) {
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div className="flex items-center gap-4">
        <Link
          to="/"
          className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
          aria-label="Back to dashboard"
        >
          <ArrowLeft size={20} aria-hidden="true" />
        </Link>
        <div>
          <p className="text-sm font-medium text-blue-700">Coming Soon</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-100">
          <Clock size={40} className="text-slate-400" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-semibold text-slate-900">Under Development</h2>
        <p className="mt-2 text-slate-600">
          {description || `The ${title.toLowerCase()} module is currently being built. We're working hard to deliver a polished, fully-featured experience.`}
        </p>
        {estimatedRelease && (
          <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
            <AlertCircle size={16} aria-hidden="true" />
            Estimated release: {estimatedRelease}
          </div>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
            <CheckCircle size={20} aria-hidden="true" />
          </div>
          <h3 className="mt-3 font-medium text-slate-900">Real API Integration</h3>
          <p className="mt-1 text-sm text-slate-600">Connected to backend endpoints with proper error handling</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
            <CheckCircle size={20} aria-hidden="true" />
          </div>
          <h3 className="mt-3 font-medium text-slate-900">Permission-Based Access</h3>
          <p className="mt-1 text-sm text-slate-600">Role-specific UI with scoped data access</p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <Loader2 size={20} className="animate-spin" aria-hidden="true" />
          </div>
          <h3 className="mt-3 font-medium text-slate-900">Responsive Design</h3>
          <p className="mt-1 text-sm text-slate-600">Mobile-first, works on all device sizes</p>
        </div>
      </div>

      <div className="text-center">
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-hover transition-colors"
        >
          <LayoutDashboard size={18} aria-hidden="true" />
          Back to Dashboard
        </Link>
      </div>
    </div>
  );
}
/**
 * Shared Academic Workspace components.
 * Built on the existing design-system primitives in `components/ui.tsx`
 * (which already implements the HSMS tokens from index.css: navy #142D4E,
 * teal secondary, Plus Jakarta Sans / Inter).
 */
import { AlertTriangle, FlaskConical, RefreshCw, ShieldAlert } from 'lucide-react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { DEFAULT_RATING_LEVELS } from '@hsms/shared';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardBody,
  Select,
  Skeleton,
} from '../../components/ui';
import { ApiError } from '../../lib/api';
import { useAcademic } from './store';
import {
  useAcademicYears,
  useClasses,
  useLearningAreas,
  useTerms,
} from './hooks';
import { SAMPLE_CLASSES, SAMPLE_SUBJECTS, SAMPLE_TERMS, SAMPLE_YEAR } from './sample';
import type { TargetStatus } from './types';

/* ------------------------------------------------------------------ layout */

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{title}</h1>
        <p className="mt-1 max-w-2xl text-sm text-slate-600">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/* --------------------------------------------------------------- context bar */

export function ContextBar() {
  const ctx = useAcademic();
  const years = useAcademicYears();
  const terms = useTerms(ctx.yearId);
  const classes = useClasses(ctx.yearId);
  const areas = useLearningAreas();

  const yearOptions = years.data?.data ?? [];
  const termOptions = terms.data?.data ?? [];
  const classOptions = classes.data?.data ?? [];
  const areaOptions = areas.data ?? [];

  const usingSample =
    years.isError || terms.isError || classes.isError || areas.isError;

  return (
    <section aria-label="Academic context" className="card p-4">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div>
          <label htmlFor="ctx-year" className="label mb-1.5">Academic year</label>
          <Select
            id="ctx-year"
            value={ctx.yearId}
            onChange={(e) => ctx.setYearId(e.target.value)}
            options={
              usingSample
                ? [{ value: SAMPLE_YEAR.id, label: `${SAMPLE_YEAR.name} (sample)` }]
                : yearOptions.map((y) => ({ value: y.id, label: `${y.name}${y.status === 'active' ? ' — active' : ''}` }))
            }
            placeholder="Select year"
          />
        </div>
        <div>
          <label htmlFor="ctx-term" className="label mb-1.5">Term</label>
          <Select
            id="ctx-term"
            value={ctx.termId}
            disabled={!ctx.yearId}
            onChange={(e) => ctx.setTermId(e.target.value)}
            options={
              usingSample
                ? SAMPLE_TERMS.map((t) => ({ value: t.id, label: t.name }))
                : termOptions.map((t) => ({ value: t.id, label: `${t.name}${t.status === 'active' ? ' — active' : ''}` }))
            }
            placeholder={ctx.yearId ? 'Select term' : 'Select a year first'}
          />
        </div>
        <div>
          <label htmlFor="ctx-class" className="label mb-1.5">Class</label>
          <Select
            id="ctx-class"
            value={ctx.classId}
            onChange={(e) => ctx.setClassId(e.target.value)}
            options={
              usingSample
                ? SAMPLE_CLASSES.map((c) => ({ value: c.id, label: `${c.name} (sample)` }))
                : classOptions.map((c) => ({ value: c.id, label: c.name }))
            }
            placeholder="All classes"
          />
        </div>
        <div>
          <label htmlFor="ctx-subject" className="label mb-1.5">Learning area</label>
          <Select
            id="ctx-subject"
            value={ctx.subjectId}
            onChange={(e) => ctx.setSubjectId(e.target.value)}
            options={
              usingSample
                ? SAMPLE_SUBJECTS.map((s) => ({ value: s.id, label: `${s.name} (sample)` }))
                : areaOptions.map((a) => ({ value: a.id, label: a.name }))
            }
            placeholder="All learning areas"
          />
        </div>
      </div>
      {usingSample && (
        <p className="mt-3 flex items-start gap-2 text-xs text-amber-800" role="status">
          <FlaskConical size={14} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            Some context lists could not be loaded from the API (your role may not have{' '}
            <em>classes.view / subjects.view / curriculum.view</em> scope). Showing clearly
            labelled sample options so the workspace remains usable. See{' '}
            <em>BACKEND_DEPENDENCIES.teacherClassScope</em> in the design doc.
          </span>
        </p>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------- chips */

const TARGET_STATUS: Record<TargetStatus, { label: string; variant: 'slate' | 'warning' | 'danger' | 'success' | 'primary' }> = {
  draft: { label: 'Draft', variant: 'slate' },
  submitted: { label: 'Submitted', variant: 'warning' },
  returned: { label: 'Returned', variant: 'danger' },
  approved: { label: 'Approved', variant: 'success' },
  locked: { label: 'Locked', variant: 'primary' },
};

export function TargetStatusChip({ status }: { status: TargetStatus }) {
  const s = TARGET_STATUS[status];
  return <Badge variant={s.variant} dot>{s.label}</Badge>;
}

export function ReportStatusChip({ status }: { status: 'draft' | 'approved' | 'published' }) {
  const map = {
    draft: { label: 'Draft', variant: 'slate' as const },
    approved: { label: 'Approved', variant: 'success' as const },
    published: { label: 'Published', variant: 'primary' as const },
  };
  const s = map[status];
  return <Badge variant={s.variant} dot>{s.label}</Badge>;
}

/* ------------------------------------------------------------------ banners */

export function SampleBanner({ children }: { children: ReactNode }) {
  return (
    <Alert variant="warning" className="flex items-start gap-2">
      <FlaskConical size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
      <span>
        <strong>Sample data.</strong> {children}
      </span>
    </Alert>
  );
}

export function AccessDenied({
  title = 'You do not have access to this page',
  children,
}: {
  title?: string;
  children?: ReactNode;
}) {
  return (
    <Card>
      <CardBody className="flex flex-col items-center gap-3 py-10 text-center">
        <ShieldAlert size={40} className="text-slate-300" aria-hidden="true" />
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
        <p className="max-w-md text-sm text-slate-600">
          {children ??
            'Your current role does not include the permission this page needs. Ask your School Administrator if you believe this is a mistake. (The API also enforces this — hiding a menu item is not the security boundary.)'}
        </p>
        <Link to="/academics" className="btn btn-secondary">Back to Academic home</Link>
      </CardBody>
    </Card>
  );
}

export function QueryError({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : 'Something went wrong. Please try again.';
  const requestId = error instanceof ApiError ? error.requestId : undefined;
  const forbidden = error instanceof ApiError && error.status === 403;
  return (
    <Alert variant="error" dismissible={false}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="flex items-start gap-2">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            {forbidden ? `Access denied by the server: ${message}` : message}
            {requestId && <span className="block text-xs opacity-80">Request ID: {requestId}</span>}
          </span>
        </span>
        {onRetry && (
          <Button size="sm" variant="secondary" onClick={onRetry} icon={<RefreshCw size={14} />}>
            Retry
          </Button>
        )}
      </div>
    </Alert>
  );
}

export function LoadingCard({ rows = 5 }: { rows?: number }) {
  return (
    <Card padding="none">
      <div className="space-y-3 p-5" role="status" aria-label="Loading">
        {Array.from({ length: rows }).map((_, i) => (
          <Skeleton key={i} variant="text" height={i === 0 ? 18 : 14} width={i === 0 ? '40%' : '100%'} />
        ))}
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------- level picker */

export function LevelPicker({
  value,
  onChange,
  disabled = false,
  name,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  name: string;
}) {
  return (
    <div role="radiogroup" aria-label={`Performance level for ${name}`} className="flex flex-wrap gap-1">
      {DEFAULT_RATING_LEVELS.map((level) => {
        const selected = value === level.code;
        return (
          <button
            key={level.code}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled}
            title={`${level.code} — ${level.band} (${level.descriptor})`}
            onClick={() => onChange(level.code)}
            className={`min-h-9 rounded-md px-2 text-xs font-semibold ring-1 transition-colors disabled:opacity-50 ${
              selected
                ? 'bg-primary text-white ring-primary'
                : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50'
            }`}
          >
            {level.code}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ helpers */

export function downloadCsv(filename: string, headers: string[], rows: Array<Array<string | number>>) {
  const escape = (v: string | number) => {
    const s = String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = [headers, ...rows].map((r) => r.map(escape).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export const todayIso = (): string => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export const isSampleId = (id: string): boolean => id.startsWith('sample-');

/** Kenyan short date, e.g. 13 Oct 2026 — always UTC for date-only API values. */
export function formatDateKe(value: string): string {
  const parsed = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return value;
  return new Intl.DateTimeFormat('en-KE', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(parsed);
}

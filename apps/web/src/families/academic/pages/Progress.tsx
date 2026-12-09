import { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Minus,
  Search,
  TrendingUp,
} from 'lucide-react';
import {
  CORE_COMPETENCIES,
  DEFAULT_RATING_LEVELS,
  VALUES,
  averagePoints,
} from '@hsms/shared';
import {
  Badge,
  Card,
  CardBody,
  CardHeader,
  EmptyState,
  Input,
} from '../../../components/ui';
import { LevelChip } from '../../../design-system/components/LevelChip';
import { LEVEL_STYLES, levelBand, trend } from '../../../design-system/tokens/levels';
import { ContextBar, PageHeader, SampleBanner } from '../components';
import { useStudents } from '../hooks';
import { SAMPLE_LEARNERS, SAMPLE_PROGRESS, SAMPLE_SUBJECTS, isUuid, learnerName } from '../sample';
import { useAcademic } from '../store';
import type { StudentRow } from '../types';

const POINTS: Record<string, number> = Object.fromEntries(
  DEFAULT_RATING_LEVELS.map((l) => [l.code, l.points]),
);

export function pointsOf(code: string | null): number | null {
  return code ? (POINTS[code] ?? null) : null;
}

function TrendIcon({ value }: { value: 'up' | 'down' | 'flat' | null }) {
  if (value === 'up') return <span className="inline-flex items-center gap-0.5 text-emerald-700"><ArrowUpRight size={14} aria-hidden="true" /> improved</span>;
  if (value === 'down') return <span className="inline-flex items-center gap-0.5 text-red-700"><ArrowDownRight size={14} aria-hidden="true" /> declined</span>;
  if (value === 'flat') return <span className="inline-flex items-center gap-0.5 text-slate-500"><Minus size={14} aria-hidden="true" /> unchanged</span>;
  return <span className="text-slate-400">—</span>;
}

export function LearnerProgressPanel({ learner }: { learner: StudentRow }) {
  const progress = SAMPLE_PROGRESS[learner.id];
  const ctx = useAcademic();
  const [rated, setRated] = useState<Record<string, string>>({});

  if (!progress) {
    return (
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-slate-900">Progress</h3>
        </CardHeader>
        <CardBody>
          <SampleBanner>
            Live progress needs <code>GET /learners/:id/progress</code>, which does not exist
            yet. Choose a sample learner to preview the design, or derive levels from approved
            report forms once published.
          </SampleBanner>
          <p className="mt-3 text-sm text-slate-600">
            {learnerName(learner)} (Adm. {learner.admissionNo}) has no progress series to show
            until that endpoint lands.
          </p>
        </CardBody>
      </Card>
    );
  }

  const termAverages = [0, 1, 2].map((t) =>
    averagePoints(SAMPLE_SUBJECTS.slice(0, 6).map((s) => pointsOf(progress[s.code]?.[t] ?? null))),
  );
  const supportSubjects = SAMPLE_SUBJECTS.slice(0, 6).filter((s) => {
    const latest = progress[s.code]?.[2];
    const band = latest ? levelBand(latest) : null;
    return band === 'AE' || band === 'BE';
  });

  return (
    <div className="space-y-6">
      <Card padding="none">
        <CardHeader>
          <h3 className="flex items-center gap-2 font-semibold text-slate-900">
            <TrendingUp size={18} aria-hidden="true" /> Performance by learning area
          </h3>
          <p className="text-sm text-slate-500">
            Level codes with full band names. Gentle language only — “Needs support”, never “fail”.
          </p>
        </CardHeader>
        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Learning area</th>
                <th scope="col">Term 1</th>
                <th scope="col">Term 2</th>
                <th scope="col">Term 3</th>
                <th scope="col">Trend (T2 → T3)</th>
              </tr>
            </thead>
            <tbody>
              {SAMPLE_SUBJECTS.slice(0, 6).map((s) => {
                const series = progress[s.code] ?? [];
                const t = trend(pointsOf(series[1] ?? null), pointsOf(series[2] ?? null));
                return (
                  <tr key={s.code}>
                    <td className="font-medium text-slate-900">{s.name}</td>
                    {[0, 1, 2].map((i) => {
                      const code = series[i];
                      return (
                        <td key={i}>
                          {code ? (
                            <LevelChip code={code} showLabel />
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="text-sm"><TrendIcon value={t} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <CardBody>
          <div className="flex flex-wrap gap-4 text-sm text-slate-700" role="status">
            {termAverages.map((avg, i) => (
              <span key={i}>
                Term {i + 1} average points:{' '}
                <strong className="text-slate-900">{avg != null ? avg.toFixed(2) : '—'}</strong>
                <span className="text-slate-500"> / 8</span>
              </span>
            ))}
          </div>
          {supportSubjects.length > 0 ? (
            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900" role="status">
              <strong>Support plan suggested:</strong> {supportSubjects.map((s) => s.name).join(', ')} —
              currently Approaches/Below expectation. Agree one next step per subject with the learner.
            </p>
          ) : (
            <p className="mt-3 text-sm text-emerald-800">No learning areas currently below expectation.</p>
          )}
        </CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-slate-900">Core competencies</h3>
            <p className="text-sm text-slate-500">Rate each competency for this term. Saving needs the competencies endpoint (dependency).</p>
          </CardHeader>
          <CardBody className="space-y-2">
            {CORE_COMPETENCIES.map((c) => (
              <div key={c} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
                <span className="text-sm font-medium text-slate-800">{c}</span>
                <div className="flex gap-1" role="radiogroup" aria-label={`Rate ${c}`}>
                  {(['EE', 'ME', 'AE', 'BE'] as const).map((band) => {
                    const active = rated[c] === band;
                    return (
                      <button
                        key={band}
                        type="button"
                        role="radio"
                        aria-checked={active}
                        title={LEVEL_STYLES[band].label}
                        onClick={() => { setRated((r) => ({ ...r, [c]: band })); ctx.notify(`Preview only: “${c}” rated ${band}. The rating endpoint does not exist yet.` , 'info'); }}
                        className={`min-h-9 rounded-md px-2 text-xs font-semibold ring-1 ${active ? 'bg-primary text-white ring-primary' : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50'}`}
                      >
                        {band}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h3 className="font-semibold text-slate-900">Values</h3>
            <p className="text-sm text-slate-500">Observed values this term (display only until the endpoint lands).</p>
          </CardHeader>
          <CardBody className="flex flex-wrap gap-2">
            {VALUES.map((v, i) => (
              <Badge key={v} variant={i % 3 === 0 ? 'success' : i % 3 === 1 ? 'primary' : 'slate'} dot>
                {v}
              </Badge>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export default function Progress() {
  const ctx = useAcademic();
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(SAMPLE_LEARNERS[0]?.id ?? '');

  const liveQ = useStudents({ page: 1, pageSize: 25, q: query, classId: ctx.classId && isUuid(ctx.classId) ? ctx.classId : undefined });

  const liveLearners = liveQ.data?.data ?? [];
  const sampleMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    const pool = q
      ? SAMPLE_LEARNERS.filter((l) => learnerName(l).toLowerCase().includes(q) || l.admissionNo.includes(q))
      : SAMPLE_LEARNERS;
    return pool.slice(0, 8);
  }, [query]);

  const selected =
    SAMPLE_LEARNERS.find((l) => l.id === selectedId) ??
    liveLearners.find((l) => l.id === selectedId);

  const distribution = useMemo(() => {
    const counts = new Map<string, number>();
    for (const learner of SAMPLE_LEARNERS) {
      const p = SAMPLE_PROGRESS[learner.id];
      if (!p) continue;
      for (const subject of SAMPLE_SUBJECTS.slice(0, 6)) {
        const code = p[subject.code]?.[2];
        if (code) counts.set(code, (counts.get(code) ?? 0) + 1);
      }
    }
    return [...counts.entries()].sort((a, b) => (POINTS[b[0]] ?? 0) - (POINTS[a[0]] ?? 0));
  }, []);
  const totalCounted = distribution.reduce((sum, [, n]) => sum + n, 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Learner progress"
        description="Levels and trends per learning area, computed with the shared CBC helpers (@hsms/shared) so every screen agrees. Search a learner to open their profile."
      />
      <ContextBar />
      <SampleBanner>
        There is no progress endpoint yet (<code>GET /learners/:id/progress</code>), so this
        page demonstrates the design with labelled sample series. Competency ratings are
        preview-only for the same reason.
      </SampleBanner>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-slate-900">Find a learner</h2>
        </CardHeader>
        <CardBody className="space-y-3">
          <label htmlFor="progress-search" className="label mb-1.5">Search by name or admission number</label>
          <div className="relative max-w-md">
            <Search size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true" />
            <Input
              id="progress-search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. Brian or 1042"
              className="pl-9"
            />
          </div>
          <div className="flex flex-wrap gap-2" role="listbox" aria-label="Learner results">
            {sampleMatches.map((l) => (
              <button
                key={l.id}
                type="button"
                role="option"
                aria-selected={selectedId === l.id}
                onClick={() => setSelectedId(l.id)}
                className={`min-h-11 rounded-full px-3 text-sm font-medium ring-1 transition-colors ${
                  selectedId === l.id
                    ? 'bg-primary text-white ring-primary'
                    : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50'
                }`}
              >
                {learnerName(l)} · {l.admissionNo}
                <span className="sr-only"> (sample learner)</span>
              </button>
            ))}
            {liveLearners.slice(0, 4).map((l) => (
              <button
                key={l.id}
                type="button"
                role="option"
                aria-selected={selectedId === l.id}
                onClick={() => setSelectedId(l.id)}
                className={`min-h-11 rounded-full px-3 text-sm font-medium ring-1 transition-colors ${
                  selectedId === l.id
                    ? 'bg-primary text-white ring-primary'
                    : 'bg-white text-slate-700 ring-slate-300 hover:bg-slate-50'
                }`}
              >
                {learnerName(l)} · {l.admissionNo}
              </button>
            ))}
          </div>
          {sampleMatches.length === 0 && liveLearners.length === 0 && (
            <EmptyState title="No learners match" description="Try a different name or admission number." />
          )}
        </CardBody>
      </Card>

      {selected ? (
        <LearnerProgressPanel learner={selected} />
      ) : (
        <Card>
          <CardBody>
            <EmptyState title="Select a learner" description="Choose a learner above to see their levels and trends." />
          </CardBody>
        </Card>
      )}

      <Card padding="none">
        <CardHeader>
          <h2 className="font-semibold text-slate-900">Cohort level distribution (sample)</h2>
          <p className="text-sm text-slate-500">Term 3 levels across six learning areas for the sample cohort.</p>
        </CardHeader>
        <CardBody className="space-y-2">
          {distribution.map(([code, n]) => (
            <div key={code} className="flex items-center gap-3">
              <LevelChip code={code} showLabel />
              <span className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
                <span className="block h-full bg-teal-600" style={{ width: totalCounted ? `${Math.round((n / totalCounted) * 100)}%` : '0%' }} />
              </span>
              <span className="w-20 text-right text-sm text-slate-600">{n} entries</span>
            </div>
          ))}
        </CardBody>
      </Card>
    </div>
  );
}

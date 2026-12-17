import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChildSwitcher } from '../../../design-system/components/ChildSwitcher';
import { LevelChip } from '../../../design-system/components/LevelChip';
import { MoneyText } from '../../../design-system/components/MoneyText';
import { Sparkline } from '../../../design-system/components/charts';
import { useExperience } from '../../../experiences/ExperienceProvider';
import { ANNOUNCEMENTS, CHILDREN, sampleLevel } from '../../../mock/data';
import { DEFAULT_RATING_LEVELS } from '@hsms/shared';
import { Alert } from '../../../design-system/primitives/ui';

const AREAS = ['Mathematics', 'English', 'Integrated Science'];
const bandName = (code: string) => DEFAULT_RATING_LEVELS.find((l) => l.code === code)?.band ?? '';

/** Parent/Learner home: one calm screen, mobile-first. Learners see themselves; parents choose a child. */
export default function FamilyHome() {
  const { experience } = useExperience();
  const isLearner = experience?.id === 'student';
  const kids = isLearner ? [CHILDREN[0]!] : CHILDREN;
  const [childId, setChildId] = useState(kids[0]!.id);
  const idx = Math.max(
    0,
    kids.findIndex((c) => c.id === childId),
  );

  return (
    <div className="space-y-4">
      <h1 className="sr-only">{isLearner ? 'My learning' : 'Your family'}</h1>
      <ChildSwitcher items={kids} value={childId} onChange={setChildId} />
      <Alert kind="info">Sample data for preview.</Alert>

      <section
        aria-labelledby="latest"
        className="rounded-card border border-line bg-surface p-4 shadow-card"
      >
        <div className="flex items-center justify-between">
          <h2 id="latest" className="font-semibold">
            Latest report · Term 2
          </h2>
          <Link to="/results" className="min-h-11 py-2 text-sm font-medium text-brand-700">
            Open
          </Link>
        </div>
        <ul className="mt-2 divide-y divide-line">
          {AREAS.map((a, i) => {
            const code = sampleLevel(idx + 1, i);
            return (
              <li key={a} className="flex items-center justify-between py-2 text-sm">
                <span>{a}</span>
                <span className="flex items-center gap-2">
                  <span className="text-xs text-ink-600">{bandName(code)}</span>
                  <LevelChip code={code} />
                </span>
              </li>
            );
          })}
        </ul>
      </section>

      <div className="grid grid-cols-2 gap-3">
        <section
          aria-labelledby="att"
          className="rounded-card border border-line bg-surface p-4 shadow-card"
        >
          <h2 id="att" className="text-sm text-ink-600">
            Attendance
          </h2>
          <div className="text-2xl font-semibold tabular-nums">96%</div>
          <Sparkline values={[92, 94, 96, 95, 96]} label="Attendance this term" />
        </section>
        {!isLearner && (
          <Link
            to="/fees"
            className="rounded-card border border-line bg-surface p-4 shadow-card focus-visible:outline-2 focus-visible:outline-brand-600"
          >
            <h2 className="text-sm text-ink-600">Fee balance</h2>
            <MoneyText cents={1500000} className="text-2xl font-semibold" />
            <div className="text-xs text-ink-600">Due 31 Oct</div>
          </Link>
        )}
      </div>

      <section
        aria-labelledby="ann"
        className="rounded-card border border-line bg-surface p-4 shadow-card"
      >
        <h2 id="ann" className="font-semibold">
          Announcements
        </h2>
        <ul className="mt-2 divide-y divide-line text-sm">
          {ANNOUNCEMENTS.slice(0, 2).map((a) => (
            <li key={a.id} className="py-2">
              <div className="font-medium">{a.title}</div>
              <div className="text-xs text-ink-600">{a.audience}</div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

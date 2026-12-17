import { CORE_COMPETENCIES, DEFAULT_RATING_LEVELS, VALUES } from '@hsms/shared';
import { LevelChip } from '../../design-system/components/LevelChip';
import { LEVEL_STYLES, levelBand } from '../../design-system/tokens/levels';
import { AREAS, sampleLevel, type Learner } from '../../mock/data';

const point = (code: string) => DEFAULT_RATING_LEVELS.find((l) => l.code === code)?.points ?? 0;
const REMARK: Record<string, string> = {
  EE: 'Excellent work. Keep challenging yourself with extension tasks.',
  ME: 'Good progress. Continue practising regularly.',
  AE: 'Showing improvement. Please keep up extra practice at home.',
  BE: 'Needs support. We will meet to agree a plan to help.',
};

/**
 * A4 CBC report form. It reads in black-and-white: every level shows its code AND its band name,
 * so printing or photocopying loses nothing. Layout follows the school's approved template per level.
 */
export function ReportFormPreview({
  learner,
  index,
  term = 'Term 2',
  year = '2026',
}: {
  learner: Learner;
  index: number;
  term?: string;
  year?: string;
}) {
  const rows = AREAS.map((a, i) => {
    const code = sampleLevel(index + 1, i);
    return {
      area: a.label,
      code,
      points: point(code),
      band: LEVEL_STYLES[levelBand(code)!].label,
      remark: REMARK[levelBand(code)!],
    };
  });
  return (
    <article
      aria-label={`Report form for ${learner.name}`}
      className="mx-auto w-full max-w-[794px] space-y-4 rounded-card border border-line bg-white p-6 text-sm shadow-card print:max-w-none print:border-0 print:p-0 print:shadow-none"
    >
      <header className="flex items-start justify-between border-b border-line pb-3">
        <div>
          <div className="text-lg font-bold text-brand-800">Sample Academy</div>
          <div className="text-xs text-ink-600">P.O. Box 123, Nairobi · info@sample.ac.ke</div>
        </div>
        <div className="text-right text-xs">
          <div className="font-semibold">Learner progress report</div>
          <div>
            {term} · {year}
          </div>
        </div>
      </header>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-1">
        <div className="flex gap-2">
          <dt className="text-ink-600">Learner:</dt>
          <dd className="font-medium">{learner.name}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-ink-600">Adm no:</dt>
          <dd className="font-medium">{learner.adm}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-ink-600">Class:</dt>
          <dd className="font-medium">Grade 8 {learner.classId === '8E' ? 'East' : 'West'}</dd>
        </div>
        <div className="flex gap-2">
          <dt className="text-ink-600">Attendance:</dt>
          <dd className="font-medium">58 of 60 days</dd>
        </div>
      </dl>

      <table className="w-full border border-line text-left">
        <caption className="sr-only">Learning area results</caption>
        <thead className="bg-slate-50">
          <tr>
            <th scope="col" className="border-b border-line p-2">
              Learning area
            </th>
            <th scope="col" className="border-b border-line p-2">
              Level
            </th>
            <th scope="col" className="border-b border-line p-2">
              Points
            </th>
            <th scope="col" className="border-b border-line p-2">
              Teacher’s remark
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.area}>
              <th scope="row" className="border-b border-line p-2 font-medium">
                {r.area}
              </th>
              <td className="border-b border-line p-2">
                <LevelChip code={r.code} />
                <div className="text-xs text-ink-600">{r.band}</div>
              </td>
              <td className="border-b border-line p-2 tabular-nums">{r.points}</td>
              <td className="border-b border-line p-2 text-xs">{r.remark}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="grid gap-4 sm:grid-cols-2 print:grid-cols-2">
        <section aria-labelledby="comp">
          <h3 id="comp" className="mb-1 font-semibold">
            Core competencies
          </h3>
          <ul className="divide-y divide-line border border-line">
            {CORE_COMPETENCIES.map((c, i) => (
              <li key={c} className="flex items-center justify-between p-1.5 text-xs">
                {c}
                <LevelChip code={sampleLevel(index + 2, i + 1)} />
              </li>
            ))}
          </ul>
        </section>
        <section aria-labelledby="vals">
          <h3 id="vals" className="mb-1 font-semibold">
            Values
          </h3>
          <ul className="divide-y divide-line border border-line">
            {VALUES.map((v, i) => (
              <li key={v} className="flex items-center justify-between p-1.5 text-xs">
                {v}
                <LevelChip code={sampleLevel(index + 3, i + 2)} />
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="space-y-2">
        <p>
          <b>Class teacher’s remark:</b> {learner.name.split(' ')[0]} participates well and is
          improving steadily. Keep reading widely.
        </p>
        <p>
          <b>Head teacher’s remark:</b> Well done. Continue with the same effort next term.
        </p>
        <div className="grid grid-cols-2 gap-6 pt-6 text-xs text-ink-600">
          <div className="border-t border-ink-500 pt-1">Class teacher’s signature and date</div>
          <div className="border-t border-ink-500 pt-1">Head teacher’s signature and date</div>
        </div>
        <p className="text-xs text-ink-600">
          Key: EE = Exceeds expectation · ME = Meets expectation · AE = Approaches expectation · BE
          = Below expectation. Next term opens Monday 27 October.
        </p>
      </section>
    </article>
  );
}

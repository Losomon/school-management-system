import { Link } from 'react-router-dom';
import { useExperience } from '../../experiences/ExperienceProvider';
import { WIDGETS } from '../../experiences/widgets/catalog';
import { Widget } from '../../experiences/widgets/Widget';
import { Alert } from '../../design-system/primitives/ui';
import { useAuth } from '../../lib/auth';
import FamilyHome from '../../families/family/pages/FamilyHome';

const greeting = (d = new Date()) =>
  d.getHours() < 12 ? 'Good morning' : d.getHours() < 17 ? 'Good afternoon' : 'Good evening';

/** Role-specific home: greeting, quick actions, then the widgets listed in the experience registry. */
export default function HomePage() {
  const { user, can } = useAuth();
  const { experience } = useExperience();
  if (!experience) {
    return (
      <Alert>
        Your account has no role with a workspace yet. Ask the school administrator to assign one.
      </Alert>
    );
  }
  if (experience.family === 'family') return <FamilyHome />;

  const first = (user?.name ?? '').split(' ')[0];
  const widgets = experience.widgets
    .map((id) => WIDGETS[id])
    .filter((w): w is NonNullable<typeof w> => Boolean(w));
  // stat cards first (compact), then richer widgets
  const stats = widgets.filter((w) => w.data.kind === 'stat');
  const rest = widgets.filter((w) => w.data.kind !== 'stat');

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink-900">
            {greeting()}
            {first ? `, ${first}` : ''}
          </h1>
          <p className="text-sm text-ink-600">
            {experience.label} ·{' '}
            {new Date().toLocaleDateString('en-KE', {
              weekday: 'long',
              day: 'numeric',
              month: 'long',
            })}
          </p>
        </div>
        <nav aria-label="Quick actions" className="flex flex-wrap gap-2">
          {experience.quickActions.map((q) => (
            <Link
              key={q.to}
              to={q.to}
              className="inline-flex min-h-10 items-center rounded-md bg-brand-600 px-3 py-2 text-sm font-medium text-white hover:bg-brand-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600"
            >
              {q.label}
            </Link>
          ))}
        </nav>
      </header>

      <Alert kind="info">
        Figures on this page are <b>sample data</b> until the matching modules are connected.
        {can('settings.view') ? '' : ''}
      </Alert>

      {stats.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((w) => (
            <Widget key={w.id} def={w} />
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
        {rest.map((w) => (
          <Widget key={w.id} def={w} />
        ))}
      </div>
    </div>
  );
}

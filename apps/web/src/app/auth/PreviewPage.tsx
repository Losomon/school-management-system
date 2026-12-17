import { Navigate, useNavigate } from 'react-router-dom';
import { EXPERIENCES } from '../../experiences/registry';
import { PREVIEW_ENABLED, useAuth } from '../../lib/auth';

/** Development only: pick any of the 19 experiences and click through it with sample data. */
export default function PreviewPage() {
  const { startPreview } = useAuth();
  const nav = useNavigate();
  if (!PREVIEW_ENABLED) return <Navigate to="/login" replace />;
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-semibold">Preview an experience</h1>
      <p className="mt-1 text-sm text-ink-600">
        Development tool. Signs you in as a sample user for the chosen role. Screens use sample
        data; pages that call the real API (users, roles, audit log) need a real sign-in.
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {EXPERIENCES.map((e) => (
          <li key={e.id}>
            <button
              onClick={() => {
                startPreview(e.roles[0]!);
                nav('/');
              }}
              className="w-full rounded-card border border-line bg-surface p-3 text-left shadow-card hover:border-brand-600 focus-visible:outline-2 focus-visible:outline-brand-600"
            >
              <div className="font-semibold">{e.label}</div>
              <div className="text-xs text-ink-600">
                {e.family} family · {e.shell === 'mobile' ? 'mobile shell' : 'staff shell'}
              </div>
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}

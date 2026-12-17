import { Link } from 'react-router-dom';
import { useExperience } from '../../../experiences/ExperienceProvider';

export default function MorePage() {
  const { experience } = useExperience();
  const links = [
    { to: '/assignments', label: 'Assignments', for: 'student' },
    { to: '/messages', label: 'Announcements and messages' },
    { to: '/change-password', label: 'Change password' },
  ].filter((l) => !l.for || l.for === experience?.id);
  return (
    <div className="space-y-3">
      <h1 className="text-xl font-semibold">More</h1>
      <ul className="divide-y divide-line rounded-card border border-line bg-surface">
        {links.map((l) => (
          <li key={l.to}>
            <Link
              to={l.to}
              className="flex min-h-12 items-center px-4 text-sm font-medium text-brand-700"
            >
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

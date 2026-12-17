import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import type { PermissionKey } from '@hsms/shared';
import { useAuth } from '../../lib/auth';

/**
 * Route-level UX guard. It EXPLAINS instead of showing a blank page.
 * (The API enforces the same rule: this only improves the experience.)
 */
export function RequirePermission({
  anyOf,
  children,
}: {
  anyOf: PermissionKey[];
  children: ReactNode;
}) {
  const { can } = useAuth();
  if (anyOf.length === 0 || anyOf.some(can)) return <>{children}</>;
  return (
    <div
      role="alert"
      className="mx-auto mt-10 max-w-md rounded-card border border-line bg-surface p-6 text-center shadow-card"
    >
      <h1 className="text-xl font-semibold">You don’t have access to this page</h1>
      <p className="mt-2 text-sm text-ink-600">
        Your role doesn’t include this area. If you think this is a mistake, ask the school
        administrator.
      </p>
      <Link
        to="/"
        className="mt-4 inline-block min-h-10 rounded-md bg-brand-600 px-4 py-2 text-sm font-medium text-white"
      >
        Back to home
      </Link>
    </div>
  );
}

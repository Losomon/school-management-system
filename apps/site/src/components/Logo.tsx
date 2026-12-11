/*
 * Gospel Victory Academy logo — SVG wordmark placeholder.
 * Replace with the school's supplied logo SVG/image when available.
 */

import { Link } from 'react-router-dom';

export function Logo({ className = '', size = 'medium' }: { className?: string; size?: 'small' | 'medium' | 'large' }) {
  const sizes: Record<string, string> = {
    small: 'text-xl font-bold tracking-tight',
    medium: 'text-2xl font-bold tracking-tight',
    large: 'text-3xl sm:text-4xl font-bold tracking-tight',
  };

  return (
    <Link to="/" className={`flex items-center gap-2.5 shrink-0 ${className}`} aria-label="Gospel Victory Academy Home">
      <div className="relative h-10 w-10 rounded-2xl bg-forest-700 flex items-center justify-center shadow-lg shadow-forest-700/30">
        <svg className="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 2L2 7l10 5 10-5-10-5z" />
          <path d="M2 17l10 5 10-5" />
          <path d="M12 12L2 17l10-5" />
        </svg>
        <div className="absolute inset-0 rounded-2xl border border-gold-500/40" />
      </div>
      <span className={sizes[size]} className="font-display text-charcoal-900">
        Gospel Victory<span className="text-forest-700"> Academy</span>
      </span>
    </Link>
  );
}

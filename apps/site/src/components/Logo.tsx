import { Link } from 'react-router-dom';

interface LogoProps {
  className?: string;
  size?: 'small' | 'medium' | 'large';
  tone?: 'dark' | 'light';
}

export function Logo({ className = '', size = 'medium', tone = 'dark' }: LogoProps) {
  const sizes: Record<string, string> = {
    small: 'text-base sm:text-lg',
    medium: 'text-lg sm:text-xl',
    large: 'text-2xl sm:text-3xl',
  };
  /* The mark scales with `size` so the footer wordmark never outgrows it. */
  const marks: Record<string, string> = {
    small: 'h-10 w-10 sm:h-11 sm:w-11',
    medium: 'h-11 w-11 sm:h-12 sm:w-12',
    large: 'h-14 w-14 sm:h-16 sm:w-16',
  };
  const markPx: Record<string, number> = { small: 44, medium: 48, large: 64 };

  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-3 shrink-0 no-underline ${className}`}
      aria-label="Gospel Victory Academy home"
    >
      <img
        src="/gva-mark.svg"
        alt=""
        className={`${marks[size]} shrink-0 rounded-[26%] ${tone === 'light' ? 'ring-1 ring-white/40' : ''}`}
        width={markPx[size]}
        height={markPx[size]}
      />
      <span
        className={`font-display font-semibold leading-tight ${sizes[size]} ${tone === 'light' ? 'text-white' : 'text-charcoal-900'}`}
      >
        Gospel Victory
        <span
          className={`block font-body text-[0.58em] font-semibold uppercase tracking-[0.18em] ${tone === 'light' ? 'text-gold-300' : 'text-forest-700'}`}
        >
          Academy
        </span>
      </span>
    </Link>
  );
}

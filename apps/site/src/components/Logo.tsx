import { Link } from 'react-router-dom';

interface LogoProps {
  className?: string;
  size?: 'small' | 'medium' | 'large';
  z;
  tone?: 'dark' | 'light';
}

export function Logo({ className = '', size = 'medium', tone = 'dark' }: LogoProps) {
  const sizes: Record<string, string> = {
    small: 'text-base sm:text-lg',
    medium: 'text-lg sm:text-xl',
    large: 'text-2xl sm:text-3xl',
  };

  return (
    <Link
      to="/"
      className={`inline-flex items-center gap-3 shrink-0 no-underline ${className}`}
      aria-label="Gospel Victory Academy home"
    >
      <img
        src="/gva-mark.svg"
        alt=""
        className="h-10 w-10 sm:h-11 sm:w-11"
        width="44"
        height="44"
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

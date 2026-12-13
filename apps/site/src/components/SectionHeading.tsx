/*
 * Reusable editorial section heading — the single heading pattern for every page.
 * `reveal` actually controls the scroll reveal (defaults to true).
 */

import { useRef, useEffect } from 'react';
import { scrollReveal } from '../lib/animation';

interface SectionHeadingProps {
  eyebrow?: string;
  id?: string;
  title: string;
  description?: string;
  className?: string;
  reveal?: boolean;
  revealVariant?: 'up' | 'fade' | 'left' | 'right';
  align?: 'left' | 'center';
  /** `dark` for forest/charcoal sections — white title, gold-tinted eyebrow/description. */
  tone?: 'light' | 'dark';
}

export function SectionHeading({
  eyebrow,
  id,
  title,
  description,
  className,
  reveal = true,
  revealVariant = 'up',
  align = 'left',
  tone = 'light',
}: SectionHeadingProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!reveal) return;
    return scrollReveal(ref.current, { variant: revealVariant });
  }, [reveal, revealVariant]);

  return (
    <div ref={ref} className={`section-header ${align === 'center' ? 'section-header-center' : ''} ${className ?? ''}`}>
      {eyebrow && (
        <span className={tone === 'dark' ? 'section-eyebrow-on-dark' : 'section-eyebrow'}>{eyebrow}</span>
      )}
      <h2 id={id} className={`section-title${tone === 'dark' ? ' text-white' : ''}`}>{title}</h2>
      {description && (
        <p className={`section-description${tone === 'dark' ? ' text-gold-100' : ''}`}>{description}</p>
      )}
    </div>
  );
}

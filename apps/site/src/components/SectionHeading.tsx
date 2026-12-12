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
}: SectionHeadingProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!reveal) return;
    scrollReveal(ref.current, { variant: revealVariant });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reveal]);

  return (
    <div ref={ref} className={`section-header ${align === 'center' ? 'section-header-center' : ''} ${className ?? ''}`}>
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2 id={id} className="section-title">{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}

/*
 * Reusable editorial section heading with optional scroll reveal.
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
}

export function SectionHeading({
  eyebrow,
  id,
  title,
  description,
  className,
  revealVariant = 'up',
}: SectionHeadingProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollReveal(ref.current, { variant: revealVariant });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div ref={ref} className={`section-header ${className ?? ''}`}>
      {eyebrow && <span className="section-eyebrow">{eyebrow}</span>}
      <h2 id={id} className="section-title">{title}</h2>
      {description && <p className="section-description">{description}</p>}
    </div>
  );
}

/*
 * ScrollReveal wrapper — reveals children when scrolled into view.
 * The wrapper stretches full height so cards in a grid row stay equal-height.
 */

import { useRef, useEffect, type ReactNode } from 'react';
import { scrollReveal, staggerReveal } from '../lib/animation';

interface ScrollRevealProps {
  children: ReactNode;
  variant?: 'up' | 'down' | 'left' | 'right' | 'fade';
  once?: boolean;
  delay?: number;
  stagger?: number;
  className?: string;
  start?: string;
}

export function ScrollReveal({
  children,
  variant = 'up',
  once = true,
  delay = 0,
  stagger,
  className,
  start,
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (stagger) {
      staggerReveal(ref.current, { once, delay, stagger, start });
    } else {
      scrollReveal(ref.current, { variant, once, delay, start });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={ref} className={`h-full ${className ?? ''}`}>{children}</div>;
}

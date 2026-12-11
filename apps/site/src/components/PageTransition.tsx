/*
 * Route page transition — Gospel Victory Academy
 * Coordinated opacity + slide transition between pages. Never blocks back/forward.
 */

import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { gsap } from 'gsap';
import { EASE, DURATION } from '../lib/animation';

interface PageTransitionProps {
  children: React.ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const wrapRef = useRef<HTMLDivElement>(null);
  const first = useRef(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;

    if (first.current) {
      first.current = false;
      gsap.set(el, { opacity: 1, y: 0 });
      gsap.from(el, { opacity: 0, y: 20, duration: DURATION.base, ease: EASE.smooth, clearProps: 'opacity,y' });
      return;
    }

    // Exit previous page, then enter new one. Timing is short so back/forward stays responsive.
    gsap.to(el, {
      opacity: 0,
      y: -14,
      duration: 0.22,
      ease: EASE.gentle,
      onComplete: () => {
        gsap.from(el, { opacity: 0, y: 20, duration: DURATION.base, ease: EASE.smooth, clearProps: 'opacity,y' });
      },
    });
  }, [location.key]);

  return (
    <div ref={wrapRef} className="min-h-[inherit]">
      {children}
    </div>
  );
}

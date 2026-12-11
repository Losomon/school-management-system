import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { gsap } from 'gsap';
import { EASE } from '../lib/animation';

interface PageTransitionProps {
  children: React.ReactNode;
}

export function PageTransition({ children }: PageTransitionProps) {
  const location = useLocation();
  const navigationType = useNavigationType();
  const wrapRef = useRef<HTMLDivElement>(null);
  const positions = useRef(new Map<string, number>());
  const firstRender = useRef(true);

  useEffect(() => {
    return () => {
      positions.current.set(location.key, window.scrollY);
    };
  }, [location.key]);

  useLayoutEffect(() => {
    const element = wrapRef.current;
    if (!element) return;

    if (location.hash) {
      requestAnimationFrame(() => {
        document.getElementById(location.hash.slice(1))?.scrollIntoView({
          behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
          block: 'start',
        });
      });
    } else if (navigationType === 'POP' && positions.current.has(location.key)) {
      window.scrollTo({ top: positions.current.get(location.key) ?? 0, behavior: 'auto' });
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }

    if (firstRender.current) {
      firstRender.current = false;
      gsap.set(element, { opacity: 1, y: 0 });
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(element, { clearProps: 'opacity,transform' });
      return;
    }

    const tween = gsap.fromTo(
      element,
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.32, ease: EASE.smooth, clearProps: 'opacity,transform' },
    );
    return () => { tween.kill(); };
  }, [location.hash, location.key, navigationType]);

  return <div ref={wrapRef} className="min-h-[inherit]">{children}</div>;
}

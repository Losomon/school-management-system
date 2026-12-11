/*
 * Branded preloader — Gospel Victory Academy
 * Minimal logo wordmark + progress bar. No artificial long delays.
 */

import { useState, useEffect, useRef } from 'react';
import { Logo } from './Logo';

interface PreloaderProps {
  children: React.ReactNode;
}

export function Preloader({ children }: PreloaderProps) {
  const [show, setShow] = useState(true);
  const [progress, setProgress] = useState(0);
  const raf = useRef<number | null>(null);
  const settle = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const start = Date.now();
    const duration = 700;
    const animate = () => {
      const elapsed = Date.now() - start;
      const p = Math.min(100, (elapsed / duration) * 100);
      setProgress(p);
      if (p < 100) {
        raf.current = requestAnimationFrame(animate);
      } else {
        settle.current = setTimeout(() => setShow(false), 300);
      }
    };
    raf.current = requestAnimationFrame(animate);
    return () => {
      if (raf.current != null) cancelAnimationFrame(raf.current);
      if (settle.current != null) clearTimeout(settle.current);
    };
  }, []);

  if (!show) return <>{children}</>;

  return (
    <div className="fixed inset-0 z-[100] bg-forest-700 text-white flex flex-col items-center justify-center transition-opacity duration-500">
      <div className="relative h-14 w-14 mb-6 rounded-2xl bg-gold-500 flex items-center justify-center shadow-2xl shadow-gold-500/40">
        <GraduationMark aria-hidden="true" />
        <div className="absolute inset-0 rounded-2xl border border-white/30" />
      </div>
      <div className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
        Gospel Victory<span className="text-gold-400"> Academy</span>
      </div>
      <div className="mt-8 w-64 h-1.5 rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full bg-gold-400"
          style={{ width: `${progress}%` }}
          transition="width 0.1s linear"
        />
      </div>
    </div>
  );
}

function GraduationMark() {
  return (
    <svg className="h-7 w-7 text-charcoal-900" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 2L2 7l10 5 10-5-10-5z" />
      <path d="M2 17l10 5 10-5" />
      <path d="M12 12L2 17l10-5" />
    </svg>
  );
}

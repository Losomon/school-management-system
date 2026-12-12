/*
 * Branded preloader — Gospel Victory Academy
 * Non-blocking: children render immediately (no withheld content, no fake progress).
 * The overlay dismisses itself on the next frames and ignores reduced-motion users entirely.
 */

import { useState, useEffect } from 'react';

interface PreloaderProps {
  children: React.ReactNode;
}

export function Preloader({ children }: PreloaderProps) {
  const [show, setShow] = useState(() =>
    typeof window !== 'undefined' && !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );

  useEffect(() => {
    if (!show) return;
    const t = setTimeout(() => setShow(false), 350);
    return () => clearTimeout(t);
  }, [show]);

  return (
    <>
      {children}
      {show && (
        <div
          className="pointer-events-none fixed inset-0 z-[100] flex items-center justify-center bg-forest-700 text-white animate-fade-in"
          aria-hidden="true"
        >
          <img src="/gva-mark.svg" alt="" className="h-14 w-14 rounded-[26%] shadow-2xl shadow-black/20 ring-1 ring-white/40" width="56" height="56" />
        </div>
      )}
    </>
  );
}

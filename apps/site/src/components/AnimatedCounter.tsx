/*
 * Animated counter — for verified statistics only.
 * Counts up when scrolled into view. Respects reduced motion.
 */

import { useRef, useEffect } from 'react';
import { countUp, formatNumber } from '../lib/animation';

interface AnimatedCounterProps {
  target: number;
  prefix?: string;
  suffix?: string;
  label: string;
  className?: string;
  icon?: React.ReactNode;
}

export function AnimatedCounter({ target, prefix, suffix, label, className, icon }: AnimatedCounterProps) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    countUp(ref.current, target, {
      prefix,
      suffix,
      duration: 1.4,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`text-center ${className ?? ''}`}>
      {icon && <div className="mx-auto mb-3 text-gold-600">{icon}</div>}
      <span ref={ref} className="text-4xl sm:text-5xl lg:text-6xl font-bold text-forest-700 font-sans">
        {prefix ?? ''}{formatNumber(target)}{suffix ?? ''}
      </span>
      <div className="mt-1 text-sm text-charcoal-600">{label}</div>
    </div>
  );
}

export default AnimatedCounter;

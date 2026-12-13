/*
 * Animation utilities — Gospel Victory Academy public site
 * GSAP + ScrollTrigger motion system. Respects prefers-reduced-motion.
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export const EASE = {
  expo: 'expo.out',
  smooth: 'power3.out',
  gentle: 'power2.out',
  back: 'back.out(1.4)',
};

export const DURATION = {
  fast: 0.35,
  base: 0.7,
  slow: 1.0,
};

/** Live check (not a module-load snapshot) so OS setting changes are honoured. */
export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
const prefersReduced = () => prefersReducedMotion();

/** Kill all ScrollTrigger instances created by this site (cleanup on unmount). */
let registeredTriggers: Array<{ kill: () => void }> = [];
export function registerTrigger(t: ReturnType<typeof ScrollTrigger.create>) {
  registeredTriggers.push(t);
}
export function killAllTriggers() {
  registeredTriggers.forEach((t) => t.kill());
  registeredTriggers = [];
}

/** Fade a container in on mount. */
export function fadeIn(element: HTMLElement | null, { duration = DURATION.base, delay = 0 } = {}) {
  if (!element || prefersReduced()) {
    if (element) gsap.set(element, { opacity: 1, y: 0 });
    return;
  }
  return gsap.from(element, {
    opacity: 0,
    y: 24,
    duration,
    delay,
    ease: EASE.smooth,
    clearProps: 'opacity,y',
  });
}

/** Reveal an element when scrolled into view. */
export function scrollReveal(
  element: HTMLElement | null,
  {
    variant = 'up',
    once = true,
    delay = 0,
    start = 'top 82%',
    duration = DURATION.base,
  }: { variant?: 'up' | 'down' | 'left' | 'right' | 'fade'; once?: boolean; delay?: number; start?: string; duration?: number } = {},
) {
  if (!element || prefersReduced()) {
    if (element) gsap.set(element, { opacity: 1, y: 0, x: 0 });
    return;
  }
  /* Tolerate legacy millisecond-style delays (e.g. delay={200}): GSAP delay
     is in seconds, so anything implausibly large is treated as ms. */
  const delaySec = delay > 5 ? delay / 1000 : delay;
  const from: GSAPTweenVars = { opacity: 0, delay: delaySec };
  /* Shorter travel on small screens: containers have only 16px of inset,
     so a 60px offset would push content past the viewport edge and widen
     the page before the reveal triggers. */
  const smallScreen = typeof window !== 'undefined' && window.innerWidth < 768;
  const side = smallScreen ? 20 : 60;
  const rise = smallScreen ? 24 : 40;
  if (variant === 'up') from.y = rise;
  else if (variant === 'down') from.y = -rise;
  else if (variant === 'left') from.x = -side;
  else if (variant === 'right') from.x = side;
  /* fromTo (not from): in dev StrictMode the effect remounts after a first
     tween has immediate-rendered the from-state, and gsap.from would record
     that polluted state (opacity 0) as its end value and never reveal. */
  const tween = gsap.fromTo(element, from, {
    opacity: 1,
    x: 0,
    y: 0,
    duration,
    ease: EASE.smooth,
    scrollTrigger: {
      trigger: element,
      start,
      once,
      toggleActions: once ? 'play none none none' : 'play none none reverse',
    },
  });
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}

/** Staggered reveal of children (direct elements) of a container. */
export function staggerReveal(
  container: HTMLElement | null,
  { selector = ':scope > *', once = true, stagger = 0.12, delay = 0, duration = DURATION.base }: any = {},
) {
  if (!container || prefersReduced()) {
    if (container) gsap.set(container.querySelectorAll(selector), { opacity: 1, y: 0 });
    return;
  }
  const tween = gsap.fromTo(
    container.querySelectorAll(selector),
    { opacity: 0, y: 30 },
    {
      opacity: 1,
      y: 0,
      duration,
      stagger,
      delay: delay > 5 ? delay / 1000 : delay,
      ease: EASE.smooth,
    scrollTrigger: {
      trigger: container,
      start: 'top 85%',
      once,
      toggleActions: once ? 'play none none none' : 'play none none reverse',
    },
  });
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}

/** Slow cinematic zoom on a background image. */
export function slowZoom(element: HTMLElement | null, { duration = 24 } = {}) {
  if (!element || prefersReduced()) return;
  gsap.to(element, { scale: 1.06, duration, ease: 'none', repeat: -1, yoyo: true });
}

/** Animated counter counting up to `target`. Triggers on scroll. */
export function countUp(element: HTMLElement | null, target: number, { duration = 1.4, prefix = '', suffix = '' } = {}) {
  if (!element || prefersReduced()) {
    if (element) element.textContent = `${prefix}${target}${suffix}`;
    return;
  }
  let tween: gsap.core.Tween | null = null;
  const ctrl = ScrollTrigger.create({
    trigger: element,
    start: 'top 88%',
    once: true,
    onEnter: () => {
      tween = gsap.fromTo(
        { value: 0 },
        { value: target },
        {
          duration,
          ease: EASE.smooth,
          snap: { value: 1 },
          onUpdate: () => {
            const v = Math.round(((tween as any)?.vars as any)?.value ?? 0);
            element.textContent = `${prefix}${v.toLocaleString()}${suffix}`;
          },
        },
      );
    },
  });
  registerTrigger(ctrl);
  return () => { tween?.kill(); ctrl.kill(); };
}

/** Pin a section for controlled storytelling (use sparingly). */
export function pinSection(element: HTMLElement | null, { start = 'top top', end = '+=100%' }: any = {}) {
  if (!element || prefersReduced()) return;
  const ctrl = ScrollTrigger.create({
    trigger: element,
    start,
    end,
    pin: true,
    pinSpacing: true,
    anticipatePin: 1,
  });
  registerTrigger(ctrl);
}

/** Animate a numeric value formatted with Intl.NumberFormat. */
export function formatNumber(n: number) {
  return new Intl.NumberFormat('en-KE').format(n);
}

interface GSAPTweenVars {
  opacity?: number;
  x?: number;
  y?: number;
  delay?: number;
  duration?: number;
  ease?: string;
  scrollTrigger?: any;
  onUpdate?: () => void;
  snap?: any;
}

/** Image clip reveal: clip-path from 0 to full height. */
export function clipReveal(element: HTMLElement | null, { once = true, delay = 0, duration = DURATION.slow }: any = {}) {
  if (!element || prefersReduced()) {
    if (element) gsap.set(element, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0% 100%)' });
    return;
  }
  const tween = gsap.fromTo(
    element,
    { clipPath: 'polygon(0 0, 100% 0, 100% 0, 0% 0)' },
    {
      clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0% 100%)',
      duration,
      delay,
      ease: EASE.expo,
      scrollTrigger: { trigger: element, start: 'top 80%', once, toggleActions: once ? 'play none none none' : 'play none none reverse' },
    },
  );
  return () => {
    tween.scrollTrigger?.kill();
    tween.kill();
  };
}

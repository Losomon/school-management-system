/**
 * Motion system (GSAP + ScrollTrigger). One language: things rise, masks open, depth moves slower than the page.
 * Everything runs inside gsap.matchMedia so `prefers-reduced-motion: reduce` gets NO animation and full content.
 */
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { litMotto } from './ui';

gsap.registerPlugin(ScrollTrigger);

const q = <T extends Element = HTMLElement>(root: ParentNode, s: string) =>
  Array.from(root.querySelectorAll<T>(s));

/** Branded preloader: short, only on the first visit of a session, never blocks longer than ~1.6 s. */
export function runPreloader(doc: Document, win: Window): Promise<void> {
  const html = doc.documentElement;
  const pre = doc.querySelector<HTMLElement>('[data-preloader]');
  if (!pre || !html.classList.contains('preloading')) return Promise.resolve();
  return new Promise((resolve) => {
    const bar = pre.querySelector<HTMLElement>('[data-bar]');
    const draw = pre.querySelector<SVGPathElement>('[data-draw]');
    const len = draw?.getTotalLength?.() ?? 200;
    if (draw) gsap.set(draw, { strokeDasharray: len, strokeDashoffset: len });
    const minDone = new Promise<void>((r) => {
      const tl = gsap.timeline({ onComplete: r });
      tl.to(draw ?? {}, { strokeDashoffset: 0, duration: 0.8, ease: 'power2.inOut' }, 0).to(
        bar ?? {},
        { scaleX: 1, duration: 0.9, ease: 'power2.inOut' },
        0,
      );
    });
    const loaded = new Promise<void>((r) => {
      if (doc.readyState === 'complete') r();
      else win.addEventListener('load', () => r(), { once: true });
    });
    const cap = new Promise<void>((r) => win.setTimeout(r, 1600));
    Promise.race([Promise.all([minDone, loaded]), cap]).then(() => {
      gsap.to(pre, {
        yPercent: -100,
        duration: 0.75,
        ease: 'power4.inOut',
        onComplete: () => {
          html.classList.remove('preloading');
          gsap.set(pre, { clearProps: 'all' });
          try {
            win.sessionStorage.setItem('gva-seen', '1');
          } catch {
            /* private mode */
          }
          resolve();
        },
      });
    });
  });
}

export function initMotion(doc: Document, win: Window): () => void {
  const html = doc.documentElement;
  html.classList.remove('anim-failed');
  (win as unknown as { __gvaReady?: boolean }).__gvaReady = true;
  const mm = gsap.matchMedia();

  mm.add('(prefers-reduced-motion: reduce)', () => {
    litMotto(doc);
  });

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    const fine = win.matchMedia('(pointer:fine)').matches;

    /* ---- header entrance + hero intro ---- */
    gsap.from('[data-header] .site-header__bar > *', {
      y: -28,
      opacity: 0,
      duration: 0.9,
      ease: 'power3.out',
      stagger: 0.08,
      delay: 0.1,
    });
    const hero = doc.querySelector('[data-hero]');
    if (hero) {
      const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
      tl.fromTo(
        '[data-hero] [data-parallax-bg]',
        { scale: 1.22 },
        { scale: 1.02, duration: 2.6, ease: 'power2.out' },
        0,
      )
        .to('[data-hero] .line > span', { y: 0, duration: 1.15, stagger: 0.13 }, 0.15)
        .fromTo(
          '[data-hero] [data-hero-fade]',
          { opacity: 0, y: 24 },
          { opacity: 1, y: 0, duration: 0.9, stagger: 0.12 },
          0.55,
        )
        .fromTo(
          '[data-hero] .hero__arch',
          { opacity: 0, y: 70, clipPath: 'inset(100% 0 0 0)' },
          { opacity: 1, y: 0, clipPath: 'inset(0% 0 0 0)', duration: 1.5, ease: 'power3.inOut' },
          0.3,
        );
      gsap.to('[data-hero] [data-parallax-bg]', {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: true },
      });
    }

    /* ---- depth: elements with data-parallax drift at their own speed ---- */
    q(doc, '[data-parallax]').forEach((el) => {
      const dist = Number(el.dataset.parallax) || 40;
      gsap.fromTo(
        el,
        { y: -dist },
        {
          y: dist,
          ease: 'none',
          scrollTrigger: {
            trigger: el.parentElement ?? el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.6,
          },
        },
      );
    });

    /* ---- reveals: staggered batches, image mask opens, inner image settles ---- */
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 90%',
      once: true,
      onEnter: (els) =>
        gsap.to(els, {
          opacity: 1,
          y: 0,
          duration: 1.05,
          ease: 'power3.out',
          stagger: 0.12,
          overwrite: true,
        }),
    });
    q(doc, '[data-clip]').forEach((el) => {
      gsap.to(el, {
        clipPath: 'inset(0 0 0% 0)',
        duration: 1.5,
        ease: 'power4.inOut',
        scrollTrigger: { trigger: el, start: 'top 88%', once: true },
      });
      const img = el.querySelector('img, .photo__art');
      if (img)
        gsap.fromTo(
          img,
          { scale: 1.25 },
          {
            scale: 1,
            duration: 2,
            ease: 'power3.out',
            scrollTrigger: { trigger: el, start: 'top 88%', once: true },
          },
        );
    });
    q(doc, '[data-clip] ~ *, .stack-img__sub').forEach(() => undefined);

    /* ---- motto: each word lights up as you scroll through it ---- */
    const words = q(doc, '[data-word]');
    if (words.length) {
      words.forEach((w) => {
        w.style.transition = 'none';
      });
      gsap.fromTo(
        words,
        { opacity: 0.2 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.5,
          scrollTrigger: {
            trigger: '[data-motto]',
            start: 'top 72%',
            end: 'bottom 62%',
            scrub: 0.5,
          },
        },
      );
      gsap.fromTo(
        '.motto__arches i',
        { yPercent: 30 },
        {
          yPercent: -10,
          stagger: 0.12,
          ease: 'none',
          scrollTrigger: {
            trigger: '[data-motto]',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 1,
          },
        },
      );
    }

    /* ---- timeline fill ---- */
    q(doc, '[data-timeline]').forEach((t) => {
      const fill = t.querySelector<HTMLElement>('.timeline__fill');
      if (fill)
        ScrollTrigger.create({
          trigger: t,
          start: 'top 70%',
          end: 'bottom 60%',
          scrub: true,
          onUpdate: (s) => fill.style.setProperty('--p', String(s.progress)),
        });
    });

    /* ---- journey: pinned & sequenced on desktop, highlight-as-you-go on mobile ---- */
    const jsec = doc.querySelector<HTMLElement>('[data-journey-section]');
    const steps = q(doc, '[data-journey] [data-step]');
    if (jsec && steps.length) {
      const activate = (i: number) =>
        steps.forEach((s, n) => s.classList.toggle('is-active', n === i));
      activate(0);
      const wide = win.matchMedia('(min-width: 64em)').matches;
      if (wide) {
        ScrollTrigger.create({
          trigger: jsec,
          start: 'top top+=40',
          end: `+=${steps.length * 45}%`,
          pin: true,
          scrub: true,
          onUpdate: (s) =>
            activate(Math.min(steps.length - 1, Math.floor(s.progress * steps.length))),
        });
      } else {
        steps.forEach((s, n) =>
          ScrollTrigger.create({
            trigger: s,
            start: 'top 60%',
            end: 'bottom 40%',
            onToggle: (t) => t.isActive && activate(n),
          }),
        );
      }
    }

    /* ---- counters (only render when verified statistics exist) ---- */
    q(doc, '[data-counter]').forEach((el) => {
      const to = Number(el.dataset.counter) || 0,
        obj = { v: 0 };
      gsap.to(obj, {
        v: to,
        duration: 2,
        ease: 'power2.out',
        onUpdate: () => {
          el.textContent = Math.round(obj.v).toLocaleString('en-KE');
        },
        scrollTrigger: { trigger: el, start: 'top 85%', once: true },
      });
    });

    /* ---- gallery: filtered photos re-enter with a soft stagger ---- */
    const onFilter = (e: Event) => {
      const items = (e as CustomEvent<{ items: HTMLElement[] }>).detail?.items ?? [];
      gsap.fromTo(
        items,
        { opacity: 0, y: 36, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          ease: 'power3.out',
          stagger: 0.05,
          clearProps: 'transform',
        },
      );
    };
    doc.addEventListener('gva:after-filter', onFilter);

    /* ---- magnetic primary buttons (fine pointers only) ---- */
    const cleanups: (() => void)[] = [() => doc.removeEventListener('gva:after-filter', onFilter)];
    if (fine) {
      q(doc, '.hero .btn, [data-cta] .btn, .header-cta').forEach((b) => {
        const x = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' }),
          y = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
        const move = (e: MouseEvent) => {
          const r = b.getBoundingClientRect();
          x((e.clientX - (r.left + r.width / 2)) * 0.18);
          y((e.clientY - (r.top + r.height / 2)) * 0.28);
        };
        const leave = () => {
          x(0);
          y(0);
        };
        b.addEventListener('mousemove', move);
        b.addEventListener('mouseleave', leave);
        cleanups.push(() => {
          b.removeEventListener('mousemove', move);
          b.removeEventListener('mouseleave', leave);
        });
      });
    }

    const refresh = () => ScrollTrigger.refresh();
    win.addEventListener('load', refresh);
    cleanups.push(() => win.removeEventListener('load', refresh));
    return () => cleanups.forEach((c) => c());
  });

  return () => {
    mm.revert();
    ScrollTrigger.getAll().forEach((t) => t.kill());
  };
}

import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react';
import { siteInfo } from '../content/site';
import { Logo } from './Logo';

const primaryLinks = [
  { label: 'Our story', href: '/about' },
  { label: 'Learning', href: '/academics' },
  { label: 'Stories', href: '/news' },
  { label: 'Gallery', href: '/gallery' },
  { label: 'Contact', href: '/contact' },
];

const exploreLinks = [
  { label: 'Student life', href: '/student-life', note: 'Beyond the classroom' },
  { label: 'Our campus', href: '/facilities', note: 'Spaces to learn and grow' },
];

const mobileLinks = [
  { label: 'Home', href: '/' },
  ...primaryLinks,
  ...exploreLinks,
  { label: 'Admissions', href: '/admissions' },
];

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [exploreOpen, setExploreOpen] = useState(false);
  const location = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const exploreRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    const updateScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', updateScroll, { passive: true });
    updateScroll();
    return () => window.removeEventListener('scroll', updateScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setExploreOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    menuRef.current?.querySelector<HTMLElement>('button, a')?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (event.key !== 'Tab' || !menuRef.current) return;
      const focusable = Array.from(
        menuRef.current.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
      );
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  useEffect(() => {
    if (!exploreOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!exploreRef.current?.contains(event.target as Node)) setExploreOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setExploreOpen(false);
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [exploreOpen]);

  const isExploreActive = exploreLinks.some(({ href }) => location.pathname.startsWith(href));

  return (
    <header className={`site-header sticky top-0 z-50 ${scrolled ? 'site-header-scrolled' : ''}`}>
      <div className="hidden border-b border-forest-800 bg-forest-900 text-forest-100 sm:block">
        <div className="container-site flex h-8 items-center justify-between text-xs font-semibold uppercase tracking-[0.16em]">
          <span>{siteInfo.address}</span>
          <span className="text-gold-300">{siteInfo.tagline}</span>
        </div>
      </div>

      <div className="container-site">
        <div className="flex h-[4.5rem] items-center justify-between gap-5 lg:h-[5.25rem]">
          <Logo size="small" />

          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
            {primaryLinks.slice(0, 2).map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) => `site-nav-link ${isActive ? 'site-nav-link-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}

            <div className="relative" ref={exploreRef}>
              <button
                type="button"
                className={`site-nav-link inline-flex items-center gap-1 ${isExploreActive || exploreOpen ? 'site-nav-link-active' : ''}`}
                aria-expanded={exploreOpen}
                aria-haspopup="true"
                onClick={() => setExploreOpen((open) => !open)}
              >
                Explore <ChevronDown className={`h-3.5 w-3.5 transition-transform ${exploreOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
              </button>
              {exploreOpen && (
                <div className="site-nav-popover" role="group" aria-label="Explore the academy">
                  {exploreLinks.map((item) => (
                    <NavLink
                      key={item.href}
                      to={item.href}
                      className={({ isActive }) => `site-nav-popover-link ${isActive ? 'site-nav-popover-link-active' : ''}`}
                      onClick={() => setExploreOpen(false)}
                    >
                      <span>{item.label}</span>
                      <span className="text-xs font-normal text-charcoal-500">{item.note}</span>
                    </NavLink>
                  ))}
                </div>
              )}
            </div>

            {primaryLinks.slice(2).map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) => `site-nav-link ${isActive ? 'site-nav-link-active' : ''}`}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 lg:flex">
            <Link to="/admissions" className="site-nav-cta">
              Start an enquiry <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <button
            ref={menuButtonRef}
            type="button"
            className="site-menu-trigger lg:hidden"
            onClick={() => setMobileOpen(true)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-navigation"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
            <span className="hidden sm:inline">Menu</span>
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div
          ref={menuRef}
          id="mobile-navigation"
          className="site-mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
        >
          <div className="flex items-center justify-between">
            <Logo tone="light" size="small" />
            <button type="button" className="site-menu-close" onClick={closeMenu} aria-label="Close navigation menu">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.2em] text-gold-300">{siteInfo.tagline}</p>
          <nav className="mt-5" aria-label="Mobile navigation">
            <ul className="divide-y divide-white/10">
              {mobileLinks.map((item, index) => (
                <li key={item.href}>
                  <NavLink
                    to={item.href}
                    end={item.href === '/'}
                    className={({ isActive }) => `site-mobile-link ${isActive ? 'site-mobile-link-active' : ''}`}
                    onClick={closeMenu}
                  >
                    <span className="site-mobile-link-number">{String(index + 1).padStart(2, '0')}</span>
                    {item.label}
                    <ArrowDownRight className="ml-auto h-4 w-4 opacity-40" aria-hidden="true" />
                  </NavLink>
                </li>
              ))}
            </ul>
          </nav>
          <Link to="/contact" className="mt-auto inline-flex items-center gap-2 text-sm text-forest-100 underline decoration-gold-400 underline-offset-4" onClick={closeMenu}>
            Ask us a question <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </header>
  );
}

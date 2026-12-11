/*
 * Premium site header — Gospel Victory Academy
 * Transparent over hero, solid on scroll, active indicators, accessible mobile menu.
 */

import { Link, useLocation, NavLink } from 'react-router-dom';
import { useState, useEffect, useRef, useCallback } from 'react';
import { Menu, X, Phone, Mail, MapPin, Clock } from 'lucide-react';
import { Logo } from './Logo';

const navigation = [
  { name: 'Home', href: '/' },
  { name: 'About Us', href: '/about' },
  { name: 'Academics', href: '/academics' },
  { name: 'Student Life', href: '/student-life' },
  { name: 'Facilities', href: '/facilities' },
  { name: 'News & Events', href: '/news' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Contact', href: '/contact' },
];

const contactInfo = {
  address: 'Mathare, Nairobi, Kenya',
  phone: '+254 700 000 000',
  email: 'info@gospelvictory.ac.ke',
};

export function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [transparency, setTransparency] = useState(true);
  const location = useLocation();
  const heroRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      const inHero = heroRef.current ? y < (heroRef.current.clientHeight || 0) * 0.6 : false;
      setScrolled(y > 20);
      setTransparency(inHero && y < 60);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeMenu = useCallback(() => setMobileOpen(false), []);

  useEffect(() => {
    closeMenu();
  }, [location.pathname, closeMenu]);

  // Trap focus inside mobile menu when open
  useEffect(() => {
    if (!mobileOpen || !navRef.current) return;
    const focusable = navRef.current.querySelectorAll<HTMLElement>('a, button');
    if (focusable.length) focusable[0].focus();
    return () => {};
  }, [mobileOpen]);

  const isActive = (href: string) => location.pathname === href || (href !== '/' && location.pathname.startsWith(`${href}/`));

  return (
    <>
        <header
          className={`sticky top-0 z-50 transition-all duration-300 ease-smooth ${
            scrolled ? 'bg-white/90 backdrop-blur-md border-b border-charcoal-100' : 'bg-transparent'
          }`}
          aria-label="Site header"
        >
        <div className="container-site">
          <div className="flex h-16 sm:h-20 items-center justify-between">
            <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="Gospel Victory Academy Home">
              <Logo size={scrolled ? 'small' : 'medium'} />
            </Link>

            <div className="hidden md:flex md:items-center md:gap-8">
              {navigation.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.href}
                  end={item.name === 'Home'}
                  className={({ isActive }) =>
                    `nav-link transition-colors duration-200 ${
                      isActive ? 'nav-link-active' : 'text-charcoal-600 hover:text-forest-700'
                    }`
                  }
                  onClick={closeMenu}
                >
                  {item.name}
                </NavLink>
              ))}
            </div>

            <div className="hidden md:flex md:items-center md:gap-3">
              <Link to="/admissions" className="btn-primary">
                Admissions
              </Link>
            </div>

            <button
              className="md:hidden p-2.5 rounded-xl text-charcoal-600 hover:bg-charcoal-100 focus:outline-none focus:ring-2 focus:ring-forest-600 focus:ring-offset-2"
              onClick={() => setMobileOpen((o) => !o)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div
            id="mobile-menu"
            className="fixed inset-0 z-[60] bg-charcoal-900/98 backdrop-blur-sm flex flex-col"
            role="menu"
            tabindex="-1"
          >
            <div className="flex flex-1 items-center justify-center px-6 sm:px-12 text-center space-y-8">
              <div className="flex items-center gap-2 shrink-0 mx-auto mb-2">
                <Logo size="medium" className="text-white" />
              </div>
              <nav role="none" aria-label="Mobile navigation">
                <ul className="flex flex-col gap-1" ref={navRef}>
                  {navigation.map((item) => (
                    <li key={item.name} role="none">
                      <NavLink
                        to={item.href}
                        end={item.name === 'Home'}
                        className={({ isActive }) =>
                          `block px-4 py-4 text-xl font-medium rounded-xl transition-colors ${
                            isActive ? 'bg-forest-700 text-white' : 'text-charcoal-300 hover:text-white hover:bg-charcoal-900/50'
                          }`
                        }
                        onClick={closeMenu}
                      >
                        {item.name}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </nav>
              <div className="mt-4">
                <Link to="/admissions" className="btn-gold block w-auto text-center">
                  Admissions Enquiry
                </Link>
              </div>
              <div className="space-y-3 text-sm text-charcoal-400">
                <div className="flex items-center justify-center gap-2">
                  <Phone className="h-5 w-5 text-charcoal-500" aria-hidden="true" />
                  <a href={`tel:${contactInfo.phone}`} className="text-charcoal-300 hover:text-white transition-colors">
                    {contactInfo.phone}
                  </a>
                </div>
                <div className="flex items-center justify-center gap-2">
                  <Mail className="h-5 w-5 text-charcoal-500" aria-hidden="true" />
                  <a href={`mailto:${contactInfo.email}`} className="text-charcoal-300 hover:text-white transition-colors">
                    {contactInfo.email}
                  </a>
                </div>
              </div>
              <button onClick={closeMenu} className="mt-8 text-xs text-charcoal-500 hover:text-white underline underline-offset-4">
                Close menu
              </button>
            </div>
          </div>
        )}
      </header>

      {/* Contact strip shown on scrolled/solid header */}
      {scrolled && (
        <div className={`sticky top-0 z-40 transition-all duration-300 ${transparency ? 'bg-white/90 backdrop-blur' : 'bg-charcoal-900/90'}`}>
          <div className="container-site">
              <div className="flex flex-wrap items-center gap-6 sm:gap-10 py-2.5 sm:py-3 text-xs sm:text-sm">
                <div className="flex items-center gap-2 text-charcoal-600">
                <MapPin className="h-4 w-4 text-forest-700" aria-hidden="true" />
                <span className={transparency ? 'text-charcoal-600' : 'text-charcoal-300'}>{contactInfo.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-forest-700" aria-hidden="true" />
                <a href={`tel:${contactInfo.phone}`} className={transparency ? 'text-forest-700 font-medium hover:text-forest-800' : 'text-gold-300 hover:text-white'}>
                  {contactInfo.phone}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-charcoal-500" aria-hidden="true" />
                <span className={transparency ? 'text-charcoal-600' : 'text-charcoal-400'}>Mon–Fri 7:30 AM – 4:30 PM</span>
              </div>
              <div className="ml-auto flex items-center gap-3">
                <Link to="/admissions" className="btn-outline px-4 py-2 text-sm">
                  Admissions
                </Link>
                <Link to="/contact" className="btn-primary px-4 py-2 text-sm">
                  Contact Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

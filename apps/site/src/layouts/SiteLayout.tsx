import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu, X, GraduationCap, MapPin, Phone, Mail, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';
import { useState, useEffect } from 'react';

const navigation = [
  { name: 'Home', href: '/' },
  { name: 'About Us', href: '/about' },
  { name: 'Academics', href: '/academics' },
  { name: 'Our Community', href: '/student-life' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'News', href: '/news' },
  { name: 'Contact', href: '/contact' },
];

const contactInfo = {
  address: 'Mathare, Nairobi, Kenya',
  phone: '+254 700 000 000',
  email: 'info@gospelvictory.ac.ke',
};

export function SiteLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="min-h-screen flex flex-col">
      <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-sm' : 'bg-white/95 backdrop-blur-md'}`}>
        <nav className="container-site" aria-label="Main navigation">
          <div className="flex h-16 sm:h-20 items-center justify-between">
            <Link to="/" className="flex items-center gap-2 shrink-0" aria-label="Gospel Victory Academy Home">
              <div className="h-8 w-8 rounded-lg bg-forest-700 flex items-center justify-center">
                <GraduationCap className="h-5 w-5 text-white" aria-hidden="true" />
              </div>
              <span className="font-display font-semibold text-xl text-charcoal-900 hidden sm:block">
                Gospel Victory Academy
              </span>
              <span className="font-display font-semibold text-xl text-charcoal-900 sm:hidden">
                GVA
              </span>
            </Link>

            <div className="hidden md:flex md:items-center md:gap-1">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  to={item.href}
                  className={`nav-link ${location.pathname === item.href ? 'nav-link-active' : ''}`}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            <div className="hidden md:flex md:items-center md:gap-3">
              <Link to="/admissions" className="btn-site-primary">
                Apply for Admission
              </Link>
            </div>

            <button
              className="md:hidden p-2 rounded-lg text-charcoal-600 hover:bg-charcoal-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-menu"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>

          {mobileMenuOpen && (
            <div id="mobile-menu" className="md:hidden py-4 border-t border-charcoal-100 animate-slide-in">
              <div className="flex flex-col gap-2">
                {navigation.map((item) => (
                  <Link
                    key={item.name}
                    to={item.href}
                    className={`nav-link px-0 ${location.pathname === item.href ? 'nav-link-active' : ''}`}
                  >
                    {item.name}
                  </Link>
                ))}
                <Link to="/admissions" className="btn-site-primary mt-2 w-full text-center">
                  Apply for Admission
                </Link>
              </div>
            </div>
          )}
        </nav>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="footer" role="contentinfo">
        <div className="container-site py-16 lg:py-24">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
            <div className="lg:col-span-2">
              <Link to="/" className="flex items-center gap-2 mb-6" aria-label="Gospel Victory Academy Home">
                <div className="h-10 w-10 rounded-lg bg-gold-400 flex items-center justify-center">
                  <GraduationCap className="h-6 w-6 text-charcoal-900" aria-hidden="true" />
                </div>
                <span className="font-display font-semibold text-2xl text-white">Gospel Victory Academy</span>
              </Link>
              <p className="text-charcoal-300 max-w-xs mb-6">
                A community-focused CBC school in Mathare, Nairobi — building knowledge, nurturing character and creating opportunities for every learner since 2015.
              </p>
              <div className="flex gap-4">
                <a href="#" className="text-charcoal-400 hover:text-white transition-colors" aria-label="Facebook">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="text-charcoal-400 hover:text-white transition-colors" aria-label="Twitter">
                  <Twitter className="h-5 w-5" />
                </a>
                <a href="#" className="text-charcoal-400 hover:text-white transition-colors" aria-label="Instagram">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="text-charcoal-400 hover:text-white transition-colors" aria-label="LinkedIn">
                  <Linkedin className="h-5 w-5" />
                </a>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Quick Links</h3>
              <nav aria-label="Footer quick links">
                <ul className="space-y-3">
                  {navigation.slice(0, 6).map((item) => (
                    <li key={item.name}>
                      <Link to={item.href} className="footer-link">
                        {item.name}
                      </Link>
                    </li>
                  ))}
                  <li>
                    <Link to="/admissions" className="footer-link">
                      Admissions
                    </Link>
                  </li>
                </ul>
              </nav>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Contact Us</h3>
              <address className="not-italic space-y-3 text-charcoal-300">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 flex-shrink-0 mt-0.5 text-gold-400" aria-hidden="true" />
                  <span>{contactInfo.address}</span>
                </div>
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5 flex-shrink-0 text-gold-400" aria-hidden="true" />
                  <a href={`tel:${contactInfo.phone}`} className="footer-link">{contactInfo.phone}</a>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5 flex-shrink-0 text-gold-400" aria-hidden="true" />
                  <a href={`mailto:${contactInfo.email}`} className="footer-link">{contactInfo.email}</a>
                </div>
              </address>
            </div>

            <div>
              <h3 className="font-semibold text-white mb-4">Office Hours</h3>
              <ul className="space-y-2 text-charcoal-300">
                <li>Monday – Friday: 7:30 AM – 4:30 PM</li>
                <li>Saturday: 8:00 AM – 12:00 PM</li>
                <li>Sunday: Closed</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-charcoal-800 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-charcoal-400 text-sm">
              © {new Date().getFullYear()} Gospel Victory Academy. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm text-charcoal-400">
              <Link to="/policies/privacy" className="footer-link">Privacy Policy</Link>
              <Link to="/policies/terms" className="footer-link">Terms of Service</Link>
              <Link to="/policies/safeguarding" className="footer-link">Safeguarding</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
import { ArrowUpRight, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import { siteInfo } from '../content/site';
import { Logo } from './Logo';

const navigation = [
  { name: 'Our story', href: '/about' },
  { name: 'Learning', href: '/academics' },
  { name: 'Student life', href: '/student-life' },
  { name: 'Our campus', href: '/facilities' },
  { name: 'News & events', href: '/news' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Admissions', href: '/admissions' },
];

export function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="container-site py-14 sm:py-18 lg:py-24">
        <div className="grid gap-12 border-b border-white/10 pb-12 lg:grid-cols-[1.4fr_0.8fr_1fr] lg:gap-16 lg:pb-16">
          <div>
            <Logo tone="light" size="medium" />
            <p className="mt-6 max-w-md text-sm leading-7 text-charcoal-300">
              A community-focused CBC school in Mathare, Nairobi — building knowledge, nurturing character and creating opportunities for every learner.
            </p>
            <p className="mt-6 font-display text-2xl italic text-gold-300">{siteInfo.tagline}</p>
          </div>

          <nav aria-label="Footer navigation">
            <h2 className="mb-5 font-body text-xs font-bold uppercase tracking-[0.18em] text-gold-300">Explore</h2>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-3 text-sm sm:grid-cols-1">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="footer-link no-underline">{item.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="mb-5 font-body text-xs font-bold uppercase tracking-[0.18em] text-gold-300">Start a conversation</h2>
            <p className="max-w-sm text-sm leading-7 text-charcoal-300">
              Have a question about learning, admissions or arranging a visit? Send the academy a message and the team can guide you.
            </p>
            <Link to="/contact" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-white underline decoration-gold-400 underline-offset-4 hover:text-gold-200">
              Contact the school <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div className="mt-7 flex items-start gap-3 text-sm text-charcoal-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
              <span>{siteInfo.address}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-5 pt-7 text-xs text-charcoal-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Gospel Victory Academy. All rights reserved.</p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link to="/policies/privacy" className="footer-link no-underline">Privacy</Link>
            <Link to="/policies/terms" className="footer-link no-underline">Terms</Link>
            <Link to="/policies/safeguarding" className="footer-link no-underline">Safeguarding</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

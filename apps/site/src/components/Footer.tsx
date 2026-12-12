import { ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import { siteInfo, contactDetails, siteNavigation, copyrightHolder } from '../content/site';
import { Logo } from './Logo';

const academicLinks = [
  { name: 'Academics', href: '/academics' },
  { name: 'Admissions', href: '/admissions' },
  { name: 'Student Life', href: '/student-life' },
  { name: 'Facilities', href: '/facilities' },
  { name: 'Gallery', href: '/gallery' },
];

export function Footer() {
  return (
    <footer className="bg-forest-900 text-forest-100" role="contentinfo">
      <div className="container-site py-14 sm:py-18 lg:py-24">
        <div className="grid gap-12 border-b border-white/10 pb-12 lg:grid-cols-[1.4fr_0.8fr_1fr] lg:gap-16 lg:pb-16">
          <div>
            <Logo tone="light" size="large" />
            <p className="mt-6 max-w-md text-sm leading-7 text-forest-100/80">
              A community-focused CBC school in Mathare, Nairobi — building knowledge, nurturing character and creating opportunities for every learner.
            </p>
            <p className="mt-6 font-display text-2xl italic text-gold-300">{siteInfo.tagline}</p>
          </div>

          <nav aria-label="Footer navigation">
            <p className="footer-eyebrow">Explore</p>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-3 text-sm sm:grid-cols-1">
              {siteNavigation.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="footer-link no-underline">{item.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="footer-eyebrow">Academy links</p>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-3 text-sm sm:grid-cols-1">
              {academicLinks.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="footer-link no-underline">{item.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="grid gap-12 pt-10 lg:grid-cols-2 lg:items-center">
          <div className="flex flex-col gap-3 text-sm text-forest-100/80">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
              <span>{contactDetails.address}</span>
            </div>
            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
              <span>{contactDetails.telephone}</span>
            </div>
            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
              <a href={`mailto:${contactDetails.email}`} className="no-underline hover:text-gold-300">{contactDetails.email}</a>
            </div>
            <div className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
              <span>{contactDetails.officeHours}</span>
            </div>
          </div>
          <div className="flex items-center gap-4 text-sm text-forest-100/80">
            <Link to="/contact" className="inline-flex items-center gap-2 text-sm font-semibold text-white underline decoration-gold-400 underline-offset-4 hover:text-gold-200">
              Contact the school <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="flex flex-col gap-5 pt-12 text-sm text-forest-100/70 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {copyrightHolder}. All rights reserved.</p>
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

/*
 * Footer — Gospel Victory Academy
 * Editorial closing band: oversized brand statement, navigation columns,
 * icon-chip contact details, and a visit call-to-action strip.
 */

import { ArrowUp, ArrowUpRight, Clock, Mail, MapPin, Phone } from 'lucide-react';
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

/** Present "[VERIFY] …" placeholders honestly, without the internal marker. */
function pendingValue(value: string) {
  if (!value.startsWith('[VERIFY]')) return value;
  return value.replace('[VERIFY]', '').trim();
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden bg-forest-950 text-forest-100" role="contentinfo">
      <div className="h-px bg-gradient-to-r from-transparent via-gold-500/80 to-transparent" aria-hidden="true" />
      <span
        className="pointer-events-none absolute -bottom-8 right-2 select-none font-display text-[10rem] font-semibold leading-none text-white/[0.03] sm:text-[14rem]"
        aria-hidden="true"
      >
        GVA
      </span>

      <div className="container-site relative">
        {/* Brand statement band */}
        <div className="grid gap-10 border-b border-white/10 py-14 sm:py-16 lg:grid-cols-2 lg:items-end lg:gap-16">
          <div>
            <Logo tone="light" size="large" />
            <p className="mt-6 max-w-md text-sm leading-7 text-forest-100/75">
              A community-focused CBC school in Mathare, Nairobi — building knowledge, nurturing character and
              creating opportunities for every learner.
            </p>
          </div>
          <p className="font-display text-3xl font-medium italic leading-snug text-gold-300 sm:text-4xl lg:text-right lg:text-[2.6rem]">
            {siteInfo.tagline}
          </p>
        </div>

        {/* Visit strip */}
        <div className="flex flex-col gap-6 border-b border-white/10 py-9 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-display text-2xl text-white">
            Come and see the academy <span className="italic text-gold-300">in Mathare.</span>
          </p>
          <Link to="/contact" className="btn-gold group shrink-0">
            Plan Your Visit
            <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </Link>
        </div>

        {/* Links + contact */}
        <div className="grid gap-12 py-12 sm:py-14 lg:grid-cols-[1.2fr_0.7fr_0.8fr_1.1fr] lg:gap-14">
          <nav aria-label="Footer navigation">
            <p className="footer-eyebrow">Explore</p>
            <ul className="space-y-3 text-[15px]">
              {siteNavigation.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="footer-link no-underline hover:text-gold-300">{item.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className="footer-eyebrow">Academy links</p>
            <ul className="space-y-3 text-[15px]">
              {academicLinks.map((item) => (
                <li key={item.href}>
                  <Link to={item.href} className="footer-link no-underline hover:text-gold-300">{item.name}</Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-2">
            <p className="footer-eyebrow">Contact the academy</p>
            <ul className="grid gap-x-8 gap-y-5 text-[15px] text-forest-100/80 sm:grid-cols-2">
              <li className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/50 text-gold-300" aria-hidden="true">
                  <MapPin className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-gold-400">Location</span>
                  <span className="mt-1 block leading-relaxed">{pendingValue(contactDetails.address)}</span>
                </span>
              </li>
              <li className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/50 text-gold-300" aria-hidden="true">
                  <Phone className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-gold-400">Telephone</span>
                  <span className="mt-1 block leading-relaxed">{pendingValue(contactDetails.telephone)}</span>
                </span>
              </li>
              <li className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/50 text-gold-300" aria-hidden="true">
                  <Mail className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-gold-400">Email</span>
                  <a
                    href={`mailto:${contactDetails.email}`}
                    className="mt-1 block leading-relaxed no-underline hover:text-gold-300"
                  >
                    {pendingValue(contactDetails.email)}
                  </a>
                </span>
              </li>
              <li className="flex items-start gap-3.5">
                <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold-400/50 text-gold-300" aria-hidden="true">
                  <Clock className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-xs font-bold uppercase tracking-[0.16em] text-gold-400">Office hours</span>
                  <span className="mt-1 block leading-relaxed">{pendingValue(contactDetails.officeHours)}</span>
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="flex flex-col gap-5 border-t border-white/10 py-8 text-sm text-forest-100/65 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {copyrightHolder}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <Link to="/policies/privacy" className="footer-link no-underline hover:text-gold-300">Privacy</Link>
            <Link to="/policies/terms" className="footer-link no-underline hover:text-gold-300">Terms</Link>
            <Link to="/policies/safeguarding" className="footer-link no-underline hover:text-gold-300">Safeguarding</Link>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1.5 font-semibold text-gold-300 transition-colors hover:text-gold-200"
              aria-label="Back to top"
            >
              Top <ArrowUp className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}

/*
 * Site footer — Gospel Victory Academy
 */

import { Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Facebook,
  X,
  Instagram,
  Linkedin,
  GraduationCap,
} from 'lucide-react';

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

export function Footer() {
  return (
    <footer className="footer" role="contentinfo">
      <div className="container-site py-16 lg:py-24">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-5">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-6" aria-label="Gospel Victory Academy Home">
              <div className="relative h-10 w-10 rounded-2xl bg-gold-500 flex items-center justify-center shadow-lg shadow-gold-500/30">
                <GraduationCap className="h-6 w-6 text-charcoal-900" aria-hidden="true" />
                <div className="absolute inset-0 rounded-2xl border border-white/30" />
              </div>
              <span className="font-display font-semibold text-2xl sm:text-3xl text-white">
                Gospel Victory<span className="text-gold-400"> Academy</span>
              </span>
            </Link>
            <p className="text-charcoal-300 max-w-xs mb-6 leading-relaxed">
              A community-focused CBC school in Mathare, Nairobi — building knowledge, nurturing character and
              creating opportunities for every learner.
            </p>
            <div className="flex gap-4">
              <a href="#" className="text-charcoal-400 hover:text-white transition-colors" aria-label="Facebook" target="_blank" rel="noopener noreferrer">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="#" className="text-charcoal-400 hover:text-white transition-colors" aria-label="X (Twitter)" target="_blank" rel="noopener noreferrer">
                <X className="h-5 w-5" />
              </a>
              <a href="#" className="text-charcoal-400 hover:text-white transition-colors" aria-label="Instagram" target="_blank" rel="noopener noreferrer">
                <Instagram className="h-5 w-5" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Quick Links</h3>
            <nav aria-label="Footer quick links">
              <ul className="space-y-3">
                {navigation.map((item) => (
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
                <MapPin className="h-5 w-5 flex-shrink-0 mt-0.5 text-gold-500" aria-hidden="true" />
                <span>{contactInfo.address}</span>
              </div>
              <div className="flex items-center gap-3">
                <Phone className="h-5 w-5 flex-shrink-0 text-gold-500" aria-hidden="true" />
                <a href={`tel:${contactInfo.phone}`} className="footer-link hover:underline">
                  {contactInfo.phone}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Mail className="h-5 w-5 flex-shrink-0 text-gold-500" aria-hidden="true" />
                <a href={`mailto:${contactInfo.email}`} className="footer-link hover:underline">
                  {contactInfo.email}
                </a>
              </div>
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 flex-shrink-0 text-gold-500" aria-hidden="true" />
                <span className="text-charcoal-300">Mon–Fri 7:30 AM – 4:30 PM · Sat 8:00 AM – 12:00 PM</span>
              </div>
            </address>
          </div>

          <div>
            <h3 className="font-semibold text-white mb-4">Policies</h3>
            <ul className="space-y-3">
              <li>
                <Link to="/policies/privacy" className="footer-link hover:underline">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/policies/terms" className="footer-link hover:underline">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link to="/policies/safeguarding" className="footer-link hover:underline">
                  Safeguarding
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-charcoal-800 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-charcoal-400 text-sm">
            © {new Date().getFullYear()} Gospel Victory Academy. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-6 text-sm text-charcoal-400">
            <Link to="/policies/privacy" className="footer-link hover:underline">
              Privacy Policy
            </Link>
            <Link to="/policies/terms" className="footer-link hover:underline">
              Terms of Service
            </Link>
            <Link to="/policies/safeguarding" className="footer-link hover:underline">
              Safeguarding
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

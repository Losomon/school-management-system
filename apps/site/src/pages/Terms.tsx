/*
 * Terms of Service — Gospel Victory Academy
 * Placeholder content pending school approval.
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  Head,
} from '@/components';
import { fadeIn } from '@/lib/animation';
import { siteInfo } from '@/content/site';

export function Terms() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Head
        title="Terms of Service"
        description="Terms of service governing the use of the Gospel Victory Academy website."
        path="/policies/terms"
        image="/images/og-default.jpg"
      />
      <section className="relative overflow-hidden" aria-labelledby="terms-heading">
        <div className="absolute inset-0 z-0">
          <img
            src={unsplash('photo-1509062522246-3755977927d7')}
            alt="Gospel Victory Academy"
            className="h-[400px] sm:h-[600px] w-full object-cover animate-slow-zoom"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-800/40 to-transparent" />
        </div>
        <div className="relative z-10 container-site px-4 sm:px-6 lg:px-8 py-20 sm:py-32 lg:py-40 text-center">
          <span className="section-eyebrow mx-auto mb-4">Policies</span>
          <h1 id="terms-heading" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight mb-6">
            Terms of Service
          </h1>
          <p className="text-lg sm:text-xl text-gold-100/90 max-w-2xl mx-auto leading-relaxed">
            Terms governing the use of the Gospel Victory Academy website.
          </p>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="content-heading">
        <div className="container-site">
          <article className="max-w-3xl mx-auto text-charcoal-600 leading-relaxed space-y-8 py-16 sm:py-24">
            <ScrollReveal variant="up" once>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Acceptance of Terms</h2>
              <p>
                By accessing and using the Gospel Victory Academy website, you agree to these terms of service. If you
                do not agree, please do not use the website.
              </p>
              <p className="text-xs text-charcoal-500 mt-4">
                * These terms are a draft placeholder pending school approval and legal review.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="up" once delay={100}>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Use of the Website</h2>
              <p>
                The website and its content are provided for general information about the school. You may not use the
                site for any unlawful purpose or in a way that could damage, disable or overburden it.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="up" once delay={200}>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Content and Intellectual Property</h2>
              <p>
                All content on this website, including text, images and branding, is owned by Gospel Victory Academy or
                used with permission. It may not be reproduced without written consent.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="up" once delay={300}>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Contact Forms and Submissions</h2>
              <p>
                Information submitted through contact and admissions forms is handled in accordance with our Privacy
                Policy. We do not guarantee admission or a place based on website enquiries.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="up" once delay={400}>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Limitation of Liability</h2>
              <p>
                The school provides information on the website "as is" without warranties. The school is not liable for
                any loss arising from use of the website or reliance on its content.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="up" once delay={500}>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Changes to These Terms</h2>
              <p>
                The school may update these terms from time to time. Continued use of the website constitutes
                acceptance of the updated terms.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="up" once delay={600}>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Contact Us</h2>
              <p>
                For questions about these terms, contact:{' '}
                <a href={`mailto:${siteInfo.email}`} className="text-forest-700 font-medium underline hover:text-forest-800">
                  {siteInfo.email}
                </a>{' '}
                or call {siteInfo.phone}.
              </p>
            </ScrollReveal>
          </article>
        </div>
      </section>

      <CTASection
        eyebrow="Terms"
        title="Questions About These Terms?"
        description="Contact the school with any enquiry about our terms of service."
        primary={{ label: 'Contact the School', href: '/contact' }}
        secondary={{ label: 'Privacy Policy', href: '/policies/privacy' }}
        variant="charcoal"
      />
    </>
  );
}

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

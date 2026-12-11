/*
 * Privacy Policy — Gospel Victory Academy
 * Placeholder content pending school approval. Describes actual site practices (contact form).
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

export function Privacy() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Head
        title="Privacy Policy"
        description="Privacy policy of Gospel Victory Academy — how we collect, use and protect personal information."
        path="/policies/privacy"
        image="/images/og-default.jpg"
      />
      <section className="relative overflow-hidden" aria-labelledby="privacy-heading">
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
          <h1 id="privacy-heading" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight mb-6">
            Privacy Policy
          </h1>
          <p className="text-lg sm:text-xl text-gold-100/90 max-w-2xl mx-auto leading-relaxed">
            How Gospel Victory Academy collects, uses and protects personal information.
          </p>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="content-heading">
        <div className="container-site">
          <article className="max-w-3xl mx-auto text-charcoal-600 leading-relaxed space-y-8 py-16 sm:py-24">
            <ScrollReveal variant="up" once>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Introduction</h2>
              <p>
                Gospel Victory Academy is committed to protecting the privacy of learners, parents, staff and website
                visitors. This privacy policy explains how we collect, use, store and protect personal information
                provided through our website.
              </p>
              <p className="text-xs text-charcoal-500 mt-4">
                * This policy is a draft placeholder pending school approval and legal review.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="up" once delay={100}>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Information We Collect</h2>
              <p>
                Through the website we collect personal information only when you voluntarily provide it, such as when
                you submit the contact or admissions enquiry form. This may include your name, email address, phone
                number, your child's name and your message. We do not collect personal data by other automated means.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="up" once delay={200}>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">How We Use Your Information</h2>
              <p>
                Information submitted through our forms is used only to respond to your enquiry, process admissions
                enquiries and communicate with you about the school. It is not sold or shared with third parties except
                where required by law.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="up" once delay={300}>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Data Protection</h2>
              <p>
                Submitted information is stored securely and retained only for as long as needed to respond to your
                enquiry or as required by our records policy. Access is restricted to authorized school staff.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="up" once delay={400}>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Your Rights</h2>
              <p>
                You may request access to, correction of, or deletion of your personal information by contacting the
                school. We will respond to verified requests within a reasonable time.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="up" once delay={500}>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Contact Us</h2>
              <p>
                For questions about this privacy policy or your personal information, contact:{' '}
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
        eyebrow="Privacy"
        title="Questions About Your Data?"
        description="Contact the school with any privacy-related enquiry."
        primary={{ label: 'Contact the School', href: '/contact' }}
        secondary={{ label: 'Terms of Service', href: '/policies/terms' }}
        variant="charcoal"
      />
    </>
  );
}

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

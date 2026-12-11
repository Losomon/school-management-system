/*
 * Safeguarding — Gospel Victory Academy
 * Creative concept: "Every Learner Deserves to Feel Safe."
 * Approved information pending school documentation; placeholders marked [VERIFY].
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, FileText, MessageCircle } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  Head,
} from '@/components';
import { fadeIn } from '@/lib/animation';
import { safeguardingContent } from '@/content/site';

export function Safeguarding() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Head
        title="Safeguarding"
        description="Safeguarding at Gospel Victory Academy — our commitment to learner safety and how to report concerns."
        path="/policies/safeguarding"
        image="/images/og-default.jpg"
      />
      {/* Hero */}
      <section ref={heroRef} className="relative overflow-hidden" aria-labelledby="safeguarding-heading">
        <div className="absolute inset-0 z-0">
          <img
            src={unsplash('photo-1509062522246-3755977927d7')}
            alt="Gospel Victory Academy learners"
            className="h-[500px] sm:h-[700px] w-full object-cover animate-slow-zoom"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-800/40 to-transparent" />
        </div>
        <div className="relative z-10 container-site px-4 sm:px-6 lg:px-8 py-20 sm:py-32 lg:py-40 text-center">
          <span className="section-eyebrow mx-auto mb-4">Safeguarding</span>
          <h1 id="safeguarding-heading" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight mb-6">
            Every Learner Deserves to Feel Safe.
          </h1>
          <p className="text-lg sm:text-xl text-gold-100/90 max-w-2xl mx-auto leading-relaxed mb-10">
            Learner wellbeing matters. This page is being aligned with the academy’s approved policy and official reporting contacts.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/contact" className="btn-gold">Ask for the approved contact</Link>
          </div>
        </div>
      </section>

      {/* Commitment */}
      <section className="section bg-white" aria-labelledby="commitment-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Our Commitment"
            title="Every learner deserves to feel safe."
            description="Official policy and reporting details should be confirmed by the academy before families rely on this page."
            reveal
          />
          <div className="mt-16 sm:mt-20 grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="space-y-6 text-charcoal-600 leading-relaxed">
              <ScrollReveal variant="up" once>
                <p>
                  {safeguardingContent.commitment}
                </p>
              </ScrollReveal>
              <ScrollReveal variant="up" once delay={100}>
                <p>{safeguardingContent.reporting}</p>
              </ScrollReveal>
              <ScrollReveal variant="up" once delay={200}>
                <p>
                  If a learner is in immediate danger, seek urgent help from the appropriate local emergency services
                  and a trusted adult.
                </p>
              </ScrollReveal>
            </div>
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-charcoal-100">
                <img
                  src={unsplash('photo-1523240795612-9a054b0db644')}
                  alt="Illustrative stock photo of students learning together"
                  className="h-[400px] w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reporting concerns */}
      <section className="section bg-ivory-50" aria-labelledby="reporting-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Reporting Concerns"
            title="How to Report a Safeguarding Concern."
            description="Clear channels for parents, learners and staff."
            reveal
          />
          <div className="mt-16 sm:mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 max-w-4xl mx-auto">
            {[
              {
                title: 'Ask for the official contact',
                description: 'Use the general contact form to request the academy’s designated safeguarding channel. Do not send sensitive details there.',
                icon: MessageCircle,
              },
              {
                title: 'Immediate danger',
                description: 'Contact appropriate local emergency services and a trusted adult if a learner is at immediate risk.',
                icon: AlertTriangle,
              },
              {
                title: 'Policy information',
                description: 'The school should publish its approved policy, named lead and reporting steps here.',
                icon: FileText,
              },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="feature-card group">
                  <ScrollReveal variant="up" once delay={i * 80}>
                    <div className="feature-icon group-hover:bg-forest-700 group-hover:text-white transition-colors" aria-hidden="true">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="feature-title">{item.title}</h3>
                    <p className="feature-text">{item.description}</p>
                  </ScrollReveal>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Responsibilities */}
      <section className="section bg-white" aria-labelledby="responsibilities-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Responsibilities"
            title="Staff and Parent Responsibilities."
            description="Safeguarding is everyone's responsibility."
            reveal
          />
          <div className="grid gap-8 mt-14 sm:mt-20 lg:grid-cols-2">
            <div className="space-y-6">
              <ScrollReveal variant="up" once>
                <h3 className="text-xl font-semibold text-charcoal-900 mb-3">Staff</h3>
                <p className="text-charcoal-600 leading-relaxed">
                  Staff are trained to recognize signs of abuse or neglect, follow reporting procedures, and maintain
                  confidentiality. They act in the best interests of the learner at all times.
                </p>
              </ScrollReveal>
            </div>
            <div className="space-y-6">
              <ScrollReveal variant="up" once delay={100}>
                <h3 className="text-xl font-semibold text-charcoal-900 mb-3">Parents and Guardians</h3>
                <p className="text-charcoal-600 leading-relaxed">
                  Parents are encouraged to share concerns promptly and to work with the school to support their
                  child's safety and wellbeing.
                </p>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        eyebrow="Safeguarding"
        title="Need the official safeguarding contact?"
        description="Use the general contact form to request the academy’s approved reporting channel. Do not send sensitive details through it."
        primary={{ label: 'Ask the Academy', href: '/contact' }}
        secondary={{ label: 'Read the Note', href: '#safeguarding-heading' }}
        variant="charcoal"
      />

      <p className="mt-12 text-center text-xs text-charcoal-500 max-w-2xl mx-auto">
        * {safeguardingContent.note}
      </p>
    </>
  );
}

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

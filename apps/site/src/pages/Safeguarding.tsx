/*
 * Safeguarding — Gospel Victory Academy
 * Creative concept: "Every Learner Deserves to Feel Safe."
 * Approved information pending school documentation; placeholders marked [VERIFY].
 */

import { AlertTriangle, FileText, MessageCircle } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  Head,
  PageHero,
} from '@/components';
import { publicImages } from '@/config/images';
import { safeguardingContent } from '@/content/site';

export function Safeguarding() {
  return (
    <>
      <Head
        title="Safeguarding"
        description="Safeguarding at Gospel Victory Academy — our commitment to learner safety and how to report concerns."
        path="/policies/safeguarding"
        image={publicImages.students}
      />
      <PageHero
        id="safeguarding-heading"
        eyebrow="Safeguarding"
        title={<>Every learner deserves <span className="italic text-gold-300">to feel safe.</span></>}
        description="Learner wellbeing matters. This page is being aligned with the academy’s approved policy and official reporting contacts."
        image={publicImages.students}
        imageId="photo-1523240795612-9a054b0db644"
        alt="Illustrative stock photo of students learning together"
        primary={{ label: 'Ask for the approved contact', href: '/contact' }}
      />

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
                  src={publicImages.students}
                  alt="Illustrative stock photo of students learning together"
                  className="h-80 sm:h-[400px] w-full object-cover"
                  loading="lazy"
                  width="1200"
                  height="800"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Reporting concerns */}
      <section className="section bg-ivory-100" aria-labelledby="reporting-heading">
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
                <ScrollReveal key={item.title} variant="up" once delay={i * 80}>
                  <article className="feature-card group">
                    <div className="feature-icon group-hover:bg-forest-700 group-hover:text-white transition-colors" aria-hidden="true">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="feature-title">{item.title}</h3>
                    <p className="feature-text">{item.description}</p>
                  </article>
                </ScrollReveal>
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

    </>
  );
}


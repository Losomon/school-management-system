/*
 * Admissions — Gospel Victory Academy
 * Creative concept: "Your Child's Next Chapter Begins Here."
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  FAQAccordion,
  Head,
} from '@/components';
import { fadeIn } from '@/lib/animation';
import { AdmissionsForm } from '@/components/AdmissionsForm';
import { siteInfo, admissionsStages, admissionsProcess, admissionsDocuments, admissionsFaqs } from '@/content/site';

export function Admissions() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Head
        title="Admissions"
        description="Admissions at Gospel Victory Academy — application process, requirements, and fees."
        path="/admissions"
        image="/images/og-default.jpg"
      />
      {/* SECTION 1 — Admissions Hero */}
      <section ref={heroRef} className="relative overflow-hidden" aria-labelledby="admissions-heading">
        <div className="absolute inset-0 z-0">
          <img
            src={unsplash('photo-1564981797816-1043664bf78d')}
            alt="Gospel Victory Academy school compound"
            className="h-[500px] sm:h-[700px] w-full object-cover animate-slow-zoom"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-800/40 to-transparent" />
        </div>
        <div className="relative z-10 container-site px-4 sm:px-6 lg:px-8 py-20 sm:py-32 lg:py-40 text-center">
          <span className="section-eyebrow mx-auto mb-4">Admissions</span>
          <h1 id="admissions-heading" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight mb-6">
            An Opportunity to Learn.<br /><span className="text-gold-400 italic">A Place to Belong.</span>
          </h1>
          <p className="text-lg sm:text-xl text-gold-100/90 max-w-2xl mx-auto leading-relaxed mb-10">
            Discover a welcoming learning community where every child is known, valued and supported. Enquire about
            admission or arrange a school visit today.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="#enquire" className="btn-gold">Admissions Enquiry</Link>
            <Link to="/contact" className="btn-outline border-white text-white hover:bg-white/10">Arrange a Visit</Link>
          </div>
        </div>
      </section>

      {/* SECTION 2 — Welcome */}
      <section className="section bg-white" aria-labelledby="welcome-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Welcome to Admissions"
            title="Why Families Choose Gospel Victory Academy."
            description="A community-focused CBC school rooted in Mathare, Nairobi."
            reveal
          />
          <div className="mt-16 sm:mt-20 grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="space-y-6 text-charcoal-600 leading-relaxed">
              <ScrollReveal variant="up" once>
                <p>
                  Gospel Victory Academy offers the Competency-Based Curriculum (CBC) across Early Years, Primary and
                  Junior Secondary. We are committed to nurturing each learner's abilities and helping them discover
                  opportunities for their future.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="up" once delay={100}>
                <p>
                  Founded by {siteInfo.founder} in {siteInfo.founded}, the academy serves families across Mathare with
                  accessible, quality education in a safe and supportive environment.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="up" once delay={200}>
                <p>
                  From the classroom to the playground, learners are encouraged to grow in knowledge, character and
                  confidence — every day is an opportunity to discover.
                </p>
              </ScrollReveal>
            </div>
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-charcoal-100">
                <img
                  src={unsplash('photo-1523240795612-9a054b0db644')}
                  alt="Learners at Gospel Victory Academy"
                  className="h-[400px] w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — Who Can Apply */}
      <section className="section bg-ivory-50" aria-labelledby="stages-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Who Can Apply?"
            title="Classes Accepting Applications."
            description="Entry points for each learning stage. Contact the office to confirm current availability."
            reveal
          />
          <div className="overflow-x-auto mt-14 sm:mt-20">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-charcoal-200">
                  <th className="pb-4 text-sm font-semibold text-charcoal-900">Learning Stage</th>
                  <th className="pb-4 text-sm font-semibold text-charcoal-900">Ages</th>
                  <th className="pb-4 text-sm font-semibold text-charcoal-900">Typical Assessment</th>
                </tr>
              </thead>
              <tbody>
                {admissionsStages.map((stage) => (
                  <tr key={stage.level} className="border-b border-charcoal-100 hover:bg-charcoal-50/50 transition-colors">
                    <td className="py-4 font-medium text-charcoal-900">{stage.level}</td>
                    <td className="py-4 text-charcoal-600">{stage.ages}</td>
                    <td className="py-4 text-charcoal-600">{stage.assessment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-6 text-sm text-charcoal-500 text-center">
            Mid-year transfers are accepted subject to availability. Please contact the academy to confirm open classes.
          </p>
        </div>
      </section>

      {/* SECTION 4 — Admissions Process */}
      <section className="section bg-white" aria-labelledby="process-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Admissions Process"
            title="A Clear, Step-by-Step Journey."
            description="From your first enquiry to confirmation of a place."
            reveal
          />
          <div className="relative mt-16 sm:mt-20">
            <div className="grid gap-8 lg:grid-cols-5">
              {admissionsProcess.map((step) => (
                <div key={step.title} className="text-center lg:text-left">
                  <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-forest-700 text-white text-xl font-bold mb-4 lg:mb-0 lg:mr-4">
                    {step.step}
                  </div>
                  <div className="lg:inline">
                    <h3 className="text-lg font-semibold text-charcoal-900">{step.title}</h3>
                    <p className="mt-2 text-sm text-charcoal-600">{step.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 5 — Required Information */}
      <section className="section bg-ivory-50" aria-labelledby="documents-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Required Information"
            title="What You\'ll Need to Apply."
            description="Documents and information parents provide during the application."
            reveal
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mt-14 sm:mt-20">
            {admissionsDocuments.map((doc) => (
              <article key={doc} className="feature-card">
                <div className="feature-icon" aria-hidden="true"><FileText className="h-6 w-6" /></div>
                <p className="feature-text">{doc}</p>
              </article>
            ))}
          </div>
          <p className="mt-8 text-center text-sm text-charcoal-500 max-w-2xl mx-auto">
            Original documents are required for verification at the school visit. All personal information is handled
            in line with our Privacy Policy.
          </p>
        </div>
      </section>

      {/* SECTION 6 — Admissions Enquiry Form */}
      <section id="enquire" className="section bg-white" aria-labelledby="form-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Admissions Enquiry"
            title="Send Us an Enquiry."
            description="Tell us about your child and we will guide you through the next steps."
            reveal
          />
          <div className="mt-14 sm:mt-20 max-w-3xl mx-auto">
            <AdmissionsForm className="space-y-8" />
          </div>
        </div>
      </section>

      {/* SECTION 7 — FAQ */}
      <section className="section bg-ivory-50" aria-labelledby="faq-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Frequently Asked Questions"
            title="Questions About Admission."
            description="Common questions about applying, school visits and available classes."
            reveal
          />
          <div className="max-w-2xl mx-auto mt-14 sm:mt-20">
            <FAQAccordion items={admissionsFaqs} />
          </div>
        </div>
      </section>

      {/* SECTION 8 — Final CTA */}
      <CTASection
        eyebrow="Admissions"
        title="Your Child's Next Chapter Begins Here."
        description="Enquire about admission or contact the academy to arrange a school visit."
        primary={{ label: 'Send an Enquiry', href: '#enquire' }}
        secondary={{ label: 'Arrange a School Visit', href: '/contact' }}
        variant="charcoal"
      />
    </>
  );
}

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

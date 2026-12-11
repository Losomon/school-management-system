import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, MessageCircle, School } from 'lucide-react';
import { CTASection, FAQAccordion, Head, SectionHeading } from '@/components';
import { AdmissionsForm } from '@/components/AdmissionsForm';
import { publicImages } from '@/config/images';
import { admissionsFaqs, homePathways, siteInfo } from '@/content/site';
import { fadeIn } from '@/lib/animation';

export function Admissions() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
  }, []);

  return (
    <>
      <Head
        title="Admissions"
        description="Ask Gospel Victory Academy about learning stages, current availability and the admissions process."
        path="/admissions"
        image={publicImages.admissions}
      />
      <section ref={heroRef} className="relative flex min-h-[68svh] items-end overflow-hidden bg-forest-900" aria-labelledby="admissions-heading">
        <img
          src={publicImages.admissions}
          alt="Illustrative stock photo of a student preparing to learn"
          className="absolute inset-0 h-full w-full object-cover opacity-45"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-900/75 to-forest-900/10" />
        <div className="container-site relative z-10 pb-16 pt-24 sm:pb-24 lg:pb-28">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-gold-300">Admissions · {siteInfo.address}</p>
          <h1 id="admissions-heading" className="max-w-4xl text-5xl font-medium leading-[1.05] text-white sm:text-6xl lg:text-7xl">
            A new chapter <span className="font-display italic text-gold-300">starts with a conversation.</span>
          </h1>
          <p className="mt-6 max-w-2xl text-base leading-7 text-white/80 sm:text-lg">
            Tell us what you’re looking for. The academy can guide you on class availability, the current process and arranging a visit.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="#enquire" className="btn-gold">Make an enquiry <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
            <Link to="/contact" className="btn-outline border-white/50 text-white hover:bg-white/10">Ask about a visit</Link>
          </div>
        </div>
      </section>

      <section className="section bg-white" aria-labelledby="learning-stages-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Learning at the academy"
            title="A journey through every stage."
            description="Gospel Victory Academy offers CBC learning from Early Years through Junior School. Contact the academy to confirm current availability."
          />
          <div className="grid gap-4 md:grid-cols-3">
            {homePathways.map((stage, index) => {
              const Icon = index === 0 ? School : index === 1 ? BookOpen : MessageCircle;
              return (
                <article key={stage.number} className="admissions-stage">
                  <span className="admissions-stage-number">{stage.number.padStart(2, '0')}</span>
                  <Icon className="h-6 w-6 text-forest-700" aria-hidden="true" />
                  <h3 className="mt-7 font-display text-2xl">{stage.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-charcoal-600">{stage.description}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section bg-ivory-100" aria-labelledby="next-steps-heading">
        <div className="container-site">
          <div className="grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest-700">A simple place to begin</p>
              <h2 id="next-steps-heading" className="mt-4 text-4xl leading-tight sm:text-5xl">First, tell us what you need.</h2>
              <p className="mt-5 max-w-lg leading-7 text-charcoal-600">
                Every family’s questions are different. Send an enquiry and the academy can confirm the details that matter for your child.
              </p>
            </div>
            <ol className="divide-y divide-charcoal-200 border-y border-charcoal-200">
              {[
                ['01', 'Share a few details', 'Tell us who to contact, the learning stage you have in mind and your question.'],
                ['02', 'Get guidance from the academy', 'The school can explain current class availability and its confirmed requirements.'],
                ['03', 'Plan the next step', 'Ask about a school visit or how to continue with the admissions process.'],
              ].map(([number, title, description]) => (
                <li key={number} className="grid gap-3 py-6 sm:grid-cols-[3rem_1fr] sm:gap-5">
                  <span className="font-body text-xs font-bold tracking-widest text-gold-700">{number}</span>
                  <div>
                    <h3 className="font-display text-xl">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-charcoal-600">{description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section id="enquire" className="section bg-white" aria-labelledby="form-heading">
        <div className="container-site">
          <SectionHeading
            id="form-heading"
            eyebrow="Admissions enquiry"
            title="Let’s start with your question."
            description="Share your contact details and the academy team can follow up about the next step."
          />
          <div className="mt-12 max-w-3xl">
            <AdmissionsForm className="space-y-8" />
          </div>
        </div>
      </section>

      <section className="section bg-ivory-100" aria-labelledby="faq-heading">
        <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest-700">Good to know</p>
            <h2 id="faq-heading" className="mt-4 text-4xl leading-tight sm:text-5xl">A few first questions.</h2>
            <p className="mt-5 leading-7 text-charcoal-600">For details that change over time, the academy can give you the latest information directly.</p>
          </div>
          <FAQAccordion items={admissionsFaqs} />
        </div>
      </section>

      <CTASection
        eyebrow="Your next step"
        title="Every child. Every possibility. Every future."
        description="Ask a question, share your interest or arrange to learn more about the academy."
        primary={{ label: 'Send an Enquiry', href: '#enquire' }}
        secondary={{ label: 'Contact the School', href: '/contact' }}
        variant="charcoal"
      />
    </>
  );
}

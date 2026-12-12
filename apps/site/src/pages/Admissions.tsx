import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, MessageCircle, School } from 'lucide-react';
import { CTASection, FAQAccordion, Head, PageHero, SectionHeading } from '@/components';
import { AdmissionsForm } from '@/components/AdmissionsForm';
import { publicImages } from '@/config/images';
import { admissionsFaqs, admissionsStages, siteInfo } from '@/content/site';

const stageIcons = [School, BookOpen, BookOpen, MessageCircle];

export function Admissions() {
  return (
    <>
      <Head
        title="Admissions"
        description="Ask Gospel Victory Academy about learning stages, current availability and the admissions process."
        path="/admissions"
        image={publicImages.admissions}
      />
      <PageHero
        id="admissions-heading"
        eyebrow={`Admissions · ${siteInfo.address}`}
        title={<>A new chapter <span className="italic text-gold-300">starts with a conversation.</span></>}
        description="Tell us what you’re looking for. The academy can guide you on class availability, the current process and arranging a visit."
        image={publicImages.admissions}
        imageId="photo-1564981797816-1043664bf78d"
        alt="Illustrative stock photo of a student preparing to learn"
        primary={{ label: 'Make an enquiry', href: '#enquire' }}
        secondary={{ label: 'Ask about a visit', href: '/contact' }}
      />

      <section className="section bg-white" aria-labelledby="learning-stages-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Learning at the academy"
            title="A journey through every stage."
            description="Gospel Victory Academy offers CBC learning from Early Years through Junior Secondary. Contact the academy to confirm current availability."
          />
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {admissionsStages.map((stage, index) => {
              const Icon = stageIcons[index] ?? School;
              return (
                <article key={stage.number} className="admissions-stage">
                  <span className="admissions-stage-number" aria-hidden="true">{stage.number.padStart(2, '0')}</span>
                  <span className="feature-icon" aria-hidden="true"><Icon className="h-6 w-6" /></span>
                  <h3 className="mt-7 font-display text-2xl">{stage.title}</h3>
                  <p className="mt-1 text-sm font-semibold text-forest-700">{stage.ages}</p>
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
              <SectionHeading
                id="next-steps-heading"
                eyebrow="A simple place to begin"
                title="First, tell us what you need."
                description="Every family’s questions are different. Send an enquiry and the academy can confirm the details that matter for your child."
                className="mb-0"
              />
              <Link to="#enquire" className="btn-primary mt-8">Start an enquiry <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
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
            <SectionHeading
              id="faq-heading"
              eyebrow="Good to know"
              title="A few first questions."
              description="For details that change over time, the academy can give you the latest information directly."
              className="mb-0"
            />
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

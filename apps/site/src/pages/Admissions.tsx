import { Link } from 'react-router-dom';
import {
  FileText,
  UserCheck,
  Calendar,
  Clock,
  AlertCircle,
  CheckCircle,
  ChevronRight,
  ArrowRight,
  Phone,
  Mail,
  MapPin,
  GraduationCap,
  Shield,
  Heart,
  BookOpen,
} from 'lucide-react';

const requirements = [
  { title: 'Age Requirements', items: ['PP1: 4 years by 31 Dec', 'PP2: 5 years by 31 Dec', 'Grade 1: 6 years by 31 Dec', 'Grade 7: Completed Grade 6'] },
  { title: 'Academic Records', items: ['Previous school reports (2 years)', 'Transfer certificate', 'KNEC assessment results (where applicable)', 'Recommendation letter from previous school'] },
  { title: 'Health & Legal', items: ['Birth certificate copy', 'Immunization records', 'Medical report (if applicable)', 'Parent/guardian ID copies'] },
  { title: 'Assessment', items: ['Entry assessment (Grade 1+)', 'Interview with learner & parents', 'CBC competency evaluation', 'Language proficiency check'] },
];

const processSteps = [
  { step: '01', title: 'Enquiry & Visit', description: 'Contact admissions, schedule a campus tour, and attend an information session.', icon: GraduationCap },
  { step: '02', title: 'Application', description: 'Complete the online application form and submit all required documents.', icon: FileText },
  { step: '03', title: 'Assessment', description: 'Learner sits for age-appropriate entry assessment and interview.', icon: CheckCircle },
  { step: '04', title: 'Review', description: 'Admissions committee reviews application, assessment, and interview.', icon: Shield },
  { step: '05', title: 'Decision', description: 'Outcome communicated within 10 working days. Offer letters issued for successful applicants.', icon: UserCheck },
  { step: '06', title: 'Enrolment', description: 'Accept offer, pay admission fee, and complete enrolment formalities.', icon: Heart },
];

const documents = [
  'Completed application form (online)',
  'Certified copy of birth certificate',
  'Recent passport-size photographs (4)',
  'Previous school reports (last 2 years)',
  'School leaving/transfer certificate',
  'KNEC assessment slips (Grade 3, 6)',
  'Immunization card copy',
  'Parent/guardian National ID copies',
  'Proof of residence (utility bill)',
  'Medical report (if applicable)',
  'Recommendation letter (Grade 4+)',
];

const levels = [
  { level: 'Early Years (PP1–PP2)', ages: 'Ages 4–5', capacity: '60 learners per year', assessment: 'Play-based observation & parent interview' },
  { level: 'Lower Primary (Grades 1–3)', ages: 'Ages 6–8', capacity: '80 learners per year', assessment: 'Literacy/numeracy screening & interview' },
  { level: 'Upper Primary (Grades 4–6)', ages: 'Ages 9–11', capacity: '70 learners per year', assessment: 'CBC competency assessment & interview' },
  { level: 'Junior Secondary (Grades 7–9)', ages: 'Ages 12–14', capacity: '60 learners per year', assessment: 'Subject assessments, portfolio review & interview' },
];

const faqs = [
  {
    q: 'What is the application timeline?',
    a: 'Applications open in January for the following academic year. Early application is encouraged as places are limited. We accept rolling applications throughout the year subject to availability.',
  },
  {
    q: 'Is there an application fee?',
    a: 'Yes, a non-refundable application fee of KSh 2,000 is payable upon submission. This covers assessment and administrative costs.',
  },
  {
    q: 'Do you offer boarding facilities?',
    a: 'Yes, boarding is available from Grade 4. Our boarding houses provide a safe, structured environment with dedicated house parents, study support, and weekend activities.',
  },
  {
    q: 'What curriculum do you follow?',
    a: 'We implement Kenya\'s Competency-Based Curriculum (CBC) from PP1 through Grade 9, with three specialized pathways available for Senior School (Grade 10+).',
  },
  {
    q: 'Is transport provided?',
    a: 'Yes, we operate a fleet of modern school buses covering major residential areas in Nairobi. Routes are reviewed annually based on demand.',
  },
  {
    q: 'How do you support learners with special needs?',
    a: 'Our Learning Support department provides individualized education plans, in-class support, and targeted interventions. We welcome discussions about specific needs during the admission process.',
  },
  {
    q: 'What are the tuition fees?',
    a: 'Fee structures vary by level and boarding status. A detailed fee schedule is available on request. We offer sibling discounts and limited needs-based bursaries.',
  },
  {
    q: 'Can international students apply?',
    a: 'Yes, we welcome international learners. Additional requirements include a valid student pass, equivalency certification for previous qualifications, and English language assessment.',
  },
];

const keyDates = [
  { date: '15 Jan 2025', event: 'Applications Open for 2025/26 Academic Year', type: 'opening' },
  { date: '28 Feb 2025', event: 'Early Bird Application Deadline (Fee Waiver)', type: 'deadline' },
  { date: '15 Mar – 30 Apr 2025', event: 'Entry Assessments & Interviews', type: 'assessment' },
  { date: '15 May 2025', event: 'First Round Offers Issued', type: 'offer' },
  { date: '31 May 2025', event: 'Offer Acceptance Deadline (Round 1)', type: 'deadline' },
  { date: '15 Jun 2025', event: 'Second Round Offers (Subject to Availability)', type: 'offer' },
  { date: 'Aug 2025', event: 'Orientation & Induction for New Learners', type: 'event' },
  { date: 'Sep 2025', event: 'Academic Year Commences', type: 'event' },
];

export function Admissions() {
  return (
    <>
      {/* Page Header */}
      <section className="section bg-gradient-to-b from-brand-50 to-white" aria-labelledby="admissions-heading">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="section-eyebrow">Join Our Community</span>
            <h1 id="admissions-heading" className="section-title">Admissions Information</h1>
            <p className="section-description">
              Everything you need to know about joining HSMS — requirements, process, key dates, and frequently asked questions.
            </p>
          </div>
        </div>
      </section>

      {/* Key Dates */}
      <section className="section bg-white" aria-labelledby="dates-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="dates-heading" className="section-title">Key Dates for 2025/26 Intake</h2>
            <p className="section-description">Important deadlines and milestones in the admissions calendar.</p>
          </div>
          <div className="mt-10">
            <ol className="relative">
              <li className="absolute left-6 top-0 bottom-0 w-0.5 bg-brand-200" aria-hidden="true" />
              {keyDates.map((item, index) => (
                <li key={index} className="relative pl-16 pb-10 last:pb-0">
                  <div className={`absolute left-0 top-1 flex items-center justify-center w-10 h-10 rounded-full border-2 ${item.type === 'opening' ? 'bg-brand-700 border-brand-700' : item.type === 'deadline' ? 'bg-amber-500 border-amber-500' : item.type === 'assessment' ? 'bg-blue-600 border-blue-600' : item.type === 'offer' ? 'bg-emerald-600 border-emerald-600' : 'bg-brand-600 border-brand-600'} text-white font-medium text-sm z-10`}>
                    {item.type === 'opening' && <Calendar className="h-5 w-5" />}
                    {item.type === 'deadline' && <AlertCircle className="h-5 w-5" />}
                    {item.type === 'assessment' && <BookOpen className="h-5 w-5" />}
                    {item.type === 'offer' && <CheckCircle className="h-5 w-5" />}
                    {item.type === 'event' && <GraduationCap className="h-5 w-5" />}
                  </div>
                  <div className="site-card">
                    <div className="p-6 flex items-center gap-4">
                      <time className="text-lg font-bold text-brand-700 min-w-[140px]">{item.date}</time>
                      <p className="text-ink-700">{item.event}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Requirements */}
      <section className="section bg-canvas" aria-labelledby="requirements-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="requirements-heading" className="section-title">Admission Requirements</h2>
            <p className="section-description">What your child needs for a successful application at each level.</p>
          </div>
          <div className="grid gap-6 lg:grid-cols-4 mt-12">
            {requirements.map((req, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <h3 className="font-semibold text-ink-900 mb-4">{req.title}</h3>
                  <ul className="space-y-2">
                    {req.items.map((item, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-ink-600">
                        <CheckCircle className="h-4 w-4 text-brand-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Required Documents */}
      <section className="section bg-white" aria-labelledby="documents-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="documents-heading" className="section-title">Required Documents Checklist</h2>
            <p className="section-description">All documents must be certified copies. Originals required for verification at interview.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-12">
            {documents.map((doc, index) => (
              <label key={index} className="flex items-center gap-3 p-4 rounded-xl border border-line bg-surface hover:border-brand-300 hover:bg-brand-50 transition-colors cursor-pointer">
                <input type="checkbox" className="h-5 w-5 rounded border-line text-brand-600 focus:ring-brand-600" />
                <span className="text-sm text-ink-700">{doc}</span>
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="section bg-canvas" aria-labelledby="process-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="process-heading" className="section-title">Application Process</h2>
            <p className="section-description">Six clear steps from enquiry to enrolment.</p>
          </div>
          <div className="grid gap-6 lg:grid-cols-3 mt-12">
            {processSteps.map((step, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-2xl font-bold text-brand-200">{step.step}</span>
                    <div className="feature-icon">
                      <step.icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                  </div>
                  <h3 className="feature-title">{step.title}</h3>
                  <p className="feature-text">{step.description}</p>
                </div>
              </article>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/admissions/apply" className="btn-site-primary inline-flex items-center gap-2">
              Start Online Application
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>
            <p className="mt-4 text-sm text-ink-500">
              The online admissions portal opens 15 January 2025. <a href="#" className="text-brand-700 underline hover:text-brand-800">Create an account</a> to save and resume your application.
            </p>
          </div>
        </div>
      </section>

      {/* Available Levels */}
      <section className="section bg-white" aria-labelledby="levels-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="levels-heading" className="section-title">Available Learning Levels</h2>
            <p className="section-description">Entry points for the 2025/26 academic year with capacity and assessment details.</p>
          </div>
          <div className="overflow-x-auto mt-10">
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-4 py-3">Level</th>
                  <th className="px-4 py-3">Ages</th>
                  <th className="px-4 py-3">Capacity</th>
                  <th className="px-4 py-3">Assessment Method</th>
                </tr>
              </thead>
              <tbody>
                {levels.map((level, index) => (
                  <tr key={index} className="border-t border-slate-100 hover:bg-slate-50/50">
                    <td className="px-4 py-4 font-medium text-ink-900">{level.level}</td>
                    <td className="px-4 py-4 text-ink-600">{level.ages}</td>
                    <td className="px-4 py-4 text-ink-600">{level.capacity}</td>
                    <td className="px-4 py-4 text-ink-600">{level.assessment}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-canvas" aria-labelledby="faq-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="faq-heading" className="section-title">Frequently Asked Questions</h2>
            <p className="section-description">Common questions about our admissions process.</p>
          </div>
          <div className="max-w-3xl mx-auto mt-10 space-y-4">
            {faqs.map((faq, index) => (
              <details key={index} className="site-card group">
                <summary className="p-6 flex items-center justify-between cursor-pointer list-none">
                  <h3 className="font-semibold text-ink-900">{faq.q}</h3>
                  <ChevronRight className="h-5 w-5 text-ink-400 group-open:rotate-90 transition-transform" aria-hidden="true" />
                </summary>
                <div className="px-6 pb-6 text-ink-600 border-t border-line">
                  {faq.a}
                </div>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Admissions */}
      <section className="section bg-white" aria-labelledby="contact-admissions-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="contact-admissions-heading" className="section-title">Contact Our Admissions Team</h2>
            <p className="section-description">We're here to help with any questions about the application process.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 mt-12 max-w-4xl mx-auto">
            <Link href="tel:+254700123456" className="site-card p-6 text-center">
              <Phone className="feature-icon mx-auto mb-4" aria-hidden="true" />
              <h3 className="feature-title">Call Us</h3>
              <p className="feature-text">+254 700 123 456<br />Mon–Fri: 8:00 AM – 4:00 PM</p>
            </Link>
            <Link href="mailto:admissions@hsms.ac.ke" className="site-card p-6 text-center">
              <Mail className="feature-icon mx-auto mb-4" aria-hidden="true" />
              <h3 className="feature-title">Email Us</h3>
              <p className="feature-text">admissions@hsms.ac.ke<br />Response within 24 hours</p>
            </Link>
            <Link to="/contact" className="site-card p-6 text-center">
              <MapPin className="feature-icon mx-auto mb-4" aria-hidden="true" />
              <h3 className="feature-title">Visit Us</h3>
              <p className="feature-text">123 Education Lane, Nairobi<br />Schedule a campus tour</p>
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-canvas" aria-labelledby="admissions-cta-heading">
        <div className="container-site">
          <div className="cta-section bg-brand-700">
            <h2 id="admissions-cta-heading" className="cta-title">Ready to Apply?</h2>
            <p className="cta-text">
              Begin your child's journey with HSMS. Our online portal guides you through every step.
            </p>
            <div className="cta-actions">
              <Link to="/admissions/apply" className="btn-site-primary bg-white text-brand-700 hover:bg-brand-50">
                Apply Online
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn-site-secondary border-white text-white hover:bg-white/10">
                Schedule a Tour
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
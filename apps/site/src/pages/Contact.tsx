/*
 * Contact — Gospel Victory Academy
 * Creative concept: "We Would Love to Hear From You."
 * Confirmed contact information only; location pending school verification.
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, GraduationCap, MessageCircle } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  FAQAccordion,
  Head,
} from '@/components';
import { fadeIn } from '@/lib/animation';
import { ContactForm } from '@/components/ContactForm';
import { siteInfo } from '@/content/site';
import { publicImages } from '@/config/images';

const faqs = [
  {
    question: 'How can I contact the school?',
    answer: 'Use the message form on this page and the academy team can respond to your question.',
  },
  {
    question: 'Can I arrange a school visit?',
    answer: 'Yes. Send a message through the form and ask the academy to confirm an available time.',
  },
  {
    question: 'Where is the school located?',
    answer: `${siteInfo.address}. The precise school pin is not yet confirmed, so please arrange directions before travelling.`,
  },
];

export function Contact() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Head
        title="Contact Us"
        description="Contact Gospel Victory Academy — admissions, enquiries and general questions."
        path="/contact"
        image={publicImages.campus}
      />
      {/* Hero */}
      <section ref={heroRef} className="relative overflow-hidden" aria-labelledby="contact-heading">
        <div className="absolute inset-0 z-0">
          <img
            src={publicImages.campus}
            alt="Illustrative stock photo of a school building"
            className="h-[500px] sm:h-[700px] w-full object-cover animate-slow-zoom"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-800/40 to-transparent" />
        </div>
        <div className="relative z-10 container-site px-4 sm:px-6 lg:px-8 py-20 sm:py-32 lg:py-40 text-center">
          <span className="section-eyebrow mx-auto mb-4">Contact</span>
          <h1 id="contact-heading" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight mb-6">
            We Would Love to Hear From You.
          </h1>
          <p className="text-lg sm:text-xl text-gold-100/90 max-w-2xl mx-auto leading-relaxed mb-10">
            Get in touch with Gospel Victory Academy about admissions, school visits or any other enquiry.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="#contact-form" className="btn-gold">Send a Message</Link>
            <Link to="/admissions" className="btn-outline border-white text-white hover:bg-white/10">Admissions enquiry</Link>
          </div>
        </div>
      </section>

      {/* Welcome */}
      <section className="section bg-white" aria-labelledby="welcome-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Contact Us"
            title="Get in Touch With Our Team."
            description="We're here to help with admissions, school visits and general enquiries."
            reveal
          />
          <div className="mt-16 sm:mt-20 grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="space-y-6 text-charcoal-600 leading-relaxed">
              <ScrollReveal variant="up" once>
                <p>
                  Whether you're interested in enrolling your child, arranging a school visit, or simply learning more
                  about Gospel Victory Academy, we'd be glad to hear from you.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="up" once delay={100}>
                <p>
                  Gospel Victory Academy is in {siteInfo.address}. Send a message below with your question or to ask about
                  arranging a visit.
                </p>
              </ScrollReveal>
            </div>
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-charcoal-100">
                <img
                  src={publicImages.classroom}
                  alt="Illustrative stock photo of a classroom"
                  className="h-[400px] w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact information */}
      <section className="section bg-ivory-50" aria-labelledby="info-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Contact Information"
            title="Reach the Academy."
            description="Find the academy’s location and choose the best way to get in touch."
            reveal
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-14 sm:mt-20 max-w-5xl mx-auto">
            <div className="p-6 rounded-2xl bg-white border border-charcoal-100 text-center">
              <div className="h-12 w-12 rounded-xl bg-forest-100 flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-6 w-6 text-forest-700" aria-hidden="true" />
              </div>
              <h3 className="feature-title">Location</h3>
              <p className="feature-text text-sm">{siteInfo.address}</p>
              <a href="https://maps.google.com/?q=Mathare%2C+Nairobi%2C+Kenya" target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-forest-700 hover:underline">
                Open area in Maps <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-charcoal-100 text-center">
              <div className="h-12 w-12 rounded-xl bg-gold-100 flex items-center justify-center mx-auto mb-4">
                <GraduationCap className="h-6 w-6 text-gold-700" aria-hidden="true" />
              </div>
              <h3 className="feature-title">Admissions</h3>
              <p className="feature-text text-sm">Ask about classes, the application process or a school visit.</p>
              <Link to="/admissions" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-forest-700 hover:underline">
                Explore admissions <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-charcoal-100 text-center">
              <div className="h-12 w-12 rounded-xl bg-forest-100 flex items-center justify-center mx-auto mb-4">
                <MessageCircle className="h-6 w-6 text-forest-700" aria-hidden="true" />
              </div>
              <h3 className="feature-title">Send a message</h3>
              <p className="feature-text text-sm">Use the form to tell the academy what you need.</p>
              <a href="#contact-form" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-forest-700 hover:underline">
                Go to the form <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Contact form */}
      <section id="contact-form" className="section bg-white" aria-labelledby="form-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Contact Form"
            title="Send Us a Message."
            description="Send your question directly through the academy’s enquiry form."
            reveal
          />
          <div className="mt-14 sm:mt-20 max-w-2xl mx-auto">
            <ContactForm className="space-y-8" />
          </div>
        </div>
      </section>

      {/* Location / map */}
      <section className="section bg-ivory-50" aria-labelledby="location-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Location"
            title="Find Us."
            description="Gospel Victory Academy is located in Mathare, Nairobi."
            reveal
          />
          <div className="mt-14 sm:mt-20">
            <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-forest-800 p-8 text-white sm:flex-row sm:items-center sm:p-12">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-gold-300">Mathare · Nairobi</p>
                <h3 className="mt-3 font-display text-3xl text-white sm:text-4xl">Plan your visit with the school.</h3>
                <p className="mt-3 max-w-xl text-sm leading-6 text-white/75">
                  The academy’s exact map pin and visit arrangements should be confirmed with the school before travelling.
                </p>
              </div>
              <a href="https://maps.google.com/?q=Mathare%2C+Nairobi%2C+Kenya" target="_blank" rel="noopener noreferrer" className="btn-gold shrink-0">
                Open Maps <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <p className="mt-4 text-sm text-charcoal-500 text-center max-w-2xl mx-auto">
              Maps opens the Mathare area only, not a confirmed academy pin.
            </p>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section bg-white" aria-labelledby="faq-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Frequently Asked Questions"
            title="Common Questions."
            description="Quick answers about contacting the school."
            reveal
          />
          <div className="max-w-2xl mx-auto mt-14 sm:mt-20">
            <FAQAccordion items={faqs} />
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        eyebrow="Contact"
        title="Get in Touch Today."
        description="Send a message or ask the academy about arranging a school visit."
        primary={{ label: 'Send a Message', href: '#contact-form' }}
        secondary={{ label: 'Admissions Enquiry', href: '/admissions' }}
        variant="charcoal"
      />
    </>
  );
}

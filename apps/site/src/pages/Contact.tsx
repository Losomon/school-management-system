/*
 * Contact — Gospel Victory Academy
 * Creative concept: "We Would Love to Hear From You."
 * Confirmed contact information only; location pending school verification.
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Phone, Mail, Clock } from 'lucide-react';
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

const faqs = [
  {
    q: 'How can I contact the school?',
    a: `You can call ${siteInfo.phone}, email ${siteInfo.email}, or use the contact form on this page.`,
  },
  {
    q: 'What are the office hours?',
    a: siteInfo.officeHours,
  },
  {
    q: 'Can I arrange a school visit?',
    a: 'Yes. Contact the office to arrange a visit where available and meet the admissions team.',
  },
  {
    q: 'Where is the school located?',
    a: `${siteInfo.address}. Please contact the office for directions and to confirm a visit.`,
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
        image="/images/og-default.jpg"
      />
      {/* Hero */}
      <section ref={heroRef} className="relative overflow-hidden" aria-labelledby="contact-heading">
        <div className="absolute inset-0 z-0">
          <img
            src={unsplash('photo-1562774053-701939374585')}
            alt="Gospel Victory Academy school entrance"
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
            <a href={`tel:${siteInfo.phone}`} className="btn-outline border-white text-white hover:bg-white/10">
              Call {siteInfo.phone}
            </a>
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
                  Our office is located in {siteInfo.address} and is open {siteInfo.officeHours.split('·')[0]}.
                  You can reach us by phone, email or through the contact form below.
                </p>
              </ScrollReveal>
            </div>
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-charcoal-100">
                <img
                  src={unsplash('photo-1509062522246-3755977927d7')}
                  alt="Gospel Victory Academy"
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
            description="Confirmed contact details for Gospel Victory Academy."
            reveal
          />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 mt-14 sm:mt-20 max-w-4xl mx-auto">
            <div className="p-6 rounded-2xl bg-white border border-charcoal-100 text-center">
              <div className="h-12 w-12 rounded-xl bg-forest-100 flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-6 w-6 text-forest-700" aria-hidden="true" />
              </div>
              <h3 className="feature-title">Location</h3>
              <p className="feature-text text-sm">{siteInfo.address}</p>
              <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(siteInfo.address)}`} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-forest-700 hover:underline">
                Get directions <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-charcoal-100 text-center">
              <div className="h-12 w-12 rounded-xl bg-gold-100 flex items-center justify-center mx-auto mb-4">
                <Phone className="h-6 w-6 text-gold-700" aria-hidden="true" />
              </div>
              <h3 className="feature-title">Phone</h3>
              <p className="feature-text text-sm"><a href={`tel:${siteInfo.phone}`} className="text-charcoal-900 font-medium hover:underline">{siteInfo.phone}</a></p>
            </div>
            <div className="p-6 rounded-2xl bg-white border border-charcoal-100 text-center">
              <div className="h-12 w-12 rounded-xl bg-forest-100 flex items-center justify-center mx-auto mb-4">
                <Mail className="h-6 w-6 text-forest-700" aria-hidden="true" />
              </div>
              <h3 className="feature-title">Email</h3>
              <p className="feature-text text-sm"><a href={`mailto:${siteInfo.email}`} className="text-charcoal-900 font-medium hover:underline">{siteInfo.email}</a></p>
            </div>
          </div>
          <div className="mt-10 p-6 rounded-2xl bg-white border border-charcoal-100 text-center max-w-md mx-auto">
            <div className="h-12 w-12 rounded-xl bg-charcoal-100 flex items-center justify-center mx-auto mb-4">
              <Clock className="h-6 w-6 text-charcoal-600" aria-hidden="true" />
            </div>
            <h3 className="feature-title">Office Hours</h3>
            <p className="feature-text text-sm">{siteInfo.officeHours}</p>
          </div>
        </div>
      </section>

      {/* Contact form */}
      <section id="contact-form" className="section bg-white" aria-labelledby="form-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Contact Form"
            title="Send Us a Message."
            description="Your enquiry will be received by our office and we will respond promptly."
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
            <div className="relative aspect-video rounded-2xl overflow-hidden bg-charcoal-200 border border-charcoal-200">
              <iframe
                title="School location"
                src="https://www.google.com/maps/embed/v1/placeholder"
                className="h-full w-full"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-charcoal-500">
                <MapPin className="h-10 w-10 mb-3 text-charcoal-400" aria-hidden="true" />
                <p className="text-sm font-medium">Interactive map pending exact location confirmation</p>
                <p className="text-xs text-charcoal-400 mt-1">{siteInfo.address}</p>
              </div>
            </div>
            <p className="mt-4 text-sm text-charcoal-500 text-center max-w-2xl mx-auto">
              * Exact location and map integration pending school confirmation. Contact the office for directions.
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
        description="Send a message, call or arrange a school visit."
        primary={{ label: 'Send a Message', href: '#contact-form' }}
        secondary={{ label: 'Admissions Enquiry', href: '/admissions' }}
        variant="charcoal"
      />
    </>
  );
}

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

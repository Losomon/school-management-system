/*
 * Terms of Service — Gospel Victory Academy
 * Placeholder content pending school approval.
 */

import { Link } from 'react-router-dom';
import {
  ScrollReveal,
  CTASection,
  Head,
  PageHero,
} from '@/components';
import { publicImages } from '@/config/images';

export function Terms() {
  return (
    <>
      <Head
        title="Terms of Service"
        description="Terms of service governing the use of the Gospel Victory Academy website."
        path="/policies/terms"
        image={publicImages.science}
      />
      <PageHero
        id="terms-heading"
        eyebrow="Policies"
        title="Terms of Service"
        description="Terms governing the use of the Gospel Victory Academy website."
        image={publicImages.science}
        imageId="photo-1532094349884-543bc11b234d"
        alt="Illustrative stock photo of a practical science activity"
      />

      <section className="section bg-white" aria-labelledby="content-heading">
        <div className="container-site">
          <article className="max-w-3xl mx-auto text-charcoal-600 leading-relaxed space-y-8 py-16 sm:py-24">
            <ScrollReveal variant="up" once>
              <h2 className="text-2xl font-semibold text-charcoal-900 mb-4">Acceptance of Terms</h2>
              <p>
                By accessing and using the Gospel Victory Academy website, you agree to these terms of service. If you
                do not agree, please do not use the website.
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
                For questions about these terms, use the{' '}
                <Link to="/contact" className="text-forest-700 font-medium underline hover:text-forest-800">
                  contact form
                </Link>.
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

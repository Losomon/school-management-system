/*
 * Privacy Policy — Gospel Victory Academy
 * Placeholder content pending school approval. Describes actual site practices (contact form).
 */

import { Link } from 'react-router-dom';
import {
  ScrollReveal,
  CTASection,
  Head,
  PageHero,
} from '@/components';
import { publicImages } from '@/config/images';

export function Privacy() {
  return (
    <>
      <Head
        title="Privacy Policy"
        description="Privacy policy of Gospel Victory Academy — how we collect, use and protect personal information."
        path="/policies/privacy"
        image={publicImages.library}
      />
      <PageHero
        id="privacy-heading"
        eyebrow="Policies"
        title="Privacy Policy"
        description="How Gospel Victory Academy collects, uses and protects personal information."
        image={publicImages.library}
        imageId="photo-1524995997946-a1c2e315a42f"
        alt="Illustrative stock photo of books and reading"
      />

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
                For questions about this privacy policy or your personal information, use the{' '}
                <Link to="/contact" className="text-link">
                  contact form
                </Link>.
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


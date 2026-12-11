/*
 * Reusable CTA section.
 */

import { SectionHeading } from './SectionHeading';

interface CTASectionProps {
  eyebrow?: string;
  title: string;
  description: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  variant?: 'forest' | 'charcoal';
  className?: string;
}

export function CTASection({
  eyebrow,
  title,
  description,
  primary,
  secondary,
  variant = 'forest',
  className,
}: CTASectionProps) {
  const base = variant === 'charcoal' ? 'admissions-cta' : 'cta-section';
  return (
    <section className={`section ${base} ${className ?? ''}`} aria-labelledby="cta-title">
      <div className="container-site">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} reveal />
        <div className="cta-actions mt-10">
          {primary && (
            <a href={primary.href} className="btn-primary">
              {primary.label}
            </a>
          )}
          {secondary && (
            <a href={secondary.href} className="btn-secondary">
              {secondary.label}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

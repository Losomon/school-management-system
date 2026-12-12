/*
 * Reusable CTA section.
 * Structure: full-bleed light section > .container-site > centred .cta-panel.
 * Heading and actions share one centred alignment; the primary action is gold
 * so it separates clearly from both forest and charcoal panels.
 */

import { Link } from 'react-router-dom';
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
  return (
    <section className={`section bg-ivory-100 ${className ?? ''}`} aria-labelledby="cta-heading">
      <div className="container-site">
        <div className={`cta-panel ${variant === 'charcoal' ? 'cta-panel-charcoal' : ''}`}>
          <SectionHeading id="cta-heading" eyebrow={eyebrow} title={title} description={description} align="center" className="mb-0" />
          {(primary || secondary) && (
            <div className="cta-actions">
              {primary && (
                <Link to={primary.href} className="btn-gold">{primary.label}</Link>
              )}
              {secondary && (
                <Link to={secondary.href} className="btn-outline-light">{secondary.label}</Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

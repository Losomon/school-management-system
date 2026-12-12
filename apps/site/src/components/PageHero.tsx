/*
 * PageHero — the single inner-page hero pattern.
 * Left-aligned editorial hero, strong forest overlay (contrast never depends on the photo),
 * one eyebrow variant (.section-eyebrow-on-dark), one title scale, no double container padding,
 * no slow-zoom/GSAP — a single CSS fade-in-up.
 */

import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { unsplashSizes, unsplashSrcSet } from '../config/images';

interface PageHeroAction {
  label: string;
  href: string;
}

interface PageHeroProps {
  id: string;
  eyebrow: string;
  /** Title node — italic gold span accents via <span className="italic text-gold-300"> */
  title: ReactNode;
  description: string;
  image: string;
  /** Unsplash photo id for srcset; derived from `image` when omitted is not possible, so pass it for heroes. */
  imageId?: string;
  alt: string;
  primary?: PageHeroAction;
  secondary?: PageHeroAction;
  breadcrumb?: Array<{ label: string; href?: string }>;
  children?: ReactNode;
}

export function PageHero({ id, eyebrow, title, description, image, imageId, alt, primary, secondary, breadcrumb, children }: PageHeroProps) {
  return (
    <section className="relative flex min-h-[68svh] items-end overflow-hidden bg-forest-900" aria-labelledby={id}>
      <img
        src={image}
        srcSet={imageId ? unsplashSrcSet(imageId) : undefined}
        sizes={imageId ? unsplashSizes : undefined}
        alt={alt}
        className="absolute inset-0 h-full w-full object-cover"
        loading="eager"
        fetchPriority="high"
        decoding="async"
        width="1600"
        height="900"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-900/75 to-forest-900/45" aria-hidden="true" />
      <div className="container-site relative z-10 pb-16 pt-28 sm:pb-24 lg:pb-28">
        <div className="max-w-3xl animate-fade-in-up">
          {breadcrumb && (
            <nav className="mb-8 flex flex-wrap items-center gap-2 text-sm text-gold-200" aria-label="Breadcrumb">
              {breadcrumb.map((crumb, i) => (
                <span key={crumb.label} className="inline-flex items-center gap-2">
                  {i > 0 && <ChevronRight className="h-4 w-4" aria-hidden="true" />}
                  {crumb.href ? (
                    <Link to={crumb.href} className="no-underline hover:text-white">{crumb.label}</Link>
                  ) : (
                    <span className="font-medium text-white" aria-current="page">{crumb.label}</span>
                  )}
                </span>
              ))}
            </nav>
          )}
          <span className="section-eyebrow-on-dark">{eyebrow}</span>
          <h1 id={id} className="max-w-4xl text-5xl font-medium leading-[1.05] text-white sm:text-6xl lg:text-7xl">
            {title}
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white">{description}</p>
          {(primary || secondary) && (
            <div className="mt-9 flex flex-wrap gap-4">
              {primary && (
                <Link to={primary.href} className="btn-gold">{primary.label}</Link>
              )}
              {secondary && (
                <Link to={secondary.href} className="btn-outline-light">{secondary.label}</Link>
              )}
            </div>
          )}
          {children}
        </div>
      </div>
    </section>
  );
}

/*
 * Gallery — Gospel Victory Academy
 * Premium photographic experience with category filtering and lightbox.
 * Only consented academy photography is shown; no learner names with photos.
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  MasonryGallery,
  Head,
} from '@/components';
import { fadeIn } from '@/lib/animation';
import { galleryImages } from '@/content/site';

export function Gallery() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const featured = galleryImages.filter((img) => img.size === 'large');

  return (
    <>
      <Head
        title="Gallery"
        description="Photo gallery of Gospel Victory Academy — classrooms, facilities, and school life."
        path="/gallery"
        image="/images/og-default.jpg"
      />
      {/* Hero */}
      <section ref={heroRef} className="relative overflow-hidden" aria-labelledby="gallery-heading">
        <div className="absolute inset-0 z-0">
          <img
            src={unsplash('photo-1523050854058-8df90110c9f1')}
            alt="Gospel Victory Academy gallery"
            className="h-[500px] sm:h-[700px] w-full object-cover animate-slow-zoom"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-800/40 to-transparent" />
        </div>
        <div className="relative z-10 container-site px-4 sm:px-6 lg:px-8 py-20 sm:py-32 lg:py-40 text-center">
          <span className="section-eyebrow mx-auto mb-4">Gallery</span>
          <h1 id="gallery-heading" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight mb-6">
            Life Through Our Lens.
          </h1>
          <p className="text-lg sm:text-xl text-gold-100/90 max-w-2xl mx-auto leading-relaxed mb-10">
            A photographic record of learning, events and community at Gospel Victory Academy. Only learners with
            recorded guardian consent appear, and no full names are published with photos.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/admissions" className="btn-gold">Admissions Enquiry</Link>
            <Link to="/contact" className="btn-outline border-white text-white hover:bg-white/10">Contact Us</Link>
          </div>
        </div>
      </section>

      {/* Featured */}
      <section className="section bg-white" aria-labelledby="featured-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Featured Photographs"
            title="Highlights From the Academy."
            description="Selected images from school life."
            reveal
          />
          <div className="grid gap-6 mt-14 sm:mt-20 lg:grid-cols-3">
            {featured.map((img) => (
              <article key={img.id} className="relative aspect-[4/3] rounded-2xl overflow-hidden group">
                <img
                  src={img.src}
                  alt={img.alt}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="gallery-item-overlay" />
                <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent">
                  <p className="text-white text-sm font-medium">{img.caption}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Full gallery */}
      <section className="section bg-ivory-50" aria-labelledby="all-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Full Gallery"
            title="Browse the Photo Archive."
            description="Organized by category. Use the filters to explore."
            reveal
          />
          <MasonryGallery images={galleryImages} className="mt-14 sm:mt-20" />
        </div>
      </section>

      {/* CTA */}
      <CTASection
        eyebrow="Gallery"
        title="See the School in Person."
        description="Arrange a visit and experience Gospel Victory Academy for yourself."
        primary={{ label: 'Arrange a School Visit', href: '/contact' }}
        secondary={{ label: 'Admissions Enquiry', href: '/admissions' }}
        variant="charcoal"
      />
    </>
  );
}

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

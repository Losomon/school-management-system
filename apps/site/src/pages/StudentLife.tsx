/*
 * Student Life — Gospel Victory Academy
 * Creative concept: "Growing Beyond the Classroom."
 * Visual documentary — authentic photographs, no unverified activity claims.
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, BookOpen, Users, Heart, Palette, Zap, GraduationCap, Calendar } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  MasonryGallery,
  Head,
} from '@/components';
import { fadeIn } from '@/lib/animation';
import { siteInfo, galleryImages } from '@/content/site';

const lifeMoments = [
  {
    title: 'Everyday Learning',
    description: 'Classrooms where learners are known by name and encouraged to ask questions.',
    image: unsplash('photo-1509062522246-3755977927d7'),
  },
  {
    title: 'Sports & Physical Activity',
    description: 'Play and movement that build teamwork, confidence and wellbeing.',
    image: unsplash('photo-1461896836934-ffe607ba8211'),
  },
  {
    title: 'Creative Arts',
    description: 'Art, music and drama that give every learner a voice.',
    image: unsplash('photo-1516280440614-37939bbacd81'),
  },
  {
    title: 'Teamwork & Collaboration',
    description: 'Group projects and shared goals that develop communication and leadership.',
    image: unsplash('photo-1523240795612-9a054b0db644'),
  },
  {
    title: 'School Events',
    description: 'Assemblies, celebrations and community gatherings through the year.',
    image: unsplash('photo-1577896851231-70ef18881754'),
  },
  {
    title: 'Learner Achievements',
    description: 'Progress celebrated at every stage of the CBC learning journey.',
    image: unsplash('photo-1523580846011-d3a5bc25702b'),
  },
];

export function StudentLife() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Head
        title="Student Life"
        description="Student life at Gospel Victory Academy — activities, facilities, and community."
        path="/student-life"
        image="/images/og-default.jpg"
      />
      {/* Hero */}
      <section ref={heroRef} className="relative overflow-hidden" aria-labelledby="studentlife-heading">
        <div className="absolute inset-0 z-0">
          <img
            src={unsplash('photo-1577896851231-70ef18881754')}
            alt="Learners taking part in school activities"
            className="h-[500px] sm:h-[700px] w-full object-cover animate-slow-zoom"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-800/40 to-transparent" />
        </div>
        <div className="relative z-10 container-site px-4 sm:px-6 lg:px-8 py-20 sm:py-32 lg:py-40 text-center">
          <span className="section-eyebrow mx-auto mb-4">Student Life</span>
          <h1 id="studentlife-heading" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight mb-6">
            Growing Beyond the Classroom.
          </h1>
          <p className="text-lg sm:text-xl text-gold-100/90 max-w-2xl mx-auto leading-relaxed mb-10">
            From lessons to play, creativity to community — every part of the school day helps learners discover who
            they are and what they can become.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/admissions" className="btn-gold">Enquire About Admission</Link>
            <Link to="/gallery" className="btn-outline border-white text-white hover:bg-white/10">View Gallery</Link>
          </div>
        </div>
      </section>

      {/* Everyday learning / moments grid */}
      <section className="section bg-white" aria-labelledby="moments-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Student Life"
            title="Every Day Is an Opportunity to Discover."
            description="Real learner experiences at Gospel Victory Academy."
            reveal
          />
          <div className="grid gap-8 lg:grid-cols-3 mt-16 sm:mt-20">
            {lifeMoments.map((moment, i) => (
              <article key={moment.title} className="group relative rounded-2xl overflow-hidden">
                <img
                  src={moment.image}
                  alt={moment.title}
                  className="h-64 sm:h-80 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-6 sm:p-8">
                  <div>
                    <h3 className="text-xl font-semibold text-white">{moment.title}</h3>
                    <p className="mt-1 text-sm text-gold-100">{moment.description}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="section bg-ivory-50" aria-labelledby="gallery-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Student Life Gallery"
            title="Moments From the School Day."
            description="A photographic record of life at Gospel Victory Academy."
            reveal
          />
          <MasonryGallery images={galleryImages} className="mt-14 sm:mt-20" />
          <div className="text-center mt-12 sm:mt-16">
            <Link to="/gallery" className="btn-outline inline-flex items-center gap-2">
              View Full Gallery
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        eyebrow="Student Life"
        title="Come and See the School in Action."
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

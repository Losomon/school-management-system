/*
 * Facilities — Gospel Victory Academy
 * Creative concept: "Spaces That Inspire Discovery."
 * Only confirmed facilities are described; items marked [VERIFY] await school confirmation.
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Building2, GraduationCap } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  Head,
} from '@/components';
import { fadeIn } from '@/lib/animation';
import { siteInfo } from '@/content/site';

const facilities = [
  {
    title: 'Learning Spaces',
    description: 'Classrooms and shared learning areas where CBC lessons take place.',
    icon: BookOpen,
  },
  {
    title: 'Outdoor & Play Areas',
    description: 'Space for play, physical activity and breaks during the school day.',
    icon: Building2,
  },
  {
    title: 'School Compound',
    description: 'A safe, welcoming environment in Mathare where learners are known by name.',
    icon: GraduationCap,
  },
];

// [VERIFY] Specific facilities (library, ICT lab, science lab, sports field, etc.) pending school confirmation.
export function Facilities() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <Head
        title="Facilities"
        description="Facilities at Gospel Victory Academy — classrooms, play areas, and learning spaces."
        path="/facilities"
        image="/images/og-default.jpg"
      />
      {/* Hero */}
      <section ref={heroRef} className="relative overflow-hidden" aria-labelledby="facilities-heading">
        <div className="absolute inset-0 z-0">
          <img
            src={unsplash('photo-1562774053-701939374585')}
            alt="Gospel Victory Academy school environment"
            className="h-[500px] sm:h-[700px] w-full object-cover animate-slow-zoom"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-800/40 to-transparent" />
        </div>
        <div className="relative z-10 container-site px-4 sm:px-6 lg:px-8 py-20 sm:py-32 lg:py-40 text-center">
          <span className="section-eyebrow mx-auto mb-4">Facilities</span>
          <h1 id="facilities-heading" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight mb-6">
            Spaces That Inspire Discovery.
          </h1>
          <p className="text-lg sm:text-xl text-gold-100/90 max-w-2xl mx-auto leading-relaxed mb-10">
            A safe and welcoming school environment in Mathare, Nairobi, designed around the needs of every learner.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/contact" className="btn-gold">Arrange a School Visit</Link>
            <Link to="/admissions" className="btn-outline border-white text-white hover:bg-white/10">Admissions</Link>
          </div>
        </div>
      </section>

      {/* Introduction */}
      <section className="section bg-white" aria-labelledby="intro-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Our School Environment"
            title="A Place Where Learners Belong."
            description="Gospel Victory Academy is rooted in the Mathare community."
            reveal
          />
          <div className="mt-16 sm:mt-20 grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="space-y-6 text-charcoal-600 leading-relaxed">
              <ScrollReveal variant="up" once>
                <p>
                  The academy provides a safe, supportive setting where children can focus on learning and growth.
                  Classrooms and shared spaces are arranged to encourage participation, collaboration and curiosity.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="up" once delay={100}>
                <p>
                  Located in {siteInfo.address}, the school serves families from the surrounding neighbourhood and is
                  known as a place where learners are seen and valued as individuals.
                </p>
              </ScrollReveal>
            </div>
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-charcoal-100">
                <img
                  src={unsplash('photo-1523050854058-8df90110c9f1')}
                  alt="Gospel Victory Academy facilities"
                  className="h-[400px] w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
          </div>
          <p className="mt-12 text-center text-sm text-charcoal-500 max-w-2xl mx-auto">
            * The specific facilities shown here represent the school environment generally. A confirmed list of
            facilities (classrooms, outdoor areas, learning resources) will be published once verified by the academy.
          </p>
        </div>
      </section>

      {/* Confirmed facilities overview */}
      <section className="section bg-ivory-50" aria-labelledby="facilities-overview-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Facilities Overview"
            title="Learning Spaces at the Academy."
            description="Spaces that support the CBC learning journey."
            reveal
          />
          <div className="grid gap-6 mt-14 sm:mt-20 lg:grid-cols-3">
            {facilities.map((f, i) => {
              const Icon = f.icon === BookOpen ? BookOpen : f.icon === Building2 ? Building2 : GraduationCap;
              return (
                <article key={f.title} className="feature-card group">
                  <ScrollReveal variant="up" once delay={i * 80}>
                    <div className="feature-icon group-hover:bg-gold-500 group-hover:text-charcoal-900 transition-colors" aria-hidden="true">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="feature-title">{f.title}</h3>
                    <p className="feature-text">{f.description}</p>
                  </ScrollReveal>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        eyebrow="Facilities"
        title="Arrange a School Visit."
        description="See the learning environment for yourself and meet our team."
        primary={{ label: 'Arrange a Visit', href: '/contact' }}
        secondary={{ label: 'Admissions Enquiry', href: '/admissions' }}
        variant="charcoal"
      />
    </>
  );
}

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

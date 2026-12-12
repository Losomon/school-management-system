/*
 * Facilities — Gospel Victory Academy
 * Creative concept: "Spaces That Inspire Discovery."
 * Only confirmed facilities are described; items marked [VERIFY] await school confirmation.
 */

import { BookOpen, Building2, GraduationCap } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  Head,
  PageHero,
} from '@/components';
import { publicImages } from '@/config/images';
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
  return (
    <>
      <Head
        title="Facilities"
        description="Facilities at Gospel Victory Academy — classrooms, play areas, and learning spaces."
        path="/facilities"
        image={publicImages.campus}
      />
      <PageHero
        id="facilities-heading"
        eyebrow="Facilities"
        title={<>Spaces that <span className="italic text-gold-300">inspire discovery.</span></>}
        description="A safe and welcoming school environment in Mathare, Nairobi, designed around the needs of every learner."
        image={publicImages.campus}
        imageId="photo-1562774053-701939374585"
        alt="Illustrative stock photo of a school environment"
        primary={{ label: 'Arrange a School Visit', href: '/contact' }}
        secondary={{ label: 'Admissions', href: '/admissions' }}
      />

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
                  src={publicImages.hero}
                  alt="Illustrative stock photo of a school campus"
                  className="h-80 sm:h-[400px] w-full object-cover"
                  loading="lazy"
                  width="1200"
                  height="800"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Confirmed facilities overview */}
      <section className="section bg-ivory-100" aria-labelledby="facilities-overview-heading">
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
                <ScrollReveal key={f.title} variant="up" once delay={i * 80}>
                  <article className="feature-card group">
                    <div className="feature-icon group-hover:bg-gold-500 group-hover:text-charcoal-900 transition-colors" aria-hidden="true">
                      <Icon className="h-6 w-6" />
                    </div>
                    <h3 className="feature-title">{f.title}</h3>
                    <p className="feature-text">{f.description}</p>
                  </article>
                </ScrollReveal>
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


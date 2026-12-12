/*
 * About Us — Gospel Victory Academy
 * Creative concept: "A Vision. A Community. A Future."
 */

import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, GraduationCap, Star, Users, Handshake, Building2, BookOpen, Heart, Shield, Lightbulb, Target } from 'lucide-react';
import {
  ScrollReveal,
  CTASection,
  Head,
  PageHero,
  SectionHeading,
} from '@/components';
import { publicImages } from '@/config/images';
import { siteInfo, aboutContent } from '@/content/site';

const valueIcons: Record<string, typeof Star> = {
  Compassion: Heart,
  Integrity: Shield,
  Excellence: Star,
  Unity: Users,
  Curiosity: Lightbulb,
  Responsibility: Target,
};

export function About() {
  const values = aboutContent.values;
  const philosophy = aboutContent.philosophy;

  return (
    <>
      <Head
        title="About Us"
        description="About Gospel Victory Academy — our vision, values, and community in Mathare, Nairobi."
        path="/about"
        image={publicImages.campus}
      />
      <PageHero
        id="about-hero-title"
        eyebrow="About Gospel Victory Academy"
        title={<>Rooted in purpose.<br /><span className="italic text-gold-300">Growing through education.</span></>}
        description="Discover the story, vision and people behind Gospel Victory Academy — a learning community committed to nurturing young minds and creating opportunities for children."
        image={publicImages.campus}
        imageId="photo-1562774053-701939374585"
        alt="Illustrative stock photo of a school campus"
        primary={{ label: 'Explore Admissions', href: '/admissions' }}
        secondary={{ label: 'Arrange a Visit', href: '/contact' }}
        breadcrumb={[{ label: 'Home', href: '/' }, { label: 'About Us' }]}
      />

      {/* SECTION 2 — Our Story */}
      <section className="section bg-white" aria-labelledby="story-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="relative aspect-[4/5] lg:aspect-[3/4] rounded-2xl overflow-hidden sticky top-24">
              <img
                src={publicImages.campusLife}
                alt="Illustrative stock photo of a classroom community"
                className="h-full w-full object-cover"
                loading="lazy"
              />
              <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm rounded-xl p-5 shadow-xl border border-charcoal-100">
                <p className="text-sm text-charcoal-500 font-medium">{siteInfo.address}</p>
                <p className="mt-1 text-lg font-semibold text-charcoal-900">A Vision Became a Place of Learning</p>
              </div>
            </div>

            <div className="pt-8 lg:pt-0">
              <SectionHeading id="story-heading" eyebrow="Our Story" title="A Vision That Became a Place of Learning." className="mb-8" />

              <div className="mt-10 space-y-7 text-charcoal-600 leading-relaxed">
                <ScrollReveal variant="up" once delay={100}>
                  <p>
                    Gospel Victory Academy was founded by {siteInfo.founder} with a clear and
                    unwavering vision: to provide quality, accessible education to children in Mathare — one of Nairobi's
                    most vibrant yet underserved communities.
                  </p>
                </ScrollReveal>
                <ScrollReveal variant="up" once delay={200}>
                  <p>
                    The academy serves learners across Early Years, Primary and Junior Secondary, following Kenya’s
                    Competency-Based Curriculum. Its work is grounded in the community it serves.
                  </p>
                </ScrollReveal>
                <ScrollReveal variant="up" once delay={300}>
                  <p className="border-l-2 border-gold-400 pl-6 font-display text-2xl italic leading-snug text-forest-800">
                    Every child. Every possibility. Every future.
                  </p>
                </ScrollReveal>
                <ScrollReveal variant="up" once delay={400}>
                  <p>
                    The academy’s purpose is reflected in the way it approaches learning: nurturing knowledge,
                    character and the possibility each learner brings.
                  </p>
                </ScrollReveal>
              </div>

              <div className="mt-12 pt-8 border-t border-charcoal-100">
                <Link to="/admissions" className="btn-outline inline-flex items-center gap-2">
                  Join Our Story
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — Our Founder */}
      <section className="section bg-ivory-100" aria-labelledby="founder-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="relative">
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-xl border border-charcoal-100">
                <img
                  src={publicImages.principal}
                  alt={`Illustrative stock photo of an educator; not a portrait of ${siteInfo.founder}`}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
            <div>
              <SectionHeading id="founder-heading" eyebrow="Leadership" title="A Vision Led by Purpose." className="mb-6" />

              <div className="mt-6 flex items-center gap-3">
                <span className="feature-icon-gold" aria-hidden="true">
                  <GraduationCap className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-xl text-charcoal-900">{siteInfo.founder}</p>
                  <p className="text-gold-700 font-medium">Founder</p>
                </div>
              </div>

              <div className="mt-10 space-y-6 text-charcoal-600 leading-relaxed">
                <ScrollReveal variant="up" once delay={100}>
                  <p>
                    {siteInfo.founder} founded Gospel Victory Academy in Mathare to expand access to learning for children
                    in the community.
                  </p>
                </ScrollReveal>
                <ScrollReveal variant="up" once delay={200}>
                  <p>
                    Her founding vision continues to shape a community-focused school where learners are encouraged to
                    build knowledge, character and confidence.
                  </p>
                </ScrollReveal>
              </div>

              <div className="mt-10">
                <Link to="/contact" className="btn-primary inline-flex items-center gap-2">
                  Ask about the Academy
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — Vision and Mission */}
      <section className="section bg-white" aria-labelledby="vision-heading">
        <div className="container-site">
          <SectionHeading
            id="vision-heading"
            eyebrow="Our Direction"
            title="A school built around possibility."
            description="A shared commitment to help each learner discover their strengths and imagine what comes next."
          />

          <div className="grid lg:grid-cols-2 gap-8 mt-16 sm:mt-20">
            <article className="relative rounded-3xl p-8 sm:p-12 bg-forest-700 text-white overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <span className="feature-icon-gold" aria-hidden="true">
                    <Star className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="text-2xl font-semibold">Every child has potential.</h3>
                </div>
                <p className="text-gold-100 text-lg leading-relaxed">
                  Every child. Every possibility. Every future. This belief sits at the heart of the academy’s work in Mathare.
                </p>
              </div>
            </article>

            <article className="relative rounded-3xl p-8 sm:p-12 bg-gold-50 text-charcoal-900 overflow-hidden border border-gold-100">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <span className="feature-icon" aria-hidden="true">
                    <GraduationCap className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <h3 className="text-2xl font-semibold">Learning for the whole child.</h3>
                </div>
                <p className="text-charcoal-600 text-lg leading-relaxed">
                  CBC learning offers a foundation for knowledge, practical skills, character and confidence across each stage.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* SECTION 5 — Core Values */}
      <section className="section bg-ivory-100" aria-labelledby="values-heading">
        <div className="container-site">
          <SectionHeading
            id="values-heading"
            eyebrow="Core Values"
            title="The Values Behind Every Learning Experience"
            description="Six principles that guide our community — learners, teachers, families and leadership."
          />

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-16 sm:mt-20">
            {values.map((value, index) => (
              <ScrollReveal key={value.title} variant="up" once delay={index * 80}>
                <article className="feature-card group">
                  <div className="feature-icon-gold group-hover:scale-110 transition-transform duration-300" aria-hidden="true">
                    {ValueIcon(value.title)}
                  </div>
                  <h3 className="feature-title">{value.title}</h3>
                  <p className="feature-text">{value.description}</p>
                </article>
              </ScrollReveal>
            ))}
          </div>

        </div>
      </section>

      {/* SECTION 6 — Educational Philosophy */}
      <section className="section bg-white" aria-labelledby="philosophy-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden sticky top-24">
              <img
                src={publicImages.classroom}
                alt="Illustrative stock photo of learners engaged in collaborative learning"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>

            <div className="pt-4 lg:pt-0">
              <SectionHeading id="philosophy-heading" eyebrow="Educational Philosophy" title="Every Learner Has the Potential to Grow." className="mb-8" />

              <p className="mt-8 text-charcoal-600 text-lg leading-relaxed">
                At Gospel Victory Academy, we believe that education is not a one-size-fits-all journey. Our approach
                is built on the conviction that every child arrives with unique gifts, interests and ways of learning.
                Our role is to create the conditions where those gifts can flourish.
              </p>

              <div className="mt-10 space-y-4">
                {philosophy.map((item, index) => (
                  <ScrollReveal key={item} variant="up" once delay={index * 80}>
                    <div className="flex gap-4 p-4 rounded-xl bg-ivory-100 border border-charcoal-100 hover:border-gold-200 transition-colors">
                      <span className="feature-icon" aria-hidden="true">
                        <BookOpen className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="text-charcoal-700 pt-1">{item}</p>
                    </div>
                  </ScrollReveal>
                ))}
              </div>

              <div className="mt-12">
                <Link to="/academics" className="btn-primary inline-flex items-center gap-2">
                  Explore Our Academics
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — Our Community */}
      <section className="section bg-ivory-100" aria-labelledby="community-heading">
        <div className="container-site">
          <SectionHeading
            id="community-heading"
            eyebrow="Our Community"
            title="A School Connected to Its Community"
            description="Gospel Victory Academy is more than a place of learning — it's a community where families, educators and neighbours grow together."
          />

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 mt-16 sm:mt-20">
            <div className="space-y-6">
              <ScrollReveal variant="up" once>
                <p className="text-charcoal-600 text-lg leading-relaxed">
                  The academy's strength lies in its relationships. From the daily greeting at the gate to the
                  parent-teacher conferences that feel like conversations between partners, community is woven into
                  every aspect of school life.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="up" once delay={100}>
                <p className="text-charcoal-600 leading-relaxed">
                  Parents and guardians are active participants — volunteering at events, supporting homework routines,
                  attending workshops on child development, and serving on school committees. Teachers know each
                  learner's family context and work collaboratively with parents to support every child's growth.
                </p>
              </ScrollReveal>
              <ScrollReveal variant="up" once delay={200}>
                <p className="text-charcoal-600 leading-relaxed">
                  Beyond the school gates, Gospel Victory Academy is part of the fabric of Mathare — participating in
                  community initiatives and providing a safe, positive space for children.
                </p>
              </ScrollReveal>
            </div>

            <div className="relative grid gap-4 grid-cols-2 lg:grid-cols-3">
              {[
                { icon: Users, label: 'Learners', desc: 'Learning together' },
                { icon: Handshake, label: 'Families', desc: 'Active parent partnership' },
                { icon: GraduationCap, label: 'Teachers', desc: 'Dedicated educators' },
                { icon: Building2, label: 'Neighbourhood', desc: 'Rooted in Mathare' },
              ].map((item) => (
                <div key={item.label} className="p-5 rounded-xl bg-white border border-charcoal-100 hover:border-gold-200 transition-colors">
                  <div className="feature-icon-gold" aria-hidden="true">
                    <item.icon className="h-5 w-5" />
                  </div>
                  <h4 className="mt-3 font-semibold text-charcoal-900">{item.label}</h4>
                  <p className="mt-1 text-sm text-charcoal-500">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 — Final CTA */}
      <CTASection
        eyebrow="About Us"
        title="Be Part of a Story That Is Still Growing."
        description="Discover our learning community and explore the opportunities available for your child."
        primary={{ label: 'Explore Admissions', href: '/admissions' }}
        secondary={{ label: 'Contact Our School', href: '/contact' }}
        variant="charcoal"
      />
    </>
  );
}

function ValueIcon(name: string) {
  const Comp = valueIcons[name] ?? Star;
  return <Comp className="h-6 w-6" />;
}


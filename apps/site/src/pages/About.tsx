/*
 * About Us — Gospel Victory Academy
 * Creative concept: "A Vision. A Community. A Future."
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, GraduationCap, Star, Users, Handshake, Building2, BookOpen, Heart, Shield, Lightbulb, Target } from 'lucide-react';
import {
  ScrollReveal,
  CTASection,
  Head,
} from '@/components';
import { fadeIn } from '@/lib/animation';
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
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const values = aboutContent.values;
  const philosophy = aboutContent.philosophy;

  return (
    <>
      <Head
        title="About Us"
        description="About Gospel Victory Academy — our vision, values, and community in Mathare, Nairobi."
        path="/about"
        image="/images/og-default.jpg"
      />
      {/* SECTION 1 — About Hero */}
      <section ref={heroRef} className="relative min-h-[70vh] sm:min-h-[80vh] lg:min-h-[90vh] flex items-center overflow-hidden" aria-labelledby="about-hero-title">
        <div className="absolute inset-0 z-0">
          <img
            src={unsplash('photo-1562774053-701939374585')}
            alt="Gospel Victory Academy campus and learners"
            className="h-full w-full object-cover animate-slow-zoom"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/85 via-forest-800/50 to-transparent" />
        </div>

        <div className="relative z-10 container-site py-20 sm:py-28">
          <nav className="flex items-center gap-2 text-sm text-gold-200 mb-10" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <span className="text-white font-medium">About Us</span>
          </nav>

          <div className="max-w-3xl">
            <h1 id="about-hero-title" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight mb-6">
              Rooted in Purpose.<br /><span className="text-gold-400 italic">Growing Through Education.</span>
            </h1>
            <p className="text-lg sm:text-xl text-gold-100/90 max-w-2xl leading-relaxed mb-10">
              Discover the story, vision and people behind Gospel Victory Academy — a learning community committed to
              nurturing young minds and creating opportunities for children.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link to="/admissions" className="btn-gold inline-flex items-center gap-2">
                Explore Admissions
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn-outline border-white text-white hover:bg-white/10 inline-flex items-center gap-2">
                Arrange a Visit
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2 — Our Story */}
      <section className="section bg-white" aria-labelledby="story-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="relative aspect-[4/5] lg:aspect-[3/4] rounded-2xl overflow-hidden sticky top-24">
              <img
                src={unsplash('photo-1577896851231-70ef18881754')}
                alt="Gospel Victory Academy early days"
                className="h-full w-full object-cover animate-slow-zoom"
                loading="lazy"
              />
              <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm rounded-xl p-5 shadow-xl border border-charcoal-100">
                <p className="text-sm text-charcoal-500 font-medium">Est. {siteInfo.founded} · {siteInfo.address}</p>
                <p className="mt-1 text-lg font-semibold text-charcoal-900">A Vision Became a Place of Learning</p>
              </div>
            </div>

            <div className="pt-8 lg:pt-0">
              <ScrollReveal variant="up" once>
                <span className="section-eyebrow">Our Story</span>
                <h2 id="story-heading" className="section-title mt-2 text-left max-w-xl">
                  A Vision That Became a Place of Learning.
                </h2>
              </ScrollReveal>

              <div className="mt-10 space-y-7 text-charcoal-600 leading-relaxed">
                <ScrollReveal variant="up" once delay={100}>
                  <p>
                    Gospel Victory Academy was founded in {siteInfo.founded} by {siteInfo.founder} with a clear and
                    unwavering vision: to provide quality, accessible education to children in Mathare — one of Nairobi's
                    most vibrant yet underserved communities.
                  </p>
                </ScrollReveal>
                <ScrollReveal variant="up" once delay={200}>
                  <p>
                    The academy began as a modest faith-based initiative, responding to a pressing need: families in
                    Mathare who wanted more for their children but had limited options. What started with a handful of
                    learners has grown into a thriving CBC school serving the Mathare community.
                  </p>
                </ScrollReveal>
                <ScrollReveal variant="up" once delay={300}>
                  <blockquote className="border-l-4 border-gold-400 pl-6 italic text-charcoal-700 relative my-6">
                    <span className="absolute -left-3 top-0 text-5xl text-gold-300 font-serif leading-none">"</span>
                    Every child in Mathare deserves the same quality of education as any child anywhere else.
                    <span className="absolute right-0 bottom-0 text-5xl text-gold-300 font-serif leading-none">"</span>
                  </blockquote>
                </ScrollReveal>
                <ScrollReveal variant="up" once delay={400}>
                  <p>
                    Today, Gospel Victory Academy stands as a pillar in the community — a place where children are known
                    by name, where teachers go beyond the curriculum to nurture character, and where families find a
                    supportive partner in their children's education.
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
      <section className="section bg-ivory-50" aria-labelledby="founder-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="relative">
              <div className="relative aspect-[3/4] rounded-2xl overflow-hidden shadow-xl border border-charcoal-100">
                <img
                  src={unsplash('photo-1560250097-0b93528c311a')}
                  alt={`Pastor ${siteInfo.founder}, Founder and Director`}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
            <div>
              <ScrollReveal variant="up" once>
                <span className="section-eyebrow">Leadership</span>
                <h2 id="founder-heading" className="section-title mt-2 text-left">
                  A Vision Led by Purpose.
                </h2>
              </ScrollReveal>

              <div className="mt-6 flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gold-100 flex items-center justify-center">
                  <GraduationCap className="h-6 w-6 text-gold-700" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-xl text-charcoal-900">{siteInfo.founder}</p>
                  <p className="text-gold-700 font-medium">Founder & Director</p>
                </div>
              </div>

              <div className="mt-10 space-y-6 text-charcoal-600 leading-relaxed">
                <ScrollReveal variant="up" once delay={100}>
                  <p>
                    {siteInfo.founder} founded Gospel Victory Academy in {siteInfo.founded} after years of community
                    ministry work in Mathare. Through her work with families, she witnessed firsthand the barriers that
                    prevented children from accessing quality education.
                  </p>
                </ScrollReveal>
                <ScrollReveal variant="up" once delay={200}>
                  <p>
                    Her response was to create a school rooted in faith, excellence and community service. Under her
                    leadership, the academy has grown to become a trusted institution for families across Mathare,
                    implementing the Competency-Based Curriculum with a steadfast commitment to accessible education.
                  </p>
                </ScrollReveal>
              </div>

              <div className="mt-10">
                <Link to="/about" className="btn-primary inline-flex items-center gap-2">
                  Meet Our Full Team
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
          <ScrollReveal variant="up" once>
            <span className="section-eyebrow">Our Direction</span>
            <h2 id="vision-heading" className="section-title">Vision & Mission</h2>
            <p className="section-description">The guiding stars that shape every decision at Gospel Victory Academy.</p>
          </ScrollReveal>

          <div className="grid lg:grid-cols-2 gap-8 mt-16 sm:mt-20">
            <article className="relative rounded-3xl p-8 sm:p-12 bg-forest-700 text-white overflow-hidden">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-12 rounded-xl bg-gold-500/20 flex items-center justify-center">
                    <Star className="h-6 w-6 text-gold-300" aria-hidden="true" />
                  </div>
                  <h3 className="text-2xl font-semibold">{aboutContent.vision.title}</h3>
                </div>
                <p className="text-gold-100 text-lg leading-relaxed">{aboutContent.vision.text}</p>
                <p className="mt-6 text-xs text-gold-300/70">{aboutContent.vision.note}</p>
              </div>
            </article>

            <article className="relative rounded-3xl p-8 sm:p-12 bg-gold-50 text-charcoal-900 overflow-hidden border border-gold-100">
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-12 rounded-xl bg-forest-100 flex items-center justify-center">
                    <GraduationCap className="h-6 w-6 text-forest-700" aria-hidden="true" />
                  </div>
                  <h3 className="text-2xl font-semibold">{aboutContent.mission.title}</h3>
                </div>
                <p className="text-charcoal-600 text-lg leading-relaxed">{aboutContent.mission.text}</p>
                <p className="mt-6 text-xs text-charcoal-600/70">{aboutContent.mission.note}</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* SECTION 5 — Core Values */}
      <section className="section bg-ivory-50" aria-labelledby="values-heading">
        <div className="container-site">
          <ScrollReveal variant="up" once>
            <span className="section-eyebrow">Core Values</span>
            <h2 id="values-heading" className="section-title">The Values Behind Every Learning Experience</h2>
            <p className="section-description">Six principles that guide our community — learners, teachers, families and leadership.</p>
          </ScrollReveal>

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

          <p className="mt-10 text-center text-xs text-charcoal-500">
            * Core values to be confirmed by the academy leadership before publication.
          </p>
        </div>
      </section>

      {/* SECTION 6 — Educational Philosophy */}
      <section className="section bg-white" aria-labelledby="philosophy-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden sticky top-24">
              <img
                src={unsplash('photo-1509062522246-3755977927d7')}
                alt="Learners engaged in collaborative learning"
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>

            <div className="pt-4 lg:pt-0">
              <ScrollReveal variant="up" once>
                <span className="section-eyebrow">Educational Philosophy</span>
                <h2 id="philosophy-heading" className="section-title mt-2 text-left">
                  Every Learner Has the Potential to Grow.
                </h2>
              </ScrollReveal>

              <p className="mt-8 text-charcoal-600 text-lg leading-relaxed">
                At Gospel Victory Academy, we believe that education is not a one-size-fits-all journey. Our approach
                is built on the conviction that every child arrives with unique gifts, interests and ways of learning.
                Our role is to create the conditions where those gifts can flourish.
              </p>

              <div className="mt-10 space-y-4">
                {philosophy.map((item, index) => (
                  <ScrollReveal key={item} variant="up" once delay={index * 80}>
                    <div className="flex gap-4 p-4 rounded-xl bg-ivory-50 border border-charcoal-100 hover:border-gold-200 transition-colors">
                      <div className="h-10 w-10 rounded-lg bg-forest-100 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="h-5 w-5 text-forest-700" aria-hidden="true" />
                      </div>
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
      <section className="section bg-ivory-50" aria-labelledby="community-heading">
        <div className="container-site">
          <ScrollReveal variant="up" once>
            <span className="section-eyebrow">Our Community</span>
            <h2 id="community-heading" className="section-title">A School Connected to Its Community</h2>
            <p className="section-description">Gospel Victory Academy is more than a place of learning — it's a community where families, educators and neighbours grow together.</p>
          </ScrollReveal>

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

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

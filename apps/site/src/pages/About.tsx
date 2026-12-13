/*
 * About Us — Gospel Victory Academy
 * Creative concept: "A Vision. A Community. A Future."
 */

import { Link } from 'react-router-dom';
import { BookOpenCheck, ChevronRight, Fingerprint, GraduationCap, Hammer, MapPin, Star, Users, Handshake, Heart, Shield, Lightbulb, Target } from 'lucide-react';
import {
  ScrollReveal,
  CTASection,
  Head,
  PageHero,
  SectionHeading,
} from '@/components';
import {
  publicImages,
  imageDimensions,
  localSrcSet,
} from '@/config/images';
import { siteInfo, aboutContent } from '@/content/site';

const valueIcons: Record<string, typeof Star> = {
  Compassion: Heart,
  Integrity: Shield,
  Excellence: Star,
  Unity: Users,
  Curiosity: Lightbulb,
  Responsibility: Target,
};

const communityPillars = [
  { icon: Users, label: 'Learners', desc: 'Learning together' },
  { icon: Handshake, label: 'Families', desc: 'Active parent partnership' },
  { icon: GraduationCap, label: 'Teachers', desc: 'Dedicated educators' },
  { icon: MapPin, label: 'Neighbourhood', desc: 'Rooted in Mathare' },
];

/* Each philosophy statement carries its own medallion — distinct icon, shape
   and fill — so the four points read as four ideas, not one repeated row. */
const philosophyStyles = [
  {
    icon: BookOpenCheck,
    medallion: 'bg-gold-500 text-charcoal-900 rounded-full',
    iconClass: 'h-5 w-5',
  },
  {
    icon: Fingerprint,
    medallion: 'bg-forest-700 text-white rounded-2xl',
    iconClass: 'h-5 w-5',
  },
  {
    icon: Hammer,
    medallion: 'border-2 border-gold-500 bg-white text-forest-800 rounded-full',
    iconClass: 'h-5 w-5',
  },
  {
    icon: Lightbulb,
    medallion: 'bg-forest-700 text-gold-300 rotate-45 rounded-xl [&>svg]:-rotate-45',
    iconClass: 'h-5 w-5',
  },
  {
    icon: Heart,
    medallion: 'border-2 border-forest-700 bg-gold-100 text-forest-800 rounded-full',
    iconClass: 'h-5 w-5',
  },
];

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
        alt="Gospel Victory Academy school campus"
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
                alt="Classroom community at Gospel Victory Academy"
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
                  alt="School leadership at Gospel Victory Academy"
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
                alt="Learners engaged in collaborative learning at Gospel Victory Academy"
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

              <div className="relative mt-12">
                <span
                  className="absolute bottom-5 left-6 top-5 w-px bg-gradient-to-b from-gold-400/0 via-gold-400/60 to-gold-400/0"
                  aria-hidden="true"
                />
                <div className="space-y-8">
                  {philosophy.map((item, index) => {
                    const style = philosophyStyles[index] ?? philosophyStyles[0];
                    const Icon = style.icon;
                    return (
                      <ScrollReveal key={item} variant="up" delay={index * 0.08}>
                        <div className="group relative flex items-start gap-5">
                          <span
                            className={`relative z-10 inline-flex h-12 w-12 shrink-0 items-center justify-center shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5 ${style.medallion}`}
                            aria-hidden="true"
                          >
                            <Icon className={style.iconClass} aria-hidden="true" />
                          </span>
                          <p className="flex-1 pt-2.5 text-lg leading-relaxed text-charcoal-700">{item}</p>
                          <span
                            className="hidden pt-1 font-display text-3xl font-semibold leading-none text-gold-500/50 sm:block"
                            aria-hidden="true"
                          >
                            {String(index + 1).padStart(2, '0')}
                          </span>
                        </div>
                      </ScrollReveal>
                    );
                  })}
                </div>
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

      {/* SECTION 7 — Our Community: a dark editorial band, narrative left,
          photo collage right, and a ruled ledger of the four relationships. */}
      <section className="relative overflow-hidden bg-forest-900 py-16 sm:py-24 lg:py-32" aria-labelledby="community-heading">
        <span
          className="pointer-events-none absolute -bottom-10 right-0 select-none font-display text-[11rem] font-semibold italic leading-none text-white/[0.04] sm:text-[15rem]"
          aria-hidden="true"
        >
          Together
        </span>
        <div className="h-px bg-gradient-to-r from-transparent via-gold-500/70 to-transparent" aria-hidden="true" />
        <div className="container-site relative pt-16 sm:pt-20">
          <div className="grid gap-14 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <div className="lg:sticky lg:top-32">
                <ScrollReveal variant="up">
                  <span className="section-eyebrow-on-dark">Our Community</span>
                  <h2 id="community-heading" className="font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
                    A School Connected to Its <span className="italic text-gold-300">Community</span>
                  </h2>
                  <p className="mt-6 text-lg leading-relaxed text-gold-100">
                    Gospel Victory Academy is more than a place of learning — it's a community where families,
                    educators and neighbours grow together.
                  </p>
                </ScrollReveal>
                <ScrollReveal variant="up" delay={0.1}>
                  <p className="mt-6 leading-relaxed text-white/75">
                    Parents and guardians are active participants — volunteering at events, supporting homework
                    routines, attending workshops on child development, and serving on school committees. Teachers
                    know each learner's family context and work collaboratively with parents to support every child's
                    growth.
                  </p>
                  <blockquote className="mt-8 border-l-2 border-gold-400 pl-6 font-display text-2xl italic leading-snug text-white">
                    "From the daily greeting at the gate… community is woven into every aspect of school life."
                  </blockquote>
                  <p className="mt-8 leading-relaxed text-white/75">
                    Beyond the school gates, Gospel Victory Academy is part of the fabric of Mathare — participating
                    in community initiatives and providing a safe, positive space for children.
                  </p>
                </ScrollReveal>
              </div>
            </div>

            <div className="relative lg:col-span-7">
              <ScrollReveal variant="right">
                <div className="photo-offset-frame-gold relative">
                  <figure className="group relative overflow-hidden rounded-3xl shadow-2xl">
                    <img
                      src={publicImages.news}
                      srcSet={localSrcSet(publicImages.news)}
                      sizes="(max-width: 1023px) 100vw, 58vw"
                      alt="The Gospel Victory Academy community gathered together at school"
                      className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                      decoding="async"
                      width={imageDimensions(publicImages.news)?.width}
                      height={imageDimensions(publicImages.news)?.height}
                    />
                    <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-forest-950/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                      <MapPin className="h-4 w-4 text-gold-300" aria-hidden="true" />
                      Rooted in Mathare
                    </span>
                  </figure>
                  <figure className="absolute -bottom-10 -left-3 hidden w-52 -rotate-2 rounded-2xl border-4 border-white shadow-xl sm:block lg:-left-8 lg:w-60">
                    <img
                      src={publicImages.graduation}
                      srcSet={localSrcSet(publicImages.graduation)}
                      sizes="240px"
                      alt="Learners celebrating together at Gospel Victory Academy"
                      className="aspect-[4/3] w-full rounded-xl object-cover"
                      loading="lazy"
                      decoding="async"
                      width={imageDimensions(publicImages.graduation)?.width}
                      height={imageDimensions(publicImages.graduation)?.height}
                    />
                  </figure>
                </div>
              </ScrollReveal>
            </div>
          </div>

          <ScrollReveal variant="up" className="mt-20 sm:mt-24">
            <div className="grid border-t border-white/15 sm:grid-cols-2 lg:grid-cols-4">
              {communityPillars.map((item, i) => (
                <article
                  key={item.label}
                  className={`group p-7 transition-colors duration-300 hover:bg-white/5 sm:p-8 ${
                    i > 0 ? 'border-t border-white/15 sm:border-t-0 sm:border-l' : ''
                  } ${i >= 2 ? 'sm:border-t lg:border-t-0' : ''} ${i === 2 ? 'sm:border-l-0 lg:border-l' : ''}`}
                >
                  <div className="flex items-start justify-between">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-gold-400/60 text-gold-300 transition-colors duration-300 group-hover:bg-gold-500 group-hover:text-charcoal-900" aria-hidden="true">
                      <item.icon className="h-5 w-5" />
                    </span>
                    <span className="font-display text-3xl font-semibold leading-none text-gold-500/50" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-semibold text-white">{item.label}</h3>
                  <p className="mt-2 leading-relaxed text-white/70">{item.desc}</p>
                </article>
              ))}
            </div>
          </ScrollReveal>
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


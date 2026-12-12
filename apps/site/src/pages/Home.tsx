/*
 * Homepage — Gospel Victory Academy
 * Creative concept: "Every Child Has a Story. Every Story Deserves a Future."
 * All proposed marketing copy is pending school approval; verified facts only.
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import {
  ArrowDown,
  ArrowDownRight,
  ArrowUpRight,
  ChevronRight,
  BookOpen,
  Palette,
  Shield,
  Users,
  Star,
  MapPin,
} from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  Head,
  Logo,
  ContactForm,
} from '@/components';
import {
  siteInfo,
  announcementBar,
  headerCta,
  siteNavigation,
  homeFeatures,
  academicsContent,
  studentLifeContent,
  leadershipContent,
  environmentContent,
  newsContent,
  admissionsCtaContent,
  contactDetails,
  copyrightHolder,
  galleryImages,
  homePathways,
  newsItems,
} from '@/content/site';
import { publicImages, unsplashSizes, unsplashSrcSet } from '@/config/images';
import { fadeIn, slowZoom, clipReveal, registerTrigger, prefersReducedMotion } from '@/lib/animation';

export function Home() {
  const heroBgRef = useRef<HTMLImageElement>(null);
  const heroContainerRef = useRef<HTMLDivElement>(null);
  const featuresContainerRef = useRef<HTMLDivElement>(null);
  const academicsImgRef = useRef<HTMLImageElement>(null);
  const founderImgRef = useRef<HTMLImageElement>(null);
  const founderTextRef = useRef<HTMLDivElement>(null);
  const environmentContainerRef = useRef<HTMLDivElement>(null);
  const ctaPanelRef = useRef<HTMLDivElement>(null);

  /* --- Cinematic hero animation (plays on mount) --- */
  useEffect(() => {
    if (prefersReducedMotion()) {
      gsap.set(heroBgRef.current, { opacity: 1, scale: 1, clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0% 100%)' });
      gsap.set(heroContainerRef.current, { opacity: 1, y: 0 });
      return;
    }

    const tl = gsap.timeline();

    tl.to(heroBgRef.current, {
      clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0% 100%)',
      duration: 1.2,
      ease: 'expo.out',
    })
      .from(
        heroContainerRef.current,
        { opacity: 0, y: 30, duration: 0.8, ease: 'power3.out' },
        '-=0.6',
      )
      .from(
        heroContainerRef.current.querySelectorAll<HTMLElement>('.hero-line'),
        {
          opacity: 0,
          y: 20,
          duration: 0.5,
          stagger: 0.15,
          ease: 'power3.out',
        },
        '-=0.4',
      )
      .from(
        heroContainerRef.current.querySelectorAll<HTMLElement>('.hero-line-gold'),
        {
          opacity: 0,
          y: 20,
          duration: 0.5,
          stagger: 0.15,
          ease: 'power3.out',
        },
        '-=0.35',
      )
      .from(
        heroContainerRef.current.querySelector<HTMLElement>('.hero-support'),
        { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out' },
        '-=0.3',
      )
      .from(
        heroContainerRef.current.querySelectorAll<HTMLElement>('.hero-cta'),
        {
          opacity: 0,
          y: 20,
          duration: 0.5,
          stagger: 0.12,
          ease: 'power3.out',
        },
        '-=0.25',
      )
      .from(
        heroContainerRef.current.querySelector<HTMLElement>('.hero-scroll'),
        { opacity: 0, y: 20, duration: 0.6, ease: 'power3.out' },
        '-=0.2',
      );

    slowZoom(heroBgRef.current);

    return () => {
      tl.kill();
      gsap.set(heroBgRef.current, { clearProps: 'clipPath,scale' });
      gsap.set(heroContainerRef.current, { clearProps: 'opacity,y' });
    };
  }, []);

  return (
    <>
      <Head
        title="Home"
        description="Gospel Victory Academy — a community-focused CBC school in Mathare, Nairobi. Every child deserves a chance to shine."
        path="/"
        image={publicImages.hero}
      />

      {/* SECTION 03 — Cinematic Hero */}
      <section
        ref={heroContainerRef}
        className="hero relative overflow-hidden"
        aria-labelledby="hero-title"
        style={{ minHeight: '85svh' }}
      >
        <div className="absolute inset-0 z-0">
          <img
            ref={heroBgRef}
            src={publicImages.hero}
            srcSet={unsplashSrcSet('photo-1523050854058-8df90110c9f1')}
            sizes="100vw"
            alt="Illustrative stock photo of learners arriving at school"
            className="h-full w-full object-cover"
            loading="eager"
            fetchPriority="high"
            decoding="async"
            width="1600"
            height="900"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/85 via-forest-900/55 to-forest-900/35" />
        </div>

        <div className="relative z-10 container-site flex flex-col h-full justify-between pt-20 sm:pt-28 pb-12 sm:pb-16 lg:pb-24">
          <div className="max-w-2xl lg:max-w-xl">
            <span className="hero-line section-eyebrow-on-dark inline-block">{siteInfo.tagline}</span>
            <h1 id="hero-title" className="mt-4 text-5xl sm:text-6xl lg:text-7xl font-medium text-white leading-[1.05]">
              <span className="hero-line block">Every Child Has a Story.</span>
              <span className="hero-line-gold block mt-2 text-gold-300 italic">Every Story Deserves a Future.</span>
            </h1>
            <p className="hero-support mt-8 text-lg sm:text-xl text-white leading-relaxed max-w-lg">
              At Gospel Victory Academy, we believe every learner deserves an opportunity to discover their
              potential, develop their abilities and grow towards a brighter future.
            </p>
            <div className="hero-cta mt-10 flex flex-col sm:flex-row gap-4">
              <Link to="/about" className="btn-gold group">
                Discover Our School
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link to="/admissions" className="btn-outline-light group">
                Explore Admissions
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="hero-scroll mt-8 sm:mt-10 flex items-center justify-center">
            <a href="#intro" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white transition-colors hover:bg-white/20" aria-label="Scroll to discover the academy">
              <ArrowDown className="h-5 w-5 animate-bounce" />
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 04 — School Introduction */}
      <section id="intro" className="section bg-ivory-100" aria-labelledby="intro-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="order-2 lg:order-1 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-charcoal-100">
                <img
                  src={publicImages.campus}
                  alt="Illustrative stock photo of a school building"
                  className="h-[440px] sm:h-[520px] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-sm rounded-xl p-5 sm:p-7 shadow-xl border border-charcoal-100">
                  <h3 className="text-lg font-semibold text-charcoal-900">A place to grow</h3>
                  <p className="mt-1 text-sm text-charcoal-600">
                    Rooted in Mathare, serving the community with purpose.
                  </p>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <SectionHeading
                eyebrow="About Gospel Victory Academy"
                title="More Than a School. A Place to Grow."
                description="Learning with Purpose. Growing Together."
                reveal
              />
              <p className="mt-8 text-charcoal-600 leading-relaxed">
                Founded by {siteInfo.founder}, Gospel Victory Academy began with a simple conviction: every child
                in Mathare deserves quality education. Today the academy serves learners across Early Years,
                Primary and Junior Secondary, following the Competency-Based Curriculum with care, creativity and
                character at the centre.
              </p>
              <div className="mt-10 space-y-4">
                {[
                  'A welcoming community where every learner is known by name.',
                  'Character development woven into every subject and interaction.',
                  'Practical, experiential learning connected to real life.',
                ].map((statement, i) => (
                  <div key={i} className="flex items-start gap-3">
                    <span className="shrink-0 text-gold-500 font-bold text-lg">✦</span>
                    <p className="text-charcoal-600 leading-relaxed">{statement}</p>
                  </div>
                ))}
              </div>
              <Link to="/about" className="mt-10 btn-outline inline-flex items-center gap-2">
                Discover Our Story
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 05 — Why Gospel Victory Academy */}
      <section aria-labelledby="features-heading">
        <div className="container-site">
          <SectionHeading
            id="features-heading"
            eyebrow="Why Gospel Victory Academy?"
            title="An Education That Goes Beyond the Classroom."
            description="Four strengths that guide every classroom, every lesson and every interaction."
            reveal
            revealVariant="up"
          />
          <ScrollReveal
            variant="up"
            once
            stagger
            className="mt-16 sm:mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-4"
          >
            {homeFeatures.map((f) => (
              <article key={f.title} className="feature-card group relative">
                <div className="feature-icon group-hover:bg-gold-500 group-hover:text-charcoal-900 transition-colors duration-300" aria-hidden="true">
                  <PillarIcon name={f.icon} />
                </div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-text">{f.description}</p>
              </article>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 06 — Academics */}
      <section className="section bg-white" aria-labelledby="academics-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="order-2 lg:order-1">
              <SectionHeading
                id="academics-heading"
                eyebrow={academicsContent.eyebrow}
                title={academicsContent.title}
                description={academicsContent.description}
                reveal
              />
              <div className="mt-10 space-y-4">
                {homePathways.map((p) => (
                  <div key={p.number} className="flex items-center gap-4">
                    <div className="shrink-0 inline-flex items-center justify-center h-12 w-12 rounded-full bg-forest-700 text-white text-xl font-bold">
                      {p.number}
                    </div>
                    <div>
                      <h4 className="font-semibold text-charcoal-900">{p.title}</h4>
                      <p className="text-sm text-charcoal-600 leading-relaxed">{p.description}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link to={academicsContent.button.href} className="mt-10 btn-primary inline-flex items-center gap-2">
                {academicsContent.button.label}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="order-1 lg:order-2 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-charcoal-100">
                <img
                  ref={academicsImgRef}
                  src={publicImages.classroom}
                  alt="Illustrative stock photo of a classroom learning activity"
                  className="h-[440px] sm:h-[520px] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 07 — Student Life */}
      <section className="section bg-ivory-100" aria-labelledby="life-heading">
        <div className="container-site">
          <SectionHeading
            id="life-heading"
            eyebrow={studentLifeContent.eyebrow}
            title={studentLifeContent.title}
            description={studentLifeContent.description}
            reveal
          />
          <MasonryGallery images={galleryImages} className="mt-14 sm:mt-20" />
          <div className="text-center mt-12 sm:mt-16">
            <Link to={studentLifeContent.button.href} className="btn-outline inline-flex items-center gap-2">
              {studentLifeContent.button.label}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 08 — Leadership */}
      <section className="section bg-white" aria-labelledby="leadership-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="order-2 lg:order-1 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-charcoal-100 group">
                <img
                  ref={founderImgRef}
                  src={publicImages.leadership}
                  alt="Illustrative temporary placeholder; not a portrait of the founder"
                  className="h-[440px] sm:h-[520px] w-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                  decoding="async"
                />
                <div className="absolute inset-0 bg-forest-700/10 group-hover:bg-forest-700/20 transition-colors duration-500" />
              </div>
              <div className="mt-6 flex items-center gap-3">
                <span className="feature-icon-gold" aria-hidden="true">
                  <Star className="h-6 w-6" aria-hidden="true" />
                </span>
                <div>
                  <p className="font-semibold text-xl text-charcoal-900">{leadershipContent.founder}</p>
                  <p className="text-gold-700 font-medium">{leadershipContent.founderRole}</p>
                </div>
              </div>
            </div>
            <div ref={founderTextRef} className="order-1 lg:order-2">
              <SectionHeading
                eyebrow={leadershipContent.eyebrow}
                title={leadershipContent.title}
                description={leadershipContent.description}
                reveal
              />
              <p className="mt-8 text-charcoal-600 leading-relaxed">
                Gospel Victory Academy was founded to make quality learning more accessible to families in Mathare.
                Its founding purpose continues to shape a welcoming community where every learner can grow.
              </p>
              <Link to={leadershipContent.button.href} className="mt-10 btn-primary inline-flex items-center gap-2">
                {leadershipContent.button.label}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 09 — The Learning Environment */}
      <section className="section bg-ivory-100" aria-labelledby="environment-heading">
        <div className="container-site">
          <SectionHeading
            id="environment-heading"
            eyebrow={environmentContent.eyebrow}
            title={environmentContent.title}
            description={environmentContent.description}
            reveal
          />
          <div className="mt-16 sm:mt-20 grid lg:grid-cols-2 gap-8 items-start">
            <div className="lg:col-span-2 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-charcoal-100 aspect-[4/3]">
                <img
                  src={publicImages.campusLife}
                  alt="Illustrative stock photo of the school environment"
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="relative rounded-2xl overflow-hidden shadow-sm border border-charcoal-100 aspect-[3/4]">
                <img
                  src={publicImages.classroom}
                  alt="Illustrative stock photo of a classroom"
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="relative rounded-2xl overflow-hidden shadow-sm border border-charcoal-100 aspect-[3/4]">
                <img
                  src={publicImages.sports}
                  alt="Illustrative stock photo of sport and play"
                  className="h-full w-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          </div>
          <div className="mt-12 sm:mt-16 text-center max-w-2xl mx-auto">
            <p className="text-charcoal-600 leading-relaxed">
              Rooted in Mathare, Nairobi — classrooms and outdoor spaces where learners grow every day.
            </p>
            <Link to={environmentContent.button.href} className="mt-8 btn-outline-light inline-flex items-center gap-2">
              {environmentContent.button.label}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 10 — School Stories */}
      <section className="section bg-white" aria-labelledby="news-heading">
        <div className="container-site">
          <SectionHeading
            id="news-heading"
            eyebrow={newsContent.eyebrow}
            title={newsContent.title}
            description={newsContent.description}
            reveal
          />
          {newsItems.length > 0 ? (
            <div className="mt-14 sm:mt-20 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
              <div className="border-l-2 border-gold-500 pl-6 sm:pl-10">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest-700">Featured story</p>
                <h3 className="mt-4 max-w-2xl font-display text-3xl leading-tight text-charcoal-900 sm:text-4xl">
                  {newsItems[0].title}
                </h3>
              </div>
              <div className="lg:justify-self-end">
                <p className="max-w-md text-charcoal-600">{newsItems[0].excerpt}</p>
                <Link to={`/news/${newsItems[0].slug}`} className="news-card-link mt-5">
                  Read More <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="mt-14 sm:mt-20 flex flex-col items-center justify-center text-center max-w-2xl mx-auto">
              <p className="text-charcoal-600 leading-relaxed mb-8">
                Academy news, learner projects and community moments will appear here once approved by the school.
              </p>
              <Link to={newsContent.button.href} className="btn-outline inline-flex items-center gap-2">
                {newsContent.button.label}
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 11 — Admissions CTA */}
      <CTASection
        eyebrow={admissionsCtaContent.eyebrow}
        title={admissionsCtaContent.title}
        description={admissionsCtaContent.description}
        primary={admissionsCtaContent.primary}
        secondary={admissionsCtaContent.secondary}
        variant="forest"
        className="relative overflow-hidden"
      />

      {/* SECTION 12 — Contact and Location */}
      <section id="contact" className="section bg-white" aria-labelledby="contact-heading">
        <div className="container-site">
          <SectionHeading
            id="contact-heading"
            eyebrow="Contact"
            title="We Would Love to Hear From You."
            description="Get in touch with Gospel Victory Academy about learning, admissions or arranging a visit."
            reveal
          />
          <div className="mt-16 sm:mt-20 lg:mt-24 grid lg:grid-cols-2 gap-12 lg:gap-24">
            <div>
              <p className="text-lg text-charcoal-600 leading-relaxed mb-10">
                Have a question about learning, admissions or arranging a school visit? Send us a message and the
                team can guide you through the next steps.
              </p>
              <div className="space-y-6">
                <ContactDetail
                  label="Location"
                  icon={<MapPin className="h-5 w-5 shrink-0 text-forest-700" aria-hidden="true" />}
                  value={contactDetails.address}
                />
                <ContactDetail
                  label="Telephone"
                  icon={<span className="text-gold-400 shrink-0" aria-hidden="true">☎</span>}
                  value={contactDetails.telephone}
                />
                <ContactDetail
                  label="Email"
                  icon={<span className="text-gold-400 shrink-0" aria-hidden="true">✉</span>}
                  value={
                    <a href={`mailto:${contactDetails.email}`} className="no-underline hover:text-forest-700">
                      {contactDetails.email}
                    </a>
                  }
                />
                <ContactDetail
                  label="Office hours"
                  icon={<span className="text-forest-700 shrink-0" aria-hidden="true">⌚</span>}
                  value={contactDetails.officeHours}
                />
              </div>
              <p className="mt-10 text-sm text-charcoal-500">
                Contact details are pending final confirmation from the school.
              </p>
            </div>
            <div className="lg:col-span-1">
              <ContactForm className="max-w-md" />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

function PillarIcon({ name }: { name: string }) {
  const Comp: any = {
    BookOpen,
    Palette,
    Shield,
    Users,
  }[name];
  return <Comp className="h-6 w-6" />;
}

function ContactDetail({
  label,
  icon,
  value,
}: {
  label: string;
  icon: React.ReactNode;
  value: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="shrink-0 mt-0.5">{icon}</div>
      <div>
        <p className="text-sm font-semibold text-charcoal-900">{label}</p>
        <p className="text-sm text-charcoal-600 leading-relaxed">{value}</p>
      </div>
    </div>
  );
}

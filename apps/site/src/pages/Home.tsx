/*
 * Homepage — Gospel Victory Academy
 * Creative concept: "Every Child Has a Story. Every Story Deserves a Future."
 *
 * Photography: school-supplied images from `public/images/` (see
 * `src/config/images.ts`). Captions stay general until the school confirms
 * specific captions and publication consent per photograph.
 * All proposed marketing copy is pending school approval; verified facts only.
 */

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Clock,
  Compass,
  Heart,
  Mail,
  MapPin,
  Palette,
  Phone,
  Shield,
  Sprout,
  Users,
} from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  Head,
  ContactForm,
  Lightbox,
} from '@/components';
import {
  siteInfo,
  contactDetails,
  homeFeatures,
  academicsContent,
  studentLifeContent,
  leadershipContent,
  environmentContent,
  newsContent,
  admissionsCtaContent,
  galleryImages,
  homePathways,
  newsItems,
} from '@/content/site';
import {
  publicImages,
  imageDimensions,
  imageSizes,
  localSrcSet,
} from '@/config/images';
import { clipReveal, prefersReducedMotion } from '@/lib/animation';

gsap.registerPlugin(ScrollTrigger);

/** Student-life photographs featured in the editorial homepage gallery. */
const featuredLifeIndexes = [3, 0, 4, 5, 6, 9];
const featuredLifeImages = featuredLifeIndexes.map((i) => galleryImages[i]);

const introStatements: Array<{ icon: ComponentType<{ className?: string }>; text: string }> = [
  { icon: Heart, text: 'A welcoming community where every learner is known by name.' },
  { icon: Compass, text: 'Character development woven into every subject and interaction.' },
  { icon: Sprout, text: 'Practical, experiential learning connected to real life.' },
];

export function Home() {
  const heroSectionRef = useRef<HTMLElement>(null);
  const heroBgRef = useRef<HTMLImageElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const academicsFrameRef = useRef<HTMLDivElement>(null);
  const founderFrameRef = useRef<HTMLDivElement>(null);
  const admissionsBgRef = useRef<HTMLImageElement>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  /* --- Cinematic hero entrance + gentle parallax (plays on mount) --- */
  useEffect(() => {
    if (!heroBgRef.current || !heroContentRef.current) return;
    if (prefersReducedMotion()) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
      tl.fromTo(
        heroBgRef.current,
        { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.12 },
        { clipPath: 'inset(0% 0% 0% 0%)', scale: 1.03, duration: 1.5 },
      )
        .from(
          heroContentRef.current!.querySelectorAll<HTMLElement>('.hero-line'),
          { opacity: 0, y: 44, duration: 0.9, stagger: 0.14 },
          '-=0.9',
        )
        .from(
          heroContentRef.current!.querySelector<HTMLElement>('.hero-support'),
          { opacity: 0, y: 24, duration: 0.8 },
          '-=0.55',
        )
        .from(
          heroContentRef.current!.querySelectorAll<HTMLElement>('.hero-cta'),
          { opacity: 0, y: 24, duration: 0.7, stagger: 0.12 },
          '-=0.5',
        )
        .from(
          heroContentRef.current!.querySelector<HTMLElement>('.hero-scroll'),
          { opacity: 0, duration: 0.8 },
          '-=0.3',
        );

      /* Slow parallax drift as the hero scrolls away. */
      gsap.to(heroBgRef.current, {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: heroSectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: true,
        },
      });
    }, heroSectionRef);

    return () => ctx.revert();
  }, []);

  /* --- Image clip reveals + admissions parallax --- */
  useEffect(() => {
    if (prefersReducedMotion()) return;
    const cleanups: Array<(() => void) | undefined> = [
      clipReveal(academicsFrameRef.current),
      clipReveal(founderFrameRef.current),
    ];

    if (admissionsBgRef.current) {
      const tween = gsap.fromTo(
        admissionsBgRef.current,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: admissionsBgRef.current.parentElement,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        },
      );
      cleanups.push(() => {
        tween.scrollTrigger?.kill();
        tween.kill();
      });
    }
    return () => cleanups.forEach((fn) => fn?.());
  }, []);

  const heroDims = imageDimensions(publicImages.hero);

  return (
    <>
      <Head
        title="Home"
        description="Gospel Victory Academy — a community-focused CBC school in Mathare, Nairobi. Every child has a story. Every story deserves a future."
        path="/"
        image={publicImages.hero}
      />

      {/* SECTION 03 — Cinematic Hero */}
      <section
        ref={heroSectionRef}
        className="relative overflow-hidden bg-forest-900"
        aria-labelledby="hero-title"
        style={{ minHeight: '88svh' }}
      >
        <div className="absolute inset-0">
          <img
            ref={heroBgRef}
            src={publicImages.hero}
            srcSet={localSrcSet(publicImages.hero)}
            sizes={imageSizes.hero}
            alt="Learners at Gospel Victory Academy in Mathare, Nairobi"
            className="h-full w-full object-cover"
            loading="eager"
            decoding="async"
            width={heroDims?.width}
            height={heroDims?.height}
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-forest-950/90 via-forest-950/45 to-forest-900/30"
            aria-hidden="true"
          />
          <div
            className="absolute inset-0 bg-gradient-to-r from-forest-950/70 via-forest-950/20 to-transparent"
            aria-hidden="true"
          />
        </div>

        <div
          ref={heroContentRef}
          className="container-site relative z-10 flex flex-col justify-end pb-14 pt-28 sm:pb-20 lg:pb-24"
          style={{ minHeight: '88svh' }}
        >
          <div className="max-w-3xl">
            <span className="hero-line section-eyebrow-on-dark">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              Mathare · Nairobi · Kenya
            </span>
            <h1
              id="hero-title"
              className="font-display text-[2.75rem] font-medium leading-[1.04] text-white sm:text-6xl lg:text-7xl"
            >
              <span className="hero-line block">Every Child Has a Story.</span>
              <span className="hero-line block italic text-gold-300">Every Story Deserves a Future.</span>
            </h1>
            <p className="hero-support mt-7 max-w-xl text-lg leading-relaxed text-white/90 sm:text-xl">
              At Gospel Victory Academy, we believe every learner deserves an opportunity to discover their
              potential, develop their abilities and grow towards a brighter future.
            </p>
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center">
              <Link to="/about" className="hero-cta btn-gold group">
                Discover Our School
                <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link to="/admissions" className="hero-cta btn-outline-light group">
                Explore Admissions
                <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="hero-scroll mt-14 flex items-end justify-between gap-6 sm:mt-20">
            <a
              href="#intro"
              className="group inline-flex items-center gap-3 text-sm font-semibold uppercase tracking-[0.2em] text-white/85 transition-colors hover:text-white"
              aria-label="Scroll down to discover the academy"
            >
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/10 transition-colors group-hover:bg-white/20">
                <ArrowDown className="h-5 w-5 animate-bounce" aria-hidden="true" />
              </span>
              Scroll
            </a>
            <p className="hidden text-right text-sm text-white/70 sm:block">
              A community-centred CBC school
              <span className="block font-display italic text-gold-200">in the heart of Mathare</span>
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 04 — School Introduction */}
      <section id="intro" className="section overflow-hidden bg-ivory-100" aria-labelledby="intro-heading">
        <div className="container-site">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-10 xl:gap-16">
            <ScrollReveal variant="left" className="relative lg:col-span-6">
              <div className="photo-offset-frame relative">
                <div className="relative overflow-hidden rounded-3xl shadow-2xl">
                  <img
                    src={publicImages.introduction}
                    srcSet={localSrcSet(publicImages.introduction)}
                    sizes={imageSizes.half}
                    alt="Learners gathered at Gospel Victory Academy"
                    className="aspect-[4/5] w-full object-cover sm:aspect-[5/5]"
                    loading="lazy"
                    decoding="async"
                    width={imageDimensions(publicImages.introduction)?.width}
                    height={imageDimensions(publicImages.introduction)?.height}
                  />
                  <span className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-forest-900/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                    <MapPin className="h-4 w-4 text-gold-300" aria-hidden="true" />
                    Mathare, Nairobi
                  </span>
                </div>
                <figure className="absolute -bottom-10 -right-3 w-44 rotate-2 rounded-2xl border-4 border-white bg-white shadow-xl sm:-right-8 sm:w-56 lg:-right-12">
                  <img
                    src={publicImages.chooseUs}
                    srcSet={localSrcSet(publicImages.chooseUs)}
                    sizes="224px"
                    alt="Learners sharing a moment together at school"
                    className="aspect-[4/3] w-full rounded-xl object-cover"
                    loading="lazy"
                    decoding="async"
                    width={imageDimensions(publicImages.chooseUs)?.width}
                    height={imageDimensions(publicImages.chooseUs)?.height}
                  />
                </figure>
              </div>
            </ScrollReveal>

            <div className="lg:col-span-5 lg:col-start-8">
              <SectionHeading
                id="intro-heading"
                eyebrow="About Gospel Victory Academy"
                title="More Than a School. A Place to Grow."
                description="Learning with Purpose. Growing Together."
                reveal
              />
              <ScrollReveal variant="up" delay={0.1}>
                <p className="text-lg leading-relaxed text-charcoal-600">
                  Founded by {siteInfo.founder}, Gospel Victory Academy is a community-centred school in Mathare,
                  Nairobi. Here, learning is personal: children are known, encouraged and challenged to grow in
                  knowledge, character and confidence — every single day.
                </p>
                <ul className="mt-9 space-y-5">
                  {introStatements.map((s) => (
                    <li key={s.text} className="flex items-start gap-4">
                      <span className="feature-icon-gold shrink-0">
                        <s.icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <p className="pt-2 leading-relaxed text-charcoal-600">{s.text}</p>
                    </li>
                  ))}
                </ul>
                <Link to="/about" className="btn-outline mt-10 inline-flex items-center gap-2">
                  Discover Our Story
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 05 — Why Gospel Victory Academy? */}
      <section className="section bg-white" aria-labelledby="features-heading">
        <div className="container-site">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SectionHeading
                id="features-heading"
                eyebrow="Why Gospel Victory Academy?"
                title="An Education That Goes Beyond the Classroom."
                reveal
                className="mb-0"
              />
            </div>
            <p className="max-w-md text-lg leading-relaxed text-charcoal-600 lg:col-span-4 lg:col-start-9">
              Four strengths guide every lesson, every activity and every interaction at the academy.
            </p>
          </div>

          <div className="mt-14 grid gap-10 sm:mt-16 lg:grid-cols-12 lg:gap-12">
            <ScrollReveal variant="left" className="lg:col-span-5">
              <figure className="group relative h-full min-h-72 overflow-hidden rounded-3xl shadow-xl">
                <img
                  src={publicImages.students}
                  srcSet={localSrcSet(publicImages.students)}
                  sizes={imageSizes.half}
                  alt="Learners together at Gospel Victory Academy"
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/85 to-transparent p-6 pt-16 text-white">
                  <span className="font-display text-xl italic">Rooted in Mathare,</span>
                  <span className="block text-sm text-white/80">serving our community with purpose.</span>
                </figcaption>
              </figure>
            </ScrollReveal>

            <ScrollReveal
              variant="up"
              stagger={0.12}
              className="grid sm:grid-cols-2 lg:col-span-7"
            >
              {homeFeatures.map((f, i) => (
                <article
                  key={f.title}
                  className={`feature-row group p-6 sm:p-8 ${i % 2 === 0 ? 'sm:border-r' : ''} ${
                    i < 2 ? 'border-b' : ''
                  } border-charcoal-100`}
                >
                  <div className="flex items-start justify-between">
                    <span className="feature-icon transition-colors duration-300 group-hover:bg-gold-500 group-hover:text-charcoal-900">
                      <PillarIcon name={f.icon} />
                    </span>
                    <span className="font-display text-4xl font-semibold leading-none text-gold-500/70" aria-hidden="true">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="mt-6 font-display text-xl font-semibold leading-snug text-forest-800">{f.title}</h3>
                  <p className="mt-3 leading-relaxed text-charcoal-600">{f.description}</p>
                </article>
              ))}
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* SECTION 06 — Academics */}
      <section className="section relative overflow-hidden bg-forest-900" aria-labelledby="academics-heading">
        <span
          className="pointer-events-none absolute -top-6 right-0 select-none font-display text-[16rem] font-semibold leading-none text-white/[0.04]"
          aria-hidden="true"
        >
          Learn
        </span>
        <div className="container-site relative">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-5">
              <ScrollReveal variant="up">
                <span className="section-eyebrow-on-dark">{academicsContent.eyebrow}</span>
                <h2 id="academics-heading" className="font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
                  {academicsContent.title}
                </h2>
                <p className="mt-5 text-lg leading-relaxed text-gold-100">{academicsContent.description}</p>
              </ScrollReveal>
              <ScrollReveal variant="up" stagger={0.12} className="mt-10">
                {homePathways.map((p) => (
                  <div key={p.number} className="flex items-start gap-5 border-t border-white/15 py-5 first:border-t-0 first:pt-0">
                    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold-400/70 font-display text-xl font-semibold text-gold-300">
                      {p.number}
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-semibold text-white">{p.title}</h3>
                      <p className="mt-1 leading-relaxed text-white/75">{p.description}</p>
                    </div>
                  </div>
                ))}
              </ScrollReveal>
              <ScrollReveal variant="up" delay={0.15}>
                <Link to={academicsContent.button.href} className="btn-gold mt-9 inline-flex items-center gap-2">
                  {academicsContent.button.label}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </ScrollReveal>
            </div>

            <ScrollReveal variant="right" className="relative lg:col-span-7">
              <div ref={academicsFrameRef} className="relative overflow-hidden rounded-3xl shadow-2xl">
                <img
                  src={publicImages.classroom}
                  srcSet={localSrcSet(publicImages.classroom)}
                  sizes="(max-width: 1023px) 100vw, 58vw"
                  alt="Learning in progress at Gospel Victory Academy"
                  className="aspect-[4/3] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                  width={imageDimensions(publicImages.classroom)?.width}
                  height={imageDimensions(publicImages.classroom)?.height}
                />
              </div>
              <figure className="absolute -bottom-10 -left-3 hidden w-56 -rotate-2 rounded-2xl border-4 border-white shadow-xl sm:block lg:-left-10">
                <img
                  src={publicImages.environmentAlt}
                  srcSet={localSrcSet(publicImages.environmentAlt)}
                  sizes="224px"
                  alt="A classroom learning space at Gospel Victory Academy"
                  className="aspect-[4/3] w-full rounded-xl object-cover"
                  loading="lazy"
                  decoding="async"
                  width={imageDimensions(publicImages.environmentAlt)?.width}
                  height={imageDimensions(publicImages.environmentAlt)?.height}
                />
              </figure>
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* SECTION 07 — Student Life */}
      <section className="section bg-ivory-100" aria-labelledby="life-heading">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionHeading
              id="life-heading"
              eyebrow={studentLifeContent.eyebrow}
              title={studentLifeContent.title}
              description={studentLifeContent.description}
              reveal
              className="mb-0 max-w-2xl"
            />
            <Link to={studentLifeContent.button.href} className="btn-outline inline-flex items-center gap-2">
              {studentLifeContent.button.label}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <ScrollReveal variant="up" className="mt-14 sm:mt-16">
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-12">
              <LifePhoto
                image={featuredLifeImages[0]}
                className="col-span-2 lg:col-span-7 lg:row-span-2"
                aspectClass="aspect-[4/3] lg:h-full lg:min-h-[34rem]"
                index={0}
                onOpen={setLightboxIndex}
              />
              <LifePhoto
                image={featuredLifeImages[1]}
                className="lg:col-span-5"
                aspectClass="aspect-[16/10] lg:h-[262px]"
                index={1}
                onOpen={setLightboxIndex}
              />
              <LifePhoto
                image={featuredLifeImages[2]}
                className="lg:col-span-5"
                aspectClass="aspect-[16/10] lg:h-[262px]"
                index={2}
                onOpen={setLightboxIndex}
              />
              <LifePhoto
                image={featuredLifeImages[3]}
                className="lg:col-span-4"
                aspectClass="aspect-[4/3]"
                index={3}
                onOpen={setLightboxIndex}
              />
              <LifePhoto
                image={featuredLifeImages[4]}
                className="lg:col-span-4"
                aspectClass="aspect-[4/3]"
                index={4}
                onOpen={setLightboxIndex}
              />
              <LifePhoto
                image={featuredLifeImages[5]}
                className="col-span-2 lg:col-span-4"
                aspectClass="aspect-[16/10] lg:aspect-[4/3]"
                index={5}
                onOpen={setLightboxIndex}
              />
            </div>
          </ScrollReveal>
        </div>

        {lightboxIndex !== null && (
          <Lightbox
            isOpen
            onClose={() => setLightboxIndex(null)}
            images={featuredLifeImages}
            initialIndex={lightboxIndex}
          />
        )}
      </section>

      {/* SECTION 08 — Leadership and School Vision */}
      <section className="section overflow-hidden bg-white" aria-labelledby="leadership-heading">
        <div className="container-site">
          <div className="grid items-center gap-14 lg:grid-cols-12 lg:gap-12">
            <ScrollReveal variant="left" className="relative lg:col-span-5">
              <div className="photo-offset-frame-gold relative">
                <div ref={founderFrameRef} className="group relative overflow-hidden rounded-3xl shadow-2xl">
                  <img
                    src={publicImages.leadership}
                    srcSet={localSrcSet(publicImages.leadership)}
                    sizes={imageSizes.half}
                    alt="School leadership at Gospel Victory Academy"
                    className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105 lg:aspect-[5/4]"
                    loading="lazy"
                    decoding="async"
                    width={imageDimensions(publicImages.leadership)?.width}
                    height={imageDimensions(publicImages.leadership)?.height}
                  />
                </div>
                <div className="absolute -bottom-8 left-5 rounded-2xl border border-charcoal-100 bg-white px-6 py-5 shadow-xl sm:left-8">
                  <span className="mb-2 block h-1 w-10 rounded-full bg-gold-500" aria-hidden="true" />
                  <p className="font-display text-xl font-semibold text-charcoal-900">{leadershipContent.founder}</p>
                  <p className="text-sm font-semibold uppercase tracking-[0.14em] text-gold-700">
                    {leadershipContent.founderRole}
                  </p>
                </div>
              </div>
            </ScrollReveal>

            <div className="pt-10 lg:col-span-6 lg:col-start-7 lg:pt-0">
              <SectionHeading
                eyebrow={leadershipContent.eyebrow}
                title={leadershipContent.title}
                description={leadershipContent.description}
                reveal
              />
              <ScrollReveal variant="up" delay={0.1}>
                <p className="text-lg leading-relaxed text-charcoal-600">
                  Gospel Victory Academy was founded to make quality, character-centred learning accessible to
                  families in Mathare. That founding purpose continues to shape a welcoming community where every
                  learner can grow — in knowledge, in confidence and in who they are becoming.
                </p>
                <Link to={leadershipContent.button.href} className="btn-primary mt-9 inline-flex items-center gap-2">
                  {leadershipContent.button.label}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 09 — The Learning Environment */}
      <section className="section bg-ivory-100" aria-labelledby="environment-heading">
        <div className="container-site">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <SectionHeading
                id="environment-heading"
                eyebrow={environmentContent.eyebrow}
                title={environmentContent.title}
                reveal
                className="mb-0"
              />
            </div>
            <div className="lg:col-span-4 lg:col-start-9">
              <p className="leading-relaxed text-charcoal-600">{environmentContent.description}</p>
              <Link to={environmentContent.button.href} className="btn-outline mt-6 inline-flex items-center gap-2">
                {environmentContent.button.label}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="mt-14 grid gap-4 sm:mt-16 sm:gap-5 lg:grid-cols-12">
            <ScrollReveal variant="left" className="lg:col-span-7">
              <figure className="group relative overflow-hidden rounded-3xl shadow-xl">
                <img
                  src={publicImages.environment}
                  srcSet={localSrcSet(publicImages.environment)}
                  sizes="(max-width: 1023px) 100vw, 58vw"
                  alt="The school environment at Gospel Victory Academy"
                  className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                  width={imageDimensions(publicImages.environment)?.width}
                  height={imageDimensions(publicImages.environment)?.height}
                />
                <figcaption className="absolute bottom-5 left-5 rounded-full bg-forest-950/75 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                  Our school grounds
                </figcaption>
              </figure>
            </ScrollReveal>
            <div className="grid gap-4 sm:gap-5 lg:col-span-5 lg:h-full lg:grid-rows-2">
              <ScrollReveal variant="right">
                <figure className="group relative h-full min-h-52 overflow-hidden rounded-3xl shadow-lg lg:min-h-0">
                  <img
                    src={publicImages.environmentAlt}
                    srcSet={localSrcSet(publicImages.environmentAlt)}
                    sizes="(max-width: 1023px) 100vw, 42vw"
                    alt="A learning space inside Gospel Victory Academy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                    width={imageDimensions(publicImages.environmentAlt)?.width}
                    height={imageDimensions(publicImages.environmentAlt)?.height}
                  />
                  <figcaption className="absolute bottom-5 left-5 rounded-full bg-forest-950/75 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                    Inside the classroom
                  </figcaption>
                </figure>
              </ScrollReveal>
              <ScrollReveal variant="right" delay={0.12}>
                <figure className="group relative h-full min-h-52 overflow-hidden rounded-3xl shadow-lg lg:min-h-0">
                  <img
                    src={publicImages.library}
                    srcSet={localSrcSet(publicImages.library)}
                    sizes="(max-width: 1023px) 100vw, 42vw"
                    alt="Learners making the most of the school day outdoors"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption className="absolute bottom-5 left-5 rounded-full bg-forest-950/75 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
                    Learning outdoors
                  </figcaption>
                </figure>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 10 — School Stories and Updates */}
      <section className="section bg-white" aria-labelledby="news-heading">
        <div className="container-site">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <ScrollReveal variant="left" className="lg:col-span-6">
              <figure className="group relative overflow-hidden rounded-3xl shadow-xl">
                <img
                  src={publicImages.news}
                  srcSet={localSrcSet(publicImages.news)}
                  sizes="(max-width: 1023px) 100vw, 50vw"
                  alt="The Gospel Victory Academy community gathered together"
                  className="aspect-[4/3] w-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                  decoding="async"
                  width={imageDimensions(publicImages.news)?.width}
                  height={imageDimensions(publicImages.news)?.height}
                />
                <span className="absolute left-5 top-5 rounded-full bg-gold-500 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-charcoal-900">
                  School stories
                </span>
              </figure>
            </ScrollReveal>

            <div className="lg:col-span-6">
              <SectionHeading
                id="news-heading"
                eyebrow={newsContent.eyebrow}
                title={newsContent.title}
                description={newsContent.description}
                reveal
              />
              {newsItems.length > 0 ? (
                <ScrollReveal variant="up" className="space-y-8">
                  {newsItems.slice(0, 3).map((story, i) => (
                    <article
                      key={story.slug}
                      className={i > 0 ? 'border-t border-charcoal-100 pt-8' : ''}
                    >
                      <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-bold uppercase tracking-[0.18em] text-forest-700">
                        {i === 0 ? 'Featured story · ' : ''}
                        {story.category}
                        <span className="font-medium normal-case tracking-normal text-charcoal-500">{story.date}</span>
                      </p>
                      <h3 className="mt-3 font-display text-2xl font-semibold leading-snug text-charcoal-900 sm:text-3xl">
                        {story.title}
                      </h3>
                      <p className="mt-3 leading-relaxed text-charcoal-600">{story.excerpt}</p>
                      <Link to={`/news/${story.slug}`} className="news-card-link mt-4 inline-flex">
                        Read More <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </article>
                  ))}
                </ScrollReveal>
              ) : (
                <ScrollReveal variant="up">
                  <div className="rounded-3xl border border-dashed border-gold-500/60 bg-ivory-100 p-8 sm:p-10">
                    <p className="font-display text-2xl italic leading-snug text-forest-800">
                      Our next chapter of stories is being written.
                    </p>
                    <p className="mt-4 leading-relaxed text-charcoal-600">
                      Academy news, learner projects and community moments will appear here once they are approved
                      by the school. In the meantime, explore student life and see the school day for yourself.
                    </p>
                  </div>
                </ScrollReveal>
              )}
              <ScrollReveal variant="up" delay={0.1}>
                <Link to={newsContent.button.href} className="btn-outline mt-9 inline-flex items-center gap-2">
                  {newsContent.button.label}
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 11 — Admissions Call to Action */}
      <section className="relative overflow-hidden" aria-labelledby="admissions-cta-heading">
        <div className="absolute inset-0">
          <img
            ref={admissionsBgRef}
            src={publicImages.admissionsCta}
            srcSet={localSrcSet(publicImages.admissionsCta)}
            sizes={imageSizes.fullWidth}
            alt=""
            aria-hidden="true"
            className="absolute -top-[10%] left-0 h-[120%] w-full object-cover"
            loading="lazy"
            decoding="async"
            width={imageDimensions(publicImages.admissionsCta)?.width}
            height={imageDimensions(publicImages.admissionsCta)?.height}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950/92 via-forest-900/85 to-forest-900/60" aria-hidden="true" />
        </div>
        <div className="container-site relative py-24 text-center sm:py-32 lg:py-40">
          <ScrollReveal variant="up" className="mx-auto max-w-3xl">
            <span className="section-eyebrow-on-dark">{admissionsCtaContent.eyebrow}</span>
            <h2
              id="admissions-cta-heading"
              className="font-display text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl"
            >
              {admissionsCtaContent.title}
            </h2>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-white/85 sm:text-xl">
              {admissionsCtaContent.description}
            </p>
            <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
              <Link to={admissionsCtaContent.primary.href} className="btn-gold group">
                {admissionsCtaContent.primary.label}
                <ArrowUpRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link to={admissionsCtaContent.secondary.href} className="btn-outline-light">
                {admissionsCtaContent.secondary.label}
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 12 — Contact and Location */}
      <section id="contact" className="section bg-ivory-100" aria-labelledby="contact-heading">
        <div className="container-site">
          <SectionHeading
            id="contact-heading"
            eyebrow="Contact"
            title="We Would Love to Hear From You."
            description="Get in touch with Gospel Victory Academy about learning, admissions or arranging a visit."
            reveal
          />
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
            <ScrollReveal variant="left" className="lg:col-span-5">
              <figure className="relative overflow-hidden rounded-3xl shadow-xl">
                <img
                  src={publicImages.contact}
                  srcSet={localSrcSet(publicImages.contact)}
                  sizes="(max-width: 1023px) 100vw, 42vw"
                  alt="Visiting Gospel Victory Academy in Mathare"
                  className="aspect-[16/10] w-full object-cover"
                  loading="lazy"
                  decoding="async"
                  width={imageDimensions(publicImages.contact)?.width}
                  height={imageDimensions(publicImages.contact)?.height}
                />
              </figure>
              <div className="mt-8 space-y-6">
                <ContactDetail
                  label="Location"
                  icon={<MapPin className="h-5 w-5" aria-hidden="true" />}
                  value={contactDetails.address}
                />
                <ContactDetail
                  label="Telephone"
                  icon={<Phone className="h-5 w-5" aria-hidden="true" />}
                  value={pendingNote(contactDetails.telephone)}
                />
                <ContactDetail
                  label="Email"
                  icon={<Mail className="h-5 w-5" aria-hidden="true" />}
                  value={
                    contactDetails.email.startsWith('[VERIFY]') ? (
                      pendingNote(contactDetails.email)
                    ) : (
                      <a href={`mailto:${contactDetails.email}`} className="no-underline hover:text-forest-700">
                        {contactDetails.email}
                      </a>
                    )
                  }
                />
                <ContactDetail
                  label="Office hours"
                  icon={<Clock className="h-5 w-5" aria-hidden="true" />}
                  value={pendingNote(contactDetails.officeHours)}
                />
              </div>
              <a
                href={contactDetails.mapLink}
                target="_blank"
                rel="noreferrer"
                className="btn-outline mt-9 inline-flex items-center gap-2"
              >
                Find Mathare, Nairobi on Google Maps
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </ScrollReveal>

            <ScrollReveal variant="right" className="lg:col-span-7">
              <p className="mb-8 max-w-xl text-lg leading-relaxed text-charcoal-600">
                Have a question about learning, admissions or arranging a school visit? Send us a message and the
                team can guide you through the next steps.
              </p>
              <ContactForm />
            </ScrollReveal>
          </div>
        </div>
      </section>
    </>
  );
}

function LifePhoto({
  image,
  className,
  aspectClass,
  index,
  onOpen,
}: {
  image: (typeof galleryImages)[number];
  className?: string;
  aspectClass: string;
  index: number;
  onOpen: (index: number) => void;
}) {
  const dims = imageDimensions(image.src);
  return (
    <figure className={className}>
      <button
        type="button"
        onClick={() => onOpen(index)}
        aria-label={`Open photograph: ${image.caption ?? image.alt}`}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-3xl shadow-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-gold-500"
      >
        <img
          src={image.src}
          srcSet={localSrcSet(image.src)}
          sizes="(max-width: 640px) 100vw, (max-width: 1023px) 50vw, 45vw"
          alt={image.alt}
          className={`${aspectClass} w-full object-cover transition-transform duration-700 group-hover:scale-105`}
          loading="lazy"
          decoding="async"
          width={dims?.width}
          height={dims?.height}
        />
        <span
          className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-forest-950/85 via-forest-950/25 to-transparent p-5 pt-14 text-left"
          aria-hidden="true"
        >
          <span className="block font-display text-lg italic text-white">{image.caption}</span>
          <span className="mt-1 block text-xs font-bold uppercase tracking-[0.18em] text-gold-300">
            Student life
          </span>
        </span>
      </button>
    </figure>
  );
}

function PillarIcon({ name }: { name: string }) {
  const icons: Record<string, ComponentType<{ className?: string }>> = {
    BookOpen,
    Palette,
    Shield,
    Users,
  };
  const Comp = icons[name] ?? BookOpen;
  return <Comp className="h-6 w-6" aria-hidden="true" />;
}

/** Present "[VERIFY] …" placeholders honestly, without the internal marker. */
function pendingNote(value: string): ReactNode {
  if (!value.startsWith('[VERIFY]')) return value;
  return (
    <>
      {value.replace('[VERIFY]', '').trim()}
      <span className="block text-sm italic text-charcoal-500">To be confirmed by the school</span>
    </>
  );
}

function ContactDetail({
  label,
  icon,
  value,
}: {
  label: string;
  icon: ReactNode;
  value: ReactNode;
}) {
  return (
    <div className="flex items-start gap-4">
      <span className="feature-icon shrink-0">{icon}</span>
      <div>
        <p className="text-sm font-bold uppercase tracking-[0.14em] text-forest-700">{label}</p>
        <p className="mt-1 leading-relaxed text-charcoal-700">{value}</p>
      </div>
    </div>
  );
}

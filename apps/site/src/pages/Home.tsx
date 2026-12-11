/*
 * Homepage — Gospel Victory Academy
 * Creative concept: "Every Child Has a Story. Every Story Deserves a Future."
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, MapPin, Calendar, GraduationCap, Star, Users, ArrowDown, BookOpen } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  MasonryGallery,
  Head,
} from '@/components';
import {
  siteInfo,
  homePillars,
  homePathways,
  galleryImages,
} from '@/content/site';
import { fadeIn, scrollReveal } from '@/lib/animation';
import { publicImages } from '@/config/images';

export function Home() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Hero entrance animations
    fadeIn(heroRef.current, { duration: 0.9 });
    const titleWrap = heroRef.current?.querySelector('.hero-title-wrap') as HTMLElement | null;
    scrollReveal(titleWrap, { variant: 'up', once: true, delay: 0.2 });
  }, []);

  return (
    <>
      <Head
        title="Home"
        description="Gospel Victory Academy — a community-focused CBC school in Mathare, Nairobi. Every child deserves a chance to shine."
        path="/"
        image={publicImages.hero}
      />
      {/* SECTION 1 — Cinematic Hero */}
      <section ref={heroRef} className="hero relative overflow-hidden" aria-labelledby="hero-title">
        <div className="absolute inset-0 z-0">
          <img
            src={publicImages.hero}
            alt="Illustrative stock photo of learners arriving at school"
            className="h-full w-full object-cover animate-slow-zoom"
            loading="eager"
            decoding="async"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/75 via-forest-800/40 to-transparent" />
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-30" />
        </div>

        <div className="relative z-10 container-site px-4 sm:px-6 lg:px-8">
          <div className="hero-grid lg:grid-cols-2 lg:gap-12 items-center">
            <div className="hero-text max-w-xl animate-fade-in-up" style={{ animationDelay: '100ms' }}>
              <span className="section-eyebrow inline-block mb-3">{siteInfo.tagline}</span>
              <h1 id="hero-title" className="hero-title-wrap text-5xl sm:text-6xl lg:text-7xl font-semibold text-white leading-tight mb-6">
                Every Child Has a Story.<br />
                <span className="text-gold-400 italic">Every Story Deserves a Future.</span>
              </h1>
              <p className="hero-subtitle text-lg sm:text-xl text-gold-100/90 leading-relaxed mb-8 max-w-lg">
                A place where young minds are nurtured, talents are discovered and every learner is encouraged
                to reach their potential.
              </p>
              <div className="hero-actions flex flex-col sm:flex-row gap-4">
                <Link to="/about" className="btn-gold group">
                  Discover Our School
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <Link to="/admissions" className="btn-outline border-white text-white hover:bg-white/10 group">
                  Explore Admissions
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="hero-image mt-10 sm:mt-0 lg:mt-0 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-2xl border border-white/10">
                <img
                  src={publicImages.students}
                  alt="Illustrative stock photo of students learning together"
                  className="h-[500px] sm:h-[600px] w-full object-cover"
                  loading="eager"
                />
                <div className="absolute -bottom-8 -left-8 sm:-bottom-12 sm:-left-12 w-64 sm:w-80 bg-white/95 backdrop-blur-md rounded-2xl p-5 sm:p-7 shadow-xl border border-charcoal-100">
                  <div className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-full bg-gold-100 flex items-center justify-center">
                        <GraduationCap className="h-5 w-5 text-forest-700" aria-hidden="true" />
                      </div>
                      <div>
                        <div className="text-lg font-bold text-charcoal-900">Room to learn. Space to grow.</div>
                        <div className="text-sm text-charcoal-600">A community school in {siteInfo.address}</div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 pt-4 border-t border-charcoal-100">
                      <div>
                        <div className="text-xl font-bold text-forest-700 font-sans">CBC</div>
                        <div className="text-xs text-charcoal-500 font-sans">Learning approach</div>
                      </div>
                      <div>
                        <div className="text-xl font-bold text-forest-700 font-sans">PP1–Grade 9</div>
                        <div className="text-xs text-charcoal-500 font-sans">Learning journey</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-6 flex items-center gap-4 text-sm text-charcoal-500">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-forest-700" aria-hidden="true" />
                  <span>{siteInfo.address}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-forest-700" aria-hidden="true" />
                  <span>CBC learning</span>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-12 sm:mt-16 flex items-center justify-center">
            <a href="#intro" className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-white/10 text-white transition-colors hover:bg-white/20" aria-label="Scroll to discover the academy">
              <ArrowDown className="h-5 w-5 animate-bounce" />
            </a>
          </div>
        </div>
      </section>

      {/* SECTION 2 — School Introduction */}
      <section id="intro" className="section bg-white" aria-labelledby="intro-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="order-2 lg:order-2">
              <SectionHeading
                eyebrow="About Gospel Victory Academy"
                title="More Than a School. A Place to Grow."
                description="A community-focused CBC school where children are known by name, nurtured in character and encouraged to reach their potential."
                reveal
              />
              <p className="text-charcoal-600 leading-relaxed mb-8">
                Founded by {siteInfo.founder}, Gospel Victory Academy began with a simple conviction:
                every child in Mathare deserves quality education. Today the academy serves learners across Early Years, Primary and
                Junior School, following the Competency-Based Curriculum with care, creativity and character at the centre.
              </p>
              <Link to="/about" className="btn-outline inline-flex items-center gap-2">
                Read Our Story
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="order-1 lg:order-1 relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-charcoal-100">
                <img
                  src={publicImages.campus}
                  alt="Illustrative stock photo of a school building"
                  className="h-[500px] w-full object-cover"
                  loading="lazy"
                />
                <div className="absolute bottom-6 left-6 right-6 bg-white/90 backdrop-blur-sm rounded-xl p-5 sm:p-7 shadow-xl border border-charcoal-100">
                  <h3 className="text-lg font-semibold text-charcoal-900">A place to grow</h3>
                  <p className="mt-1 text-sm text-charcoal-600">
                    Rooted in Mathare, serving the community with purpose.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — Educational Strengths */}
      <section className="section bg-ivory-50" aria-labelledby="strengths-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Our Educational Approach"
            title="Learning That Develops the Whole Child."
            description="Four strengths that guide every classroom, every lesson and every interaction."
            reveal
            revealVariant="up"
          />
          <ScrollReveal variant="up" once className="mt-16 sm:mt-20 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {homePillars.map((p) => (
              <article key={p.title} className="feature-card group">
                <div className="feature-icon group-hover:bg-gold-500 group-hover:text-charcoal-900 transition-colors duration-300" aria-hidden="true">
                  <PillarIcon key={p.icon} name={p.icon} />
                </div>
                <h3 className="feature-title">{p.title}</h3>
                <p className="feature-text">{p.description}</p>
              </article>
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* SECTION 4 — Learning Pathways */}
      <section className="section bg-white" aria-labelledby="pathways-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="CBC Learning Journey"
            title="Growing Through Every Stage."
            description="Our programmes support learners from their first steps in education through to Junior School."
            reveal
          />
          <div className="relative mt-16 sm:mt-20">
            <div className="absolute inset-0 h-0.5 bg-charcoal-100" aria-hidden="true" />
            <div className="relative grid gap-8 sm:grid-cols-3 items-start">
              {homePathways.map((p) => (
                <div key={p.number} className="text-center sm:text-left">
                  <div className="inline-flex items-center justify-center h-16 w-16 rounded-full bg-forest-700 text-white text-xl font-bold mx-auto sm:mx-0 mb-4">
                    {p.number}
                  </div>
                  <h3 className="text-lg font-semibold text-charcoal-900">{p.title}</h3>
                  <p className="mt-2 text-charcoal-600 text-sm sm:text-base">{p.description}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="text-center mt-12 sm:mt-16">
            <Link to="/academics" className="btn-outline inline-flex items-center gap-2">
              View Full Curriculum
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 5 — School Life */}
      <section className="section bg-white" aria-labelledby="life-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="School Life"
            title="Every Day Is an Opportunity to Discover."
            description="An illustrative preview of learning and community; academy-approved photography can replace these images."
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

      {/* SECTION 6 — Leadership */}
      <section className="section bg-ivory-50" aria-labelledby="leadership-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="relative">
              <div className="relative rounded-2xl overflow-hidden shadow-xl border border-charcoal-100">
                <img
                  src={publicImages.leadership}
                  alt="Illustrative stock photo of educators working together; not a portrait of the founder"
                  className="h-[500px] w-full object-cover"
                  loading="lazy"
                />
              </div>
            </div>
            <div>
              <SectionHeading
                eyebrow="Leadership"
                title="Led by Vision and Purpose."
                description="Meet the founder who established Gospel Victory Academy to serve the Mathare community."
                reveal
              />
              <div className="mt-6 flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gold-100 flex items-center justify-center">
                  <Star className="h-6 w-6 text-gold-700" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-xl text-charcoal-900">{siteInfo.founder}</p>
                  <p className="text-gold-700 font-medium">Founder & Director</p>
                </div>
              </div>
              <p className="mt-6 text-charcoal-600 leading-relaxed">
                Gospel Victory Academy was founded to make quality learning more accessible to
                families in Mathare. Its founding purpose continues to shape a welcoming community where every learner can grow.
              </p>
              <Link to="/about" className="btn-primary mt-6 inline-flex items-center gap-2">
                Meet Our Leadership
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — Community */}
      <section className="section bg-white" aria-labelledby="community-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Our Community"
            title="Together, We Create Opportunities."
            description="Gospel Victory Academy is a community hub where families, educators and neighbours grow together."
            reveal
          />
          <div className="mt-14 grid gap-4 sm:grid-cols-3 sm:gap-6">
            {[
              ['A place to belong', 'A welcoming community for learners and families.'],
              ['Learning with purpose', 'CBC learning shaped around skills, curiosity and growth.'],
              ['Rooted in Mathare', 'A school grounded in the community it serves.'],
            ].map(([title, description]) => (
              <article key={title} className="border-t border-gold-500 pt-5">
                <h3 className="font-display text-xl text-charcoal-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-charcoal-600">{description}</p>
              </article>
            ))}
          </div>
          <p className="mt-12 text-center text-charcoal-600 leading-relaxed max-w-2xl mx-auto">
            We partner with families across Mathare — through parent meetings, school events and community outreach — so
            every learner is supported at school and at home.
          </p>
        </div>
      </section>

      {/* SECTION 8 — Latest News */}
      <section className="section bg-ivory-50" aria-labelledby="news-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Latest News"
            title="Stories From Our Learning Community."
            description="Selected news articles and school announcements."
            reveal
          />
          <div className="mt-14 sm:mt-20 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div className="border-l-2 border-gold-500 pl-6 sm:pl-10">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest-700">A place for new stories</p>
              <h3 className="mt-4 max-w-2xl font-display text-3xl leading-tight text-charcoal-900 sm:text-4xl">
                The best school stories are still being written.
              </h3>
            </div>
            <div className="lg:justify-self-end">
              <p className="max-w-md text-charcoal-600">
                Check back for academy updates, learner projects and community moments, shared with the school’s approval.
              </p>
              <Link to="/news" className="news-card-link mt-5 inline-flex">
                Visit news & events <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
          <div className="text-center mt-12 sm:mt-16">
            <Link to="/news" className="btn-outline inline-flex items-center gap-2">
              All News & Events
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 9 — Admissions CTA */}
      <CTASection
        eyebrow="Admissions"
        title="A Brighter Future Begins With One Step."
        description="Enquire about admission or arrange a school visit for your child."
        primary={{ label: 'Enquire About Admission', href: '/admissions' }}
        secondary={{ label: 'Arrange a School Visit', href: '/contact' }}
        variant="charcoal"
      />
    </>
  );
}

function PillarIcon({ name }: { name: string }) {
  const Comp: any = {
    BookOpen,
    Palette: PaletteIcon,
    Shield: ShieldIcon,
    Users,
  }[name];
  return <Comp className="h-6 w-6" />;
}

function PaletteIcon() {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12.71c1.5 4.33 5.5 7.31 10.17 7.25a10.2 10.2 0 0 0 4.42-.5c3-1 5.69-3.31 7.69-6.06.34-.46.67-1.07 1-1.69.18-.34.28-.71.28-1.11 0-.55-.15-1.07-.4-1.51.2-.08.42-.12.64-.12a1 1 0 0 0 1-1v-1c0-.26-.1-.52-.29-.71-.43-.43-1.1-.4-1.51-.06-.62.51-1.16 1.19-1.65 1.92-.16.24-.35.44-.56.61-.56.45-1.21.72-1.88.72-.65 0-1.31-.25-1.82-.72-.2-.18-.39-.38-.56-.62-.49-.73-1.03-1.41-1.65-1.92-.41-.34-1.08-.37-1.51.06-.19.19-.29.45-.29.71v1c0 .26.1.52.29.71 0 0 .44.03.64.12-.25.44-.4.96-.4 1.51 0 .4.1.77.28 1.11.33.62.66 1.23 1 1.69 2 2.75 4.69 5.06 7.69 6.06a10.2 10.2 0 0 0 4.42.5c4.67.06 8.67-2.92 10.17-7.25a17.4 17.4 0 0 0 1.1-4.96c0-4.39-1.7-8.3-4.6-10.96a17.8 17.8 0 0 0-2.16-1.34C18.89 3.26 17.02 2 15 2c-.48 0-.94.02-1.4.06C10.6 1.36 6.54 2.27 3.23 6.11c-1.15 1.32-1.86 2.94-1.86 4.69 0 1.27.32 2.47.88 3.5z" />
      <circle cx="12" cy="8" r="4" />
    </svg>
  );
}
function ShieldIcon() {
  return (
    <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}


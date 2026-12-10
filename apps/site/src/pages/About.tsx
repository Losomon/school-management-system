import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ChevronRight,
  GraduationCap,
  Heart,
  Shield,
  Star,
  Users,
  Lightbulb,
  BookOpen,
  Handshake,
  Building2,
  Target,
  ChevronDown,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';

const values = [
  {
    icon: Heart,
    title: 'Compassion',
    description: 'Treating others with kindness and understanding.',
  },
  {
    icon: Shield,
    title: 'Integrity',
    description: 'Doing what is right and being accountable.',
  },
  {
    icon: Star,
    title: 'Excellence',
    description: 'Striving for continuous improvement.',
  },
  {
    icon: Users,
    title: 'Unity',
    description: 'Building a supportive learning community.',
  },
  {
    icon: Lightbulb,
    title: 'Curiosity',
    description: 'Encouraging exploration and discovery.',
  },
  {
    icon: Target,
    title: 'Responsibility',
    description: 'Developing accountable and thoughtful learners.',
  },
];

const philosophyItems = [
  'Competency-Based Curriculum (CBC) fully implemented across all grades.',
  'Learner-centred education that respects individual pace and style.',
  'Practical and experiential learning through projects and real-world connections.',
  'Creativity and critical thinking integrated into daily lessons.',
  'Character development woven into every subject and interaction.',
  'Individual learner support through small class sizes and dedicated teachers.',
];

const communityImages = [
  { src: '/images/community/parents-meeting.jpg', alt: 'Parents and teachers meeting at Gospel Victory Academy' },
  { src: '/images/community/classroom-interaction.jpg', alt: 'Teacher working closely with learners' },
  { src: '/images/community/school-event.jpg', alt: 'Community event at the academy' },
  { src: '/images/community/playground.jpg', alt: 'Learners playing together during break' },
  { src: '/images/community/assembly.jpg', alt: 'School assembly with learners and staff' },
  { src: '/images/community/library-session.jpg', alt: 'Reading session in the school library' },
];

const galleryImages = [
  { src: '/images/gallery/classroom-1.jpg', alt: 'Learners engaged in a classroom activity' },
  { src: '/images/gallery/sports-1.jpg', alt: 'Children playing sports on the school field' },
  { src: '/images/gallery/arts-1.jpg', alt: 'Creative arts session with learners' },
  { src: '/images/gallery/classroom-2.jpg', alt: 'Teacher working with a small group of learners' },
  { src: '/images/gallery/events-1.jpg', alt: 'School community event with parents and learners' },
  { src: '/images/gallery/library-1.jpg', alt: 'Learners reading in the school library' },
  { src: '/images/gallery/music-1.jpg', alt: 'Music class with learners' },
  { src: '/images/gallery/science-1.jpg', alt: 'Science experiment in the lab' },
];

function ScrollAnimation({ children, className = '', delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setIsVisible(true), delay);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [delay]);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
      } ${className}`}
    >
      {children}
    </div>
  );
}

function StaggeredItem({ children, index, className = '' }: { children: React.ReactNode; index: number; className?: string }) {
  return (
    <ScrollAnimation delay={index * 100} className={className}>
      {children}
    </ScrollAnimation>
  );
}

export function About() {
  return (
    <>
      {/* SECTION 1 — ABOUT HERO */}
      <section className="relative min-h-[70vh] sm:min-h-[80vh] lg:min-h-[90vh] flex items-center overflow-hidden" aria-labelledby="about-hero-title">
        <div className="absolute inset-0 z-0">
          <img
            src="/images/about-hero.jpg"
            alt="Gospel Victory Academy campus and learners"
            className="h-full w-full object-cover animate-slow-zoom"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-800/60 to-transparent" />
        </div>

        <div className="relative z-10 container-site py-20">
          <nav className="flex items-center gap-2 text-sm text-gold-200 mb-8" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
            <span className="text-white font-medium">About Us</span>
          </nav>

          <div className="max-w-3xl">
            <h1 id="about-hero-title" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight animate-fade-in-up">
              Rooted in Purpose.<br />Growing Through Education.
            </h1>
            <p className="mt-6 text-lg sm:text-xl text-gold-100 max-w-2xl animate-fade-in-up" style={{ animationDelay: '200ms' }}>
              Discover the story, vision and people behind Gospel Victory Academy — a learning community committed to nurturing young minds and creating opportunities for children.
            </p>
            <div className="mt-10 animate-fade-in-up" style={{ animationDelay: '400ms' }}>
              <Link to="/admissions" className="btn-site-gold inline-flex items-center gap-2">
                Explore Admissions
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce-gentle" aria-hidden="true">
            <ChevronDown className="h-8 w-8 text-gold-300" />
          </div>
        </div>
      </section>

      {/* SECTION 2 — OUR STORY */}
      <section className="section bg-white" aria-labelledby="story-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="relative aspect-[4/5] lg:aspect-[3/4] rounded-2xl overflow-hidden sticky top-24">
              <img
                src="/images/story-founding.jpg"
                alt="Gospel Victory Academy early days - learners and teachers together"
                className="h-full w-full object-cover animate-slow-zoom"
              />
              <div className="absolute bottom-6 left-6 right-6 bg-white/95 backdrop-blur-sm rounded-xl p-5 shadow-xl border border-charcoal-100">
                <p className="text-sm text-charcoal-500 font-medium">Est. 2015 · Mathare, Nairobi</p>
                <p className="mt-1 text-lg font-semibold text-charcoal-900">A Vision Became a Place of Learning</p>
              </div>
            </div>

            <div className="pt-8 lg:pt-0">
              <span className="section-eyebrow">Our Story</span>
              <h2 id="story-heading" className="section-title mt-2 text-left max-w-xl">
                A Vision That Became a Place of Learning.
              </h2>

              <div className="mt-8 space-y-6 text-charcoal-600">
                <ScrollAnimation>
                  <p>
                    Gospel Victory Academy was founded in 2015 by Pastor Jennifer Jomo with a clear and unwavering vision:
                    to provide quality, accessible education to children in Mathare — one of Nairobi's most vibrant yet underserved communities.
                  </p>
                </ScrollAnimation>

                <ScrollAnimation delay={100}>
                  <p>
                    The academy began as a modest faith-based initiative, responding to a pressing need: families in Mathare
                    who wanted more for their children but had limited options. What started with a handful of learners in
                    borrowed spaces has grown into a thriving CBC school serving over 200 students across Early Years, Primary
                    and Junior School levels.
                  </p>
                </ScrollAnimation>

                <ScrollAnimation delay={200}>
                  <blockquote className="border-l-4 border-gold-400 pl-6 italic text-charcoal-700 relative">
                    <span className="absolute -left-3 top-0 text-5xl text-gold-300 font-serif leading-none">"</span>
                    Every child in Mathare deserves the same quality of education as any child anywhere else.
                    That belief started this school and it still guides every decision we make today.
                    <span className="absolute right-0 bottom-0 text-5xl text-gold-300 font-serif leading-none">"</span>
                  </blockquote>
                </ScrollAnimation>

                <ScrollAnimation delay={300}>
                  <p>
                    Today, Gospel Victory Academy stands as a pillar in the community — a place where children are known
                    by name, where teachers go beyond the curriculum to nurture character, and where families find a
                    supportive partner in their children's education. The academy's journey reflects the resilience and
                    hope of the community it serves.
                  </p>
                </ScrollAnimation>
              </div>

              <div className="mt-10 pt-8 border-t border-charcoal-100">
                <Link to="/admissions" className="btn-site-outline inline-flex items-center gap-2">
                  Join Our Story
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3 — OUR FOUNDER */}
      <section className="section bg-ivory-100" aria-labelledby="founder-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div className="relative aspect-[3/4] rounded-2xl overflow-hidden">
              <img
                src="/images/leadership-pastor-jennifer.jpg"
                alt="Pastor Jennifer Jomo, Founder and Director of Gospel Victory Academy"
                className="h-full w-full object-cover"
              />
            </div>

            <div>
              <span className="section-eyebrow">Leadership</span>
              <h2 id="founder-heading" className="section-title mt-2 text-left">
                A Vision Led by Purpose.
              </h2>

              <div className="mt-6 flex items-center gap-3">
                <div className="h-12 w-12 rounded-full bg-gold-100 flex items-center justify-center">
                  <GraduationCap className="h-6 w-6 text-gold-700" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-xl text-charcoal-900">Pastor Jennifer Jomo</p>
                  <p className="text-gold-700 font-medium">Founder & Director</p>
                </div>
              </div>

              <div className="mt-8 space-y-5 text-charcoal-600">
                <ScrollAnimation>
                  <p>
                    Pastor Jennifer Jomo founded Gospel Victory Academy in 2015 after years of community ministry work
                    in Mathare. Through her work with families, she witnessed firsthand the barriers that prevented
                    children from accessing quality education — financial constraints, overcrowded classrooms, and a
                    lack of schools that truly saw each child as an individual.
                  </p>
                </ScrollAnimation>

                <ScrollAnimation delay={100}>
                  <p>
                    Her response was to create a school rooted in faith, excellence and community service. Under her
                    leadership, the academy has grown from its humble beginnings to become a trusted institution for
                    families across Mathare, implementing the Competency-Based Curriculum and maintaining a steadfast
                    commitment to accessible education.
                  </p>
                </ScrollAnimation>

                <ScrollAnimation delay={200}>
                  <blockquote className="bg-white rounded-xl p-6 border border-charcoal-100 relative">
                    <span className="absolute -top-3 left-6 text-6xl text-gold-200 font-serif leading-none">"</span>
                    <p className="relative z-10 italic text-charcoal-700">
                      "Education is not just about academics — it's about helping a child discover who they are
                      and what they can become. That's the heart of what we do at Gospel Victory Academy."
                    </p>
                    <span className="absolute -bottom-3 right-6 text-6xl text-gold-200 font-serif leading-none">"</span>
                  </blockquote>
                </ScrollAnimation>

                <ScrollAnimation delay={300}>
                  <p>
                    Pastor Jennifer remains actively involved in the daily life of the academy — visiting classrooms,
                    meeting with parents, and ensuring that the school's founding vision continues to guide every
                    decision. Her leadership exemplifies the values the academy instills in its learners: compassion,
                    integrity, and a deep belief in every child's potential.
                  </p>
                </ScrollAnimation>
              </div>

              <div className="mt-10">
                <Link to="/about" className="btn-site-primary inline-flex items-center gap-2">
                  Meet Our Full Team
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 4 — VISION AND MISSION */}
      <section className="section bg-white" aria-labelledby="vision-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Our Direction</span>
            <h2 id="vision-heading" className="section-title">Vision & Mission</h2>
            <p className="section-description">The guiding stars that shape every decision at Gospel Victory Academy.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-8 mt-16">
            <article className="relative rounded-3xl p-8 sm:p-12 bg-forest-700 text-white overflow-hidden">
              <div className="absolute top-6 right-6 opacity-10">
                <Star className="h-24 w-24" aria-hidden="true" />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-12 rounded-xl bg-gold-400/20 flex items-center justify-center">
                    <Star className="h-6 w-6 text-gold-300" aria-hidden="true" />
                  </div>
                  <h3 className="text-2xl font-semibold">Our Vision</h3>
                </div>
                <p className="text-gold-100 text-lg leading-relaxed">
                  To nurture confident, capable and responsible learners prepared to contribute positively to society —
                  equipped with knowledge, character and the belief that they can shape their own future.
                </p>
              </div>
            </article>

            <article className="relative rounded-3xl p-8 sm:p-12 bg-gold-50 text-charcoal-900 overflow-hidden border border-gold-100">
              <div className="absolute top-6 right-6 opacity-10">
                <Target className="h-24 w-24" aria-hidden="true" />
              </div>
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-6">
                  <div className="h-12 w-12 rounded-xl bg-forest-100 flex items-center justify-center">
                    <Target className="h-6 w-6 text-forest-700" aria-hidden="true" />
                  </div>
                  <h3 className="text-2xl font-semibold">Our Mission</h3>
                </div>
                <p className="text-charcoal-600 text-lg leading-relaxed">
                  To provide meaningful, inclusive and quality education that develops knowledge, character and individual
                  potential — through the Competency-Based Curriculum, dedicated teachers, and a learning environment
                  where every child is seen, valued and supported.
                </p>
              </div>
            </article>
          </div>

          <p className="mt-8 text-center text-sm text-charcoal-500">
            * These statements are draft wording for school approval. Official vision and mission statements will be confirmed by the academy.
          </p>
        </div>
      </section>

      {/* SECTION 5 — CORE VALUES */}
      <section className="section bg-ivory-100" aria-labelledby="values-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Core Values</span>
            <h2 id="values-heading" className="section-title">The Values Behind Every Learning Experience</h2>
            <p className="section-description">Six principles that guide our community — learners, teachers, families and leadership.</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mt-12">
            {values.map((value, index) => (
              <StaggeredItem key={value.title} index={index} className="group">
                <article className="relative rounded-2xl bg-white p-6 sm:p-8 border border-charcoal-100 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 group">
                  <div className="feature-icon-gold group-hover:scale-110 transition-transform duration-300" aria-hidden="true">
                    <value.icon className="h-6 w-6" />
                  </div>
                  <h3 className="feature-title">{value.title}</h3>
                  <p className="feature-text">{value.description}</p>
                  <div className="absolute inset-0 bg-gold-400/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-2xl" aria-hidden="true" />
                </article>
              </StaggeredItem>
            ))}
          </div>

          <p className="mt-8 text-center text-sm text-charcoal-500">
            * Core values to be confirmed by the academy leadership before publication.
          </p>
        </div>
      </section>

      {/* SECTION 6 — EDUCATIONAL PHILOSOPHY */}
      <section className="section bg-white" aria-labelledby="philosophy-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden sticky top-24">
              <img
                src="/images/philosophy-classroom.jpg"
                alt="Learners engaged in collaborative learning at Gospel Victory Academy"
                className="h-full w-full object-cover"
              />
            </div>

            <div className="pt-4 lg:pt-0">
              <span className="section-eyebrow">Educational Philosophy</span>
              <h2 id="philosophy-heading" className="section-title mt-2 text-left">
                Every Learner Has the Potential to Grow.
              </h2>

              <p className="mt-6 text-charcoal-600 text-lg leading-relaxed">
                At Gospel Victory Academy, we believe that education is not a one-size-fits-all journey. Our approach
                is built on the conviction that every child arrives with unique gifts, interests and ways of learning.
                Our role is to create the conditions where those gifts can flourish.
              </p>

              <div className="mt-8 space-y-4">
                {philosophyItems.map((item, index) => (
                  <StaggeredItem key={item} index={index}>
                    <div className="flex gap-4 p-4 rounded-xl bg-ivory-50 border border-charcoal-100 hover:border-gold-200 transition-colors">
                      <div className="h-10 w-10 rounded-lg bg-forest-100 flex items-center justify-center flex-shrink-0">
                        <BookOpen className="h-5 w-5 text-forest-700" aria-hidden="true" />
                      </div>
                      <p className="text-charcoal-700 pt-1">{item}</p>
                    </div>
                  </StaggeredItem>
                ))}
              </div>

              <div className="mt-10">
                <Link to="/academics" className="btn-site-primary inline-flex items-center gap-2">
                  Explore Our Academics
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 7 — OUR COMMUNITY */}
      <section className="section bg-ivory-100" aria-labelledby="community-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Our Community</span>
            <h2 id="community-heading" className="section-title">A School Connected to Its Community</h2>
            <p className="section-description">Gospel Victory Academy is more than a place of learning — it's a community where families, educators and neighbours grow together.</p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 mt-12">
            <div className="space-y-6">
              <ScrollAnimation>
                <p className="text-charcoal-600 text-lg leading-relaxed">
                  The academy's strength lies in its relationships. From the daily greeting at the gate to the parent-teacher
                  conferences that feel like conversations between partners, community is woven into every aspect of school life.
                </p>
              </ScrollAnimation>

              <ScrollAnimation delay={100}>
                <p className="text-charcoal-600 leading-relaxed">
                  Parents and guardians are active participants — volunteering at events, supporting homework routines,
                  attending workshops on child development, and serving on school committees. Teachers know each learner's
                  family context and work collaboratively with parents to support every child's growth.
                </p>
              </ScrollAnimation>

              <ScrollAnimation delay={200}>
                <p className="text-charcoal-600 leading-relaxed">
                  Beyond the school gates, Gospel Victory Academy is part of the fabric of Mathare — participating in
                  community clean-ups, supporting local initiatives, and providing a safe, positive space for children
                  in a neighbourhood where such spaces are precious. The academy also welcomes educational supporters
                  and partners who share its commitment to accessible, quality education.
                </p>
              </ScrollAnimation>

              <div className="grid gap-4 sm:grid-cols-2 mt-8">
                {[
                  { icon: Users, title: 'Learners', desc: '200+ children learning together' },
                  { icon: Handshake, title: 'Families', desc: 'Active parent partnership' },
                  { icon: GraduationCap, title: 'Teachers', desc: '15+ dedicated educators' },
                  { icon: Building2, title: 'Neighbourhood', desc: 'Rooted in Mathare community' },
                ].map((item, index) => (
                  <StaggeredItem key={item.title} index={index} className="group">
                    <div className="p-5 rounded-xl bg-white border border-charcoal-100 hover:border-gold-200 transition-colors">
                      <div className="feature-icon-gold group-hover:scale-110 transition-transform duration-300" aria-hidden="true">
                        <item.icon className="h-5 w-5" />
                      </div>
                      <h4 className="mt-3 font-semibold text-charcoal-900">{item.title}</h4>
                      <p className="mt-1 text-sm text-charcoal-500">{item.desc}</p>
                    </div>
                  </StaggeredItem>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="grid gap-4 grid-cols-2 lg:grid-cols-3">
                {communityImages.map((image, index) => (
                  <StaggeredItem key={index} index={index}>
                    <div className={`aspect-square overflow-hidden rounded-xl ${index === 0 ? 'lg:col-span-2 lg:row-span-2' : ''}`}>
                      <img
                        src={image.src}
                        alt={image.alt}
                        className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                        loading={index < 3 ? 'eager' : 'lazy'}
                      />
                    </div>
                  </StaggeredItem>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 8 — OUR IMPACT */}
      <section className="section bg-white" aria-labelledby="impact-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Our Impact</span>
            <h2 id="impact-heading" className="section-title">Small Steps. Meaningful Progress.</h2>
            <p className="section-description">The difference education makes — measured in lives touched and futures shaped.</p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 mt-12">
            {[
              { value: '200+', label: 'Learners Enrolled', icon: GraduationCap },
              { value: '10+', label: 'Years Serving Mathare', icon: Building2 },
              { value: '15+', label: 'Dedicated Teachers', icon: Users },
              { value: '3', label: 'Learning Stages', icon: BookOpen },
            ].map((stat, index) => (
              <StaggeredItem key={stat.label} index={index}>
                <div className="text-center p-6 rounded-2xl bg-ivory-50 border border-charcoal-100">
                  <div className="feature-icon mx-auto" aria-hidden="true">
                    <stat.icon className="h-6 w-6" />
                  </div>
                  <div className="mt-4 text-4xl sm:text-5xl font-bold text-forest-700 font-sans">{stat.value}</div>
                  <div className="mt-1 text-charcoal-600">{stat.label}</div>
                </div>
              </StaggeredItem>
            ))}
          </div>

          <div className="mt-16 p-8 sm:p-12 rounded-3xl bg-forest-700 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 h-full w-1/2 opacity-5" aria-hidden="true">
              <img src="/images/impact-pattern.jpg" alt="" className="h-full w-full object-cover" />
            </div>
            <div className="relative z-10 max-w-2xl">
              <h3 className="text-2xl sm:text-3xl font-semibold mb-4">Every Number Represents a Story</h3>
              <p className="text-gold-100 text-lg leading-relaxed mb-6">
                Behind each statistic is a child who learned to read, a parent who found hope, a teacher who made a difference,
                and a community that grew stronger. We measure our impact not just in numbers, but in the transformed lives
                of the families we serve.
              </p>
              <Link to="/admissions" className="btn-site-gold inline-flex items-center gap-2">
                Be Part of the Impact
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <p className="mt-6 text-center text-sm text-charcoal-500">
            * Statistics based on current academy data. Detailed impact reports available upon request.
          </p>
        </div>
      </section>

      {/* SECTION 9 — LIFE AT THE ACADEMY */}
      <section className="section bg-ivory-100" aria-labelledby="gallery-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Academy Life</span>
            <h2 id="gallery-heading" className="section-title">Moments That Make Our Community Special</h2>
            <p className="section-description">A glimpse into the daily experiences that shape our learners' journeys.</p>
          </div>

          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 mt-12" role="list">
            {galleryImages.map((image, index) => (
              <StaggeredItem key={index} index={index} className="group">
                <article className={`relative aspect-square overflow-hidden rounded-xl ${index === 0 ? 'lg:col-span-3 lg:row-span-2 aspect-[4/3]' : index < 3 ? 'lg:col-span-3' : 'lg:col-span-2'}`} role="listitem">
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="gallery-item-image"
                    loading={index < 3 ? 'eager' : 'lazy'}
                  />
                  <div className="gallery-item-overlay">
                    <span className="text-white text-lg font-medium px-4 py-2 bg-black/50 rounded-lg">
                      {image.alt}
                    </span>
                  </div>
                </article>
              </StaggeredItem>
            ))}
          </div>

          <div className="text-center mt-10">
            <Link to="/gallery" className="btn-site-outline inline-flex items-center gap-2">
              View Full Gallery
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION 10 — FINAL CTA */}
      <section className="section bg-charcoal-900" aria-labelledby="cta-heading">
        <div className="container-site">
          <div className="admissions-cta max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 mb-6 text-gold-300 text-sm font-medium">
              <GraduationCap className="h-4 w-4" aria-hidden="true" />
              GOSPEL VICTORY ACADEMY
            </div>
            <h2 id="cta-heading" className="admissions-cta-title">Be Part of a Story That Is Still Growing.</h2>
            <p className="admissions-cta-text">
              Discover our learning community and explore the opportunities available for your child.
              Every new enrolment writes another chapter in our shared story.
            </p>
            <div className="cta-actions">
              <Link to="/admissions" className="btn-site-gold group">
                Explore Admissions
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn-site-secondary border-white text-white hover:bg-white/10">
                Contact Our School
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
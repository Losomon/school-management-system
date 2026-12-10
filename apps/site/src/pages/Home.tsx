import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  Heart,
  Star,
  ArrowRight,
  ChevronRight,
  GraduationCap,
  Palette,
  Shield,
  Handshake,
  Building2,
  Music,
  Zap,
  Calendar,
  MapPin,
  Phone,
  Mail,
  Facebook,
  Instagram,
  Twitter,
  Linkedin,
} from 'lucide-react';

const pillars = [
  {
    icon: BookOpen,
    title: 'Academic Development',
    description: 'Building strong foundations in literacy, numeracy and all CBC learning areas through engaging, age-appropriate instruction.',
  },
  {
    icon: Palette,
    title: 'Creativity & Innovation',
    description: 'Encouraging curiosity, exploration and problem-solving through arts, music, drama and project-based learning.',
  },
  {
    icon: Heart,
    title: 'Character Development',
    description: 'Promoting responsibility, respect, integrity and compassion — values that guide learners throughout life.',
  },
  {
    icon: Users,
    title: 'Community & Collaboration',
    description: 'Developing teamwork, communication skills and positive relationships with peers, teachers and families.',
  },
];

const pathways = [
  {
    number: '1',
    title: 'Early Years Education',
    description: 'Foundational learning through play, discovery and development. Ages 3–5 (PP1–PP2).',
  },
  {
    number: '2',
    title: 'Primary Education',
    description: 'Building academic foundations, essential competencies and life skills. Grades 1–6.',
  },
  {
    number: '3',
    title: 'Junior School',
    description: 'Developing independence, practical knowledge and future pathways. Grades 7–9.',
  },
];

const galleryImages = [
  { src: '/images/gallery/classroom-1.jpg', alt: 'Learners engaged in a classroom activity', size: 'large' },
  { src: '/images/gallery/sports-1.jpg', alt: 'Children playing sports on the school field', size: 'medium' },
  { src: '/images/gallery/arts-1.jpg', alt: 'Creative arts session with learners', size: 'small' },
  { src: '/images/gallery/classroom-2.jpg', alt: 'Teacher working with a small group of learners', size: 'medium' },
  { src: '/images/gallery/events-1.jpg', alt: 'School community event with parents and learners', size: 'small' },
  { src: '/images/gallery/library-1.jpg', alt: 'Learners reading in the school library', size: 'medium' },
];

const impactItems = [
  {
    icon: Handshake,
    title: 'Parent Partnership',
    description: 'Active parent-teacher collaboration through regular meetings, workshops and school events.',
  },
  {
    icon: Building2,
    title: 'Community Engagement',
    description: 'Serving Mathare families with accessible education and community outreach programmes.',
  },
  {
    icon: Star,
    title: 'Learner Growth Stories',
    description: 'Tracking and celebrating individual progress — every child\'s journey matters here.',
  },
];

export function Home() {
  return (
    <>
      {/* Section 2 — Hero: Make the first impression count */}
      <section className="hero bg-ivory-100" aria-labelledby="hero-title">
        <div className="hero-content">
          <div className="hero-asymmetrical">
            <div className="hero-text-content animate-fade-in">
              <span className="section-eyebrow">Gospel Victory Academy</span>
              <h1 id="hero-title" className="hero-title mt-2">
                Every Child Deserves a Chance to Shine.
              </h1>
              <p className="hero-subtitle mt-6 text-lg sm:text-xl leading-relaxed">
                Learning Today. Leading Tomorrow.
              </p>
              <p className="mt-4 text-charcoal-600 max-w-xl">
                Building knowledge, nurturing character and creating opportunities for every learner in Mathare, Nairobi.
              </p>
              <div className="hero-actions mt-8">
                <Link to="/admissions" className="btn-site-primary group">
                  Explore Admissions
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </Link>
                <Link to="/about" className="btn-site-secondary">
                  Discover Our School
                </Link>
              </div>
              <div className="mt-10 flex items-center gap-4 text-sm text-charcoal-500">
                <div className="flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-forest-700" aria-hidden="true" />
                  <span>Mathare, Nairobi, Kenya</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-forest-700" aria-hidden="true" />
                  <span>Est. 2015</span>
                </div>
              </div>
            </div>
            <div className="hero-image-wrapper relative animate-slide-up">
              <div className="hero-image-main">
                <img
                  src="/images/hero-main.jpg"
                  alt="Gospel Victory Academy learners smiling and engaged in learning"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="hero-floating-panel" aria-label="School facts">
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-forest-700 font-sans">200+</div>
                    <div className="text-xs text-charcoal-500 font-sans">Learners</div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-forest-700 font-sans">15+</div>
                    <div className="text-xs text-charcoal-500 font-sans">Teachers</div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-forest-700 font-sans">3</div>
                    <div className="text-xs text-charcoal-500 font-sans">Learning Stages</div>
                  </div>
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-forest-700 font-sans">10</div>
                    <div className="text-xs text-charcoal-500 font-sans">Years Serving</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3 — A school with a story */}
      <section className="section bg-white" aria-labelledby="story-heading">
        <div className="container-site">
          <div className="story-split">
            <div className="story-image">
              <img
                src="/images/story-founding.jpg"
                alt="Pastor Jennifer Jomo with learners at Gospel Victory Academy"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="max-w-2xl">
              <span className="section-eyebrow">Our Story</span>
              <h2 id="story-heading" className="section-title mt-2 text-left">
                More Than a School. A Place to Grow.
              </h2>
              <div className="section-description space-y-4 mt-6 text-left">
                <p>
                  Gospel Victory Academy was founded in 2015 by Pastor Jennifer Jomo with a clear vision:
                  to provide quality, accessible education to children in Mathare — one of Nairobi's
                  most underserved communities.
                </p>
                <p>
                  What began as a small faith-based initiative has grown into a thriving CBC school
                  serving over 200 learners. The school was born from the conviction that every child,
                  regardless of background, deserves a chance to learn, grow and shine.
                </p>
                <p>
                  Today, Gospel Victory Academy stands as a pillar in the Mathare community — a place
                  where children are known by name, where teachers go beyond the curriculum to nurture
                  character, and where families find a supportive partner in their children's education.
                </p>
              </div>
              <Link to="/about" className="btn-site-outline mt-8 inline-flex items-center gap-2">
                Discover Our Story
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 4 — Our educational approach */}
      <section className="section bg-ivory-100" aria-labelledby="pillars-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Our Educational Approach</span>
            <h2 id="pillars-heading" className="section-title">Learning That Develops the Whole Child</h2>
            <p className="section-description">Four pillars that guide every classroom, every lesson and every interaction at Gospel Victory Academy.</p>
          </div>
          <div className="pillars-grid mt-12">
            {pillars.map((pillar, index) => (
              <article key={index} className="pillar-card">
                <div className="pillar-icon" aria-hidden="true">
                  <pillar.icon className="h-7 w-7" />
                </div>
                <h3 className="pillar-title">{pillar.title}</h3>
                <p className="pillar-text">{pillar.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5 — Learning pathways */}
      <section className="section bg-white" aria-labelledby="pathways-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Learning Pathways</span>
            <h2 id="pathways-heading" className="section-title">Growing Through Every Stage</h2>
            <p className="section-description">Our CBC-aligned programmes support learners from their first steps in education through to junior school.</p>
          </div>
          <div className="pathway-track mt-16">
            {pathways.map((pathway, index) => (
              <div key={index} className="pathway-step">
                <div className="pathway-number">{pathway.number}</div>
                <h3 className="pathway-title">{pathway.title}</h3>
                <p className="pathway-description">{pathway.description}</p>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/academics" className="btn-site-outline inline-flex items-center gap-2">
              View Full Curriculum
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 6 — Life at Gospel Victory Academy */}
      <section className="section bg-ivory-100" aria-labelledby="gallery-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">School Life</span>
            <h2 id="gallery-heading" className="section-title">Life at Gospel Victory Academy</h2>
            <p className="section-description">Real moments from our classrooms, playgrounds and community — where learning comes alive.</p>
          </div>
          <div className="gallery-masonry mt-12" role="list">
            {galleryImages.map((image, index) => (
              <article key={index} className={`gallery-item overflow-hidden rounded-xl ${image.size === 'large' ? 'gallery-item-large' : image.size === 'medium' ? 'gallery-item-medium' : 'gallery-item-small'}`} role="listitem">
                <img
                  src={image.src}
                  alt={image.alt}
                  className="gallery-item-image"
                  loading={index < 2 ? 'eager' : 'lazy'}
                />
                <div className="gallery-item-overlay">
                  <span className="text-white text-lg font-medium px-4 py-2 bg-black/50 rounded-lg">
                    View Photo
                  </span>
                </div>
              </article>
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

      {/* Section 7 — Meet the leadership */}
      <section className="section bg-white" aria-labelledby="leadership-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Leadership</span>
            <h2 id="leadership-heading" className="section-title">Leadership with a Purpose</h2>
            <p className="section-description">Meet the visionary leader who founded Gospel Victory Academy and guides its educational mission.</p>
          </div>
          <div className="leadership-card mt-12">
            <div className="leadership-portrait">
              <img
                src="/images/leadership-pastor-jennifer.jpg"
                alt="Pastor Jennifer Jomo, Founder and Director of Gospel Victory Academy"
                className="h-full w-full object-cover"
              />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="h-12 w-12 rounded-full bg-gold-100 flex items-center justify-center">
                  <GraduationCap className="h-6 w-6 text-gold-700" aria-hidden="true" />
                </div>
                <div>
                  <p className="font-semibold text-xl text-charcoal-900">Pastor Jennifer Jomo</p>
                  <p className="text-gold-700 font-medium">Founder & Director</p>
                </div>
              </div>
              <div className="space-y-4 text-charcoal-600">
                <p>
                  "When we started Gospel Victory Academy, we had a simple belief: every child in Mathare
                  deserves the same quality of education as any child anywhere else. That belief still
                  drives everything we do today."
                </p>
                <p>
                  Pastor Jennifer Jomo founded the school in 2015 after years of community ministry work
                  in Mathare. She saw firsthand the barriers families faced in accessing good education
                  and responded by creating a school rooted in faith, excellence and community service.
                </p>
                <p>
                  Under her leadership, the school has grown from a handful of learners to over 200,
                  implemented the Competency-Based Curriculum, and become a trusted institution for
                  families across Mathare. Her vision remains unchanged — a school where every child
                  is seen, valued and given the tools to shine.
                </p>
              </div>
              <Link to="/about" className="btn-site-primary mt-6 inline-flex items-center gap-2">
                Meet Our Full Team
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8 — Community impact */}
      <section className="section bg-ivory-100" aria-labelledby="impact-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Community Impact</span>
            <h2 id="impact-heading" className="section-title">Together, We Create Opportunities</h2>
            <p className="section-description">Gospel Victory Academy is more than a school — it's a community hub where families, educators and supporters work together for children's futures.</p>
          </div>
          <div className="impact-grid mt-12">
            {impactItems.map((item, index) => (
              <article key={index} className="impact-card">
                <div className="feature-icon-gold" aria-hidden="true">
                  <item.icon className="h-6 w-6" />
                </div>
                <h3 className="feature-title">{item.title}</h3>
                <p className="feature-text">{item.description}</p>
              </article>
            ))}
          </div>
          <div className="mt-12 p-6 sm:p-10 rounded-2xl bg-white border border-charcoal-100">
            <div className="grid lg:grid-cols-3 gap-8 items-center text-center lg:text-left">
              <div>
                <p className="text-4xl sm:text-5xl font-bold text-forest-700 font-sans">200+</p>
                <p className="text-charcoal-600 mt-1">Families Served</p>
              </div>
              <div className="border-l lg:border-l-0 lg:border-t lg:pt-8">
                <p className="text-4xl sm:text-5xl font-bold text-forest-700 font-sans">100%</p>
                <p className="text-charcoal-600 mt-1">Transition Rate to Junior School</p>
              </div>
              <div className="border-l lg:border-l-0 lg:border-t lg:pt-8">
                <p className="text-4xl sm:text-5xl font-bold text-forest-700 font-sans">10+</p>
                <p className="text-charcoal-600 mt-1">Years in Mathare</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 9 — Admissions call to action */}
      <section className="section bg-charcoal-900" aria-labelledby="admissions-heading">
        <div className="container-site">
          <div className="admissions-cta">
            <h2 id="admissions-heading" className="admissions-cta-title">Give Your Child a Place to Grow.</h2>
            <p className="admissions-cta-text">
              Discover a learning environment where every child matters and every opportunity counts.
              Join the Gospel Victory Academy family today.
            </p>
            <div className="cta-actions">
              <Link to="/admissions" className="btn-site-gold group">
                Enquire About Admission
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn-site-secondary border-white text-white hover:bg-white/10">
                Arrange a School Visit
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
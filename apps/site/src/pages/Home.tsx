import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Users,
  Building2,
  FlaskConical,
  Library,
  Globe,
  Shield,
  TrendingUp,
  Star,
  Target,
  Heart,
  Music,
  Zap,
  ArrowRight,
  ChevronRight,
  Play,
  Image,
  Video,
  Calendar,
  MapPin,
  Clock,
  GraduationCap,
} from 'lucide-react';

const stats = [
  { value: '1,200+', label: 'Active Learners' },
  { value: '98%', label: 'Pass Rate' },
  { value: '85+', label: 'Qualified Staff' },
  { value: '15+', label: 'Years Excellence' },
];

const highlights = [
  {
    icon: Award,
    title: 'Academic Excellence',
    description: 'Consistently top-performing school in national examinations with a holistic approach to learner development.',
  },
  {
    icon: BookOpen,
    title: 'CBC Curriculum',
    description: 'Full implementation of the Competency-Based Curriculum with personalized learning pathways for every child.',
  },
  {
    icon: Users,
    title: 'Dedicated Educators',
    description: 'Experienced, passionate teachers committed to nurturing each learner\'s unique potential and talents.',
  },
  {
    icon: Building2,
    title: 'Modern Facilities',
    description: 'State-of-the-art classrooms, laboratories, library, and sports facilities on a spacious, secure campus.',
  },
  {
    icon: FlaskConical,
    title: 'STEM Focus',
    description: 'Well-equipped science and computer labs fostering innovation, critical thinking, and digital literacy.',
  },
  {
    icon: Library,
    title: 'Rich Learning Resources',
    description: 'Extensive library and digital resources supporting research, reading culture, and independent learning.',
  },
];

const programs = [
  {
    level: 'Early Years',
    age: 'Ages 3–5',
    icon: GraduationCap,
    features: ['Play-based learning', 'Foundation literacy & numeracy', 'Social & emotional development', 'Creative arts & music'],
  },
  {
    level: 'Lower Primary',
    age: 'Grades 1–3',
    icon: BookOpen,
    features: ['CBC core competencies', 'Reading & writing mastery', 'Mathematical thinking', 'Environmental activities'],
  },
  {
    level: 'Upper Primary',
    age: 'Grades 4–6',
    icon: Target,
    features: ['Expanded learning areas', 'Project-based learning', 'Digital literacy', 'Life skills & values'],
  },
  {
    level: 'Junior Secondary',
    age: 'Grades 7–9',
    icon: FlaskConical,
    features: ['Specialized subjects', 'Career pathway exploration', 'Advanced STEM', 'Community service learning'],
  },
];

const facilities = [
  { name: 'Science Laboratories', icon: FlaskConical, description: 'Modern Physics, Chemistry, and Biology labs' },
  { name: 'Computer & ICT Labs', icon: Globe, description: 'High-speed internet, coding & robotics' },
  { name: 'School Library', icon: Library, description: '10,000+ volumes, digital resources, study spaces' },
  { name: 'Sports Complex', icon: Zap, description: 'Field, courts, swimming pool, gymnasium' },
  { name: 'Creative Arts Studio', icon: Music, description: 'Music, drama, visual arts, dance spaces' },
  { name: 'Boarding Facilities', icon: Heart, description: 'Comfortable, secure dormitories with pastoral care' },
];

const news = [
  {
    title: 'HSMS Students Excel in National Science Fair',
    excerpt: 'Our junior secondary team won 1st place in the regional science competition with their innovative water purification project.',
    date: '15 Nov 2024',
    category: 'Achievements',
    image: '/images/news/science-fair.jpg',
  },
  {
    title: 'Annual Cultural Festival Celebrates Diversity',
    excerpt: 'Students showcased music, dance, and art from Kenya\'s diverse communities in a vibrant two-day celebration.',
    date: '28 Oct 2024',
    category: 'Events',
    image: '/images/news/cultural-festival.jpg',
  },
  {
    title: 'New STEM Innovation Lab Opens',
    excerpt: 'State-of-the-art facility equipped with 3D printers, robotics kits, and coding stations to inspire future innovators.',
    date: '10 Oct 2024',
    category: 'Facilities',
    image: '/images/news/stem-lab.jpg',
  },
];

const testimonials = [
  {
    quote: 'HSMS has transformed our daughter\'s confidence and academic performance. The teachers genuinely care about each child\'s growth.',
    author: 'Mrs. Wanjiku',
    role: 'Parent, Grade 5 Learner',
  },
  {
    quote: 'The CBC implementation here is exceptional. My son has discovered his passion for coding through the STEM program.',
    author: 'Mr. Ochieng',
    role: 'Parent, Grade 7 Learner',
  },
  {
    quote: 'As an alumna, I\'m proud to see how the school has evolved while maintaining its core values of excellence and integrity.',
    author: 'Dr. Amina Hassan',
    role: 'Alumna, Class of 2010',
  },
];

export function Home() {
  return (
    <>
      {/* Hero Section */}
      <section className="hero bg-gradient-to-b from-brand-50 to-white">
        <div className="absolute inset-0 bg-[url('/images/hero-pattern.svg')] opacity-5" aria-hidden="true" />
        <div className="hero-content">
          <div className="max-w-4xl">
            <span className="section-eyebrow">Welcome to HSMS</span>
            <h1 className="hero-title">
              Nurturing Excellence, Inspiring Futures
            </h1>
            <p className="hero-subtitle">
              A leading CBC school providing holistic education that develops confident, competent, and compassionate learners ready for a dynamic world.
            </p>
            <div className="hero-actions">
              <Link to="/admissions" className="btn-site-primary group">
                Explore Admissions
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </Link>
              <Link to="/about" className="btn-site-secondary">
                Learn More About Us
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" aria-hidden="true" />
      </section>

      {/* Key Statistics */}
      <section className="section bg-white" aria-labelledby="stats-heading">
        <div className="container-site">
          <div className="stats-grid">
            {stats.map((stat, index) => (
              <div key={index} className="stat-item">
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Welcome Message */}
      <section className="section bg-canvas" aria-labelledby="welcome-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            <div>
              <span className="section-eyebrow">From Our Leadership</span>
              <h2 id="welcome-heading" className="section-title">
                A Message from Our Principal
              </h2>
              <div className="section-description space-y-4">
                <p>
                  Welcome to HSMS, where education goes beyond academic achievement. For nearly two decades, we have been committed to nurturing well-rounded individuals who excel not only in their studies but also in character, creativity, and community engagement.
                </p>
                <p>
                  Our implementation of the Competency-Based Curriculum ensures that every learner develops the core competencies needed for the 21st century: critical thinking, problem-solving, collaboration, communication, and digital literacy. We believe that when children are encouraged to explore their interests and talents, they become lifelong learners and responsible citizens.
                </p>
                <p>
                  I invite you to explore our website, visit our campus, and experience the HSMS difference — where every child is known, valued, and inspired to reach their full potential.
                </p>
              </div>
              <Link to="/about" className="btn-site-outline mt-6 inline-flex items-center gap-2">
                Read More
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="relative">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-xl bg-slate-200">
                <img
                  src="/images/principal-message.jpg"
                  alt="Principal addressing students at assembly"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="absolute -bottom-6 -left-6 bg-white rounded-2xl p-6 shadow-lg max-w-xs">
                <div className="flex items-center gap-3">
                  <div className="h-14 w-14 rounded-full bg-brand-100 flex items-center justify-center">
                    <GraduationCap className="h-7 w-7 text-brand-700" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold text-ink-900">Mrs. Jane Kamau</p>
                    <p className="text-sm text-ink-500">Principal, HSMS</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Educational Highlights */}
      <section className="section bg-white" aria-labelledby="highlights-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Our Strengths</span>
            <h2 id="highlights-heading" className="section-title">Why Families Choose HSMS</h2>
            <p className="section-description">Six pillars that define our educational approach and set our learners up for success.</p>
          </div>
          <div className="feature-grid mt-12">
            {highlights.map((item, index) => (
              <article key={index} className="feature-card">
                <div className="feature-icon">
                  <item.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">{item.title}</h3>
                <p className="feature-text">{item.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Academic Programmes */}
      <section className="section bg-canvas" aria-labelledby="programmes-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Learning Pathways</span>
            <h2 id="programmes-heading" className="section-title">Academic Programmes</h2>
            <p className="section-description">Age-appropriate, competency-based learning from early years through junior secondary.</p>
          </div>
          <div className="grid gap-6 lg:grid-cols-4 mt-12">
            {programs.map((program, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="feature-icon">
                    <program.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="feature-title">{program.level}</h3>
                  <p className="text-sm text-brand-700 font-medium">{program.age}</p>
                  <ul className="mt-4 space-y-2">
                    {program.features.map((feature, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-ink-600">
                        <Shield className="h-4 w-4 text-brand-600 flex-shrink-0" aria-hidden="true" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/academics" className="btn-site-outline inline-flex items-center gap-2">
              View Full Curriculum
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Facilities Highlights */}
      <section className="section bg-white" aria-labelledby="facilities-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Campus Life</span>
            <h2 id="facilities-heading" className="section-title">Our Facilities</h2>
            <p className="section-description">Purpose-built spaces that inspire learning, creativity, and physical development.</p>
          </div>
          <div className="feature-grid mt-12">
            {facilities.map((facility, index) => (
              <article key={index} className="site-card">
                <div className="feature-icon">
                  <facility.icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">{facility.name}</h3>
                <p className="feature-text">{facility.description}</p>
              </article>
            ))}
          </div>
          <div className="text-center mt-10">
            <Link to="/facilities" className="btn-site-outline inline-flex items-center gap-2">
              Tour Our Campus
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Latest News */}
      <section className="section bg-canvas" aria-labelledby="news-heading">
        <div className="container-site">
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
            <div>
              <span className="section-eyebrow">Latest Updates</span>
              <h2 id="news-heading" className="section-title">News & Announcements</h2>
            </div>
            <Link to="/news" className="btn-site-outline">
              View All News
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {news.map((article, index) => (
              <article key={index} className="news-card">
                <div className="news-card-image bg-slate-200 relative overflow-hidden">
                  <img
                    src={article.image}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute top-3 left-3 badge badge-primary text-xs">{article.category}</span>
                </div>
                <div className="news-card-content">
                  <div className="news-card-meta">
                    <time dateTime="2024-11-15">
                      <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                      {article.date}
                    </time>
                  </div>
                  <h3 className="news-card-title">{article.title}</h3>
                  <p className="news-card-excerpt">{article.excerpt}</p>
                  <Link to="/news" className="news-card-link">
                    Read more
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="section bg-white" aria-labelledby="testimonials-heading">
        <div className="container-site">
          <div className="section-header">
            <span className="section-eyebrow">Community Voices</span>
            <h2 id="testimonials-heading" className="section-title">What Our Community Says</h2>
            <p className="section-description">Hear from parents, alumni, and staff about their HSMS experience.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-3 mt-12">
            {testimonials.map((testimonial, index) => (
              <article key={index} className="testimonial-card">
                <blockquote className="testimonial-quote">"{testimonial.quote}"</blockquote>
                <div className="testimonial-author">
                  <div className="testimonial-avatar" aria-hidden="true" />
                  <div>
                    <p className="testimonial-name">{testimonial.author}</p>
                    <p className="testimonial-role">{testimonial.role}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section bg-canvas" aria-labelledby="cta-heading">
        <div className="container-site">
          <div className="cta-section">
            <h2 id="cta-heading" className="cta-title">Ready to Join the HSMS Family?</h2>
            <p className="cta-text">
              Discover how we can support your child's educational journey. Schedule a visit or start your application today.
            </p>
            <div className="cta-actions">
              <Link to="/admissions" className="btn-site-primary bg-white text-brand-700 hover:bg-brand-50">
                Start Application
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn-site-secondary border-white text-white hover:bg-white/10">
                Schedule a Visit
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
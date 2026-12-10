import { Link } from 'react-router-dom';
import {
  GraduationCap,
  Target,
  Heart,
  Users,
  Award,
  BookOpen,
  Lightbulb,
  Flag,
  Shield,
  TreePine,
  ChevronRight,
} from 'lucide-react';

const leadership = [
  {
    name: 'Mrs. Jane Kamau',
    role: 'Principal',
    bio: 'Over 20 years of educational leadership experience. M.Ed in Curriculum Studies. Passionate about CBC implementation and learner-centered education.',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=86',
  },
  {
    name: 'Mr. Peter Ochieng',
    role: 'Deputy Principal, Academics',
    bio: '15 years teaching experience. B.Ed Science, M.Ed Leadership. Leads curriculum delivery, assessment, and teacher professional development.',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=86',
  },
  {
    name: 'Mrs. Grace Wanjiku',
    role: 'Deputy Principal, Administration',
    bio: '12 years school administration experience. BA Economics, Diploma in Educational Management. Oversees operations, finance, and human resources.',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=86',
  },
  {
    name: 'Dr. James Mwangi',
    role: 'Director of Studies',
    bio: 'PhD in Education. 18 years in curriculum development and educational research. Drives academic innovation and STEM programmes.',
    image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?auto=format&fit=crop&w=900&q=86',
  },
];

const values = [
  {
    icon: Heart,
    title: 'Integrity',
    description: 'We uphold honesty, transparency, and ethical conduct in all our actions and decisions.',
  },
  {
    icon: Award,
    title: 'Excellence',
    description: 'We pursue the highest standards in teaching, learning, and personal growth.',
  },
  {
    icon: Users,
    title: 'Community',
    description: 'We foster belonging, collaboration, and mutual respect among learners, staff, and families.',
  },
  {
    icon: Lightbulb,
    title: 'Innovation',
    description: 'We embrace creativity, critical thinking, and continuous improvement in education.',
  },
  {
    icon: Shield,
    title: 'Responsibility',
    description: 'We cultivate accountability, stewardship, and service to society.',
  },
  {
    icon: TreePine,
    title: 'Sustainability',
    description: 'We promote environmental awareness and sustainable practices across our campus.',
  },
];

const history = [
  { year: '2005', title: 'Foundation', description: 'HSMS established as a private primary school with 50 learners and 5 teachers in a modest facility.' },
  { year: '2010', title: 'Expansion', description: 'New classroom block, science lab, and library opened. Enrollment grows to 400+ learners.' },
  { year: '2015', title: 'CBC Pioneer', description: 'Early adopter of Competency-Based Curriculum. Selected as a model school for CBC implementation.' },
  { year: '2018', title: 'STEM Excellence', description: 'State-of-the-art STEM centre launched. Robotics and coding programmes introduced.' },
  { year: '2020', title: 'Junior Secondary', description: 'Grade 7–9 programme launched with specialized labs and career pathway guidance.' },
  { year: '2024', title: 'Today', description: '1,200+ learners, 85+ staff, modern campus. Recognized centre of excellence in CBC education.' },
];

export function About() {
  return (
    <>
      {/* Page Header */}
      <section className="section bg-gradient-to-b from-brand-50 to-white" aria-labelledby="about-heading">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="section-eyebrow">About HSMS</span>
            <h1 id="about-heading" className="section-title">Our Story, Vision & Values</h1>
            <p className="section-description">
              Nearly two decades of nurturing excellence. Discover the journey, people, and principles that define our school community.
            </p>
          </div>
        </div>
      </section>

      {/* Vision, Mission, Values */}
      <section className="section bg-white" aria-labelledby="vmv-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="vmv-heading" className="section-title">Vision, Mission & Core Values</h2>
            <p className="section-description">The guiding principles that shape every decision and interaction at HSMS.</p>
          </div>
          <div className="grid gap-8 lg:grid-cols-3 mt-12">
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <Target className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Our Vision</h3>
                <p className="feature-text">
                  To be a leading centre of educational excellence that empowers every learner to achieve their full potential and contribute meaningfully to society.
                </p>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <Flag className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Our Mission</h3>
                <p className="feature-text">
                  To provide a holistic, competency-based education that develops knowledgeable, skilled, and values-driven learners prepared for a dynamic world.
                </p>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <Heart className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Our Values</h3>
                <p className="feature-text">
                  Integrity, Excellence, Community, Innovation, Responsibility, and Sustainability — the foundation of our school culture.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Core Values Detail */}
      <section className="section bg-canvas" aria-labelledby="values-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="values-heading" className="section-title">Our Core Values in Action</h2>
            <p className="section-description">How our values translate into daily school life and learning experiences.</p>
          </div>
          <div className="feature-grid mt-12">
            {values.map((value, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="feature-icon">
                    <value.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="feature-title">{value.title}</h3>
                  <p className="feature-text">{value.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* History Timeline */}
      <section className="section bg-white" aria-labelledby="history-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="history-heading" className="section-title">Our Journey</h2>
            <p className="section-description">Key milestones in nearly two decades of educational excellence.</p>
          </div>
          <div className="mt-12">
            <ol className="relative">
              <li className="absolute left-6 top-0 bottom-0 w-0.5 bg-brand-200" aria-hidden="true" />
              {history.map((item, index) => (
                <li key={item.year} className="relative pl-16 pb-12 last:pb-0">
                  <div className="absolute left-0 top-1 flex items-center justify-center w-12 h-12 rounded-full bg-brand-700 text-white font-bold text-lg z-10">
                    {index + 1}
                  </div>
                  <div className="site-card">
                    <div className="p-6">
                      <div className="flex items-baseline gap-3 mb-2">
                        <time className="text-lg font-bold text-brand-700">{item.year}</time>
                        <h3 className="text-xl font-semibold text-ink-900">{item.title}</h3>
                      </div>
                      <p className="text-ink-600">{item.description}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* Educational Philosophy */}
      <section className="section bg-canvas" aria-labelledby="philosophy-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="philosophy-heading" className="section-title">Educational Philosophy</h2>
            <p className="section-description">Our approach to teaching, learning, and whole-child development.</p>
          </div>
          <div className="grid lg:grid-cols-2 gap-10 mt-12">
            <article className="site-card">
              <div className="p-6">
                <h3 className="text-xl font-semibold text-ink-900">Learner-Centred Education</h3>
                <p className="feature-text">
                  Every child learns differently. Our teachers adapt instruction to individual strengths, interests, and pace, ensuring each learner is appropriately challenged and supported.
                </p>
                <h4 className="mt-4 font-medium text-ink-900">Key practices:</h4>
                <ul className="mt-2 space-y-2 text-ink-600">
                  <li className="flex items-center gap-2"><Shield className="h-4 w-4 text-brand-600" aria-hidden="true" /> Differentiated instruction</li>
                  <li className="flex items-center gap-2"><Shield className="h-4 w-4 text-brand-600" aria-hidden="true" /> Formative assessment for learning</li>
                  <li className="flex items-center gap-2"><Shield className="h-4 w-4 text-brand-600" aria-hidden="true" /> Student voice and choice</li>
                  <li className="flex items-center gap-2"><Shield className="h-4 w-4 text-brand-600" aria-hidden="true" /> Personal learning goals</li>
                </ul>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <h3 className="text-xl font-semibold text-ink-900">Competency-Based Learning</h3>
                <p className="feature-text">
                  We move beyond rote memorization to develop the seven core competencies of the CBC: communication, collaboration, critical thinking, creativity, citizenship, digital literacy, and learning to learn.
                </p>
                <h4 className="mt-4 font-medium text-ink-900">Key practices:</h4>
                <ul className="mt-2 space-y-2 text-ink-600">
                  <li className="flex items-center gap-2"><Target className="h-4 w-4 text-brand-600" aria-hidden="true" /> Project-based learning</li>
                  <li className="flex items-center gap-2"><Target className="h-4 w-4 text-brand-600" aria-hidden="true" /> Real-world problem solving</li>
                  <li className="flex items-center gap-2"><Target className="h-4 w-4 text-brand-600" aria-hidden="true" /> Portfolio assessment</li>
                  <li className="flex items-center gap-2"><Target className="h-4 w-4 text-brand-600" aria-hidden="true" /> Community engagement</li>
                </ul>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <h3 className="text-xl font-semibold text-ink-900">Character & Values Formation</h3>
                <p className="feature-text">
                  Academic success is incomplete without character. Our values programme integrates ethical decision-making, service learning, and leadership development into daily school life.
                </p>
                <h4 className="mt-4 font-medium text-ink-900">Key practices:</h4>
                <ul className="mt-2 space-y-2 text-ink-600">
                  <li className="flex items-center gap-2"><Heart className="h-4 w-4 text-brand-600" aria-hidden="true" /> Weekly values assemblies</li>
                  <li className="flex items-center gap-2"><Heart className="h-4 w-4 text-brand-600" aria-hidden="true" /> Community service projects</li>
                  <li className="flex items-center gap-2"><Heart className="h-4 w-4 text-brand-600" aria-hidden="true" /> Peer mentoring programmes</li>
                  <li className="flex items-center gap-2"><Heart className="h-4 w-4 text-brand-600" aria-hidden="true" /> Restorative practices</li>
                </ul>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <h3 className="text-xl font-semibold text-ink-900">Family & Community Partnership</h3>
                <p className="feature-text">
                  Education thrives when school and home work together. We maintain open communication, regular progress sharing, and meaningful opportunities for family engagement.
                </p>
                <h4 className="mt-4 font-medium text-ink-900">Key practices:</h4>
                <ul className="mt-2 space-y-2 text-ink-600">
                  <li className="flex items-center gap-2"><Users className="h-4 w-4 text-brand-600" aria-hidden="true" /> Termly learning conferences</li>
                  <li className="flex items-center gap-2"><Users className="h-4 w-4 text-brand-600" aria-hidden="true" /> Digital portfolio access</li>
                  <li className="flex items-center gap-2"><Users className="h-4 w-4 text-brand-600" aria-hidden="true" /> Parent workshops & seminars</li>
                  <li className="flex items-center gap-2"><Users className="h-4 w-4 text-brand-600" aria-hidden="true" /> Volunteer opportunities</li>
                </ul>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Leadership */}
      <section className="section bg-white" aria-labelledby="leadership-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="leadership-heading" className="section-title">School Leadership</h2>
            <p className="section-description">Experienced educators committed to our learners' success and well-being.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mt-12">
            {leadership.map((leader, index) => (
              <article key={index} className="site-card">
                <div className="aspect-square overflow-hidden bg-slate-200">
                  <img
                    src={leader.image}
                    alt={leader.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-6">
                  <h3 className="font-semibold text-ink-900">{leader.name}</h3>
                  <p className="text-sm text-brand-700 font-medium">{leader.role}</p>
                  <p className="mt-3 text-sm text-ink-600">{leader.bio}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* School Culture */}
      <section className="section bg-canvas" aria-labelledby="culture-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="culture-heading" className="section-title">School Culture & Community</h2>
            <p className="section-description">A vibrant, inclusive community where every learner belongs and thrives.</p>
          </div>
          <div className="grid lg:grid-cols-3 gap-8 mt-12">
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <BookOpen className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Inclusive Environment</h3>
                <p className="feature-text">
                  We celebrate diversity and ensure every learner feels valued, respected, and supported regardless of background, ability, or learning style.
                </p>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <Users className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Student Leadership</h3>
                <p className="feature-text">
                  Prefect body, class representatives, club leaders, and peer mentors develop responsibility, voice, and service from an early age.
                </p>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <GraduationCap className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Alumni Network</h3>
                <p className="feature-text">
                  Our graduates remain connected through mentorship programmes, career talks, and reunions — a lifelong HSMS community.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-white" aria-labelledby="about-cta-heading">
        <div className="container-site">
          <div className="cta-section bg-brand-700">
            <h2 id="about-cta-heading" className="cta-title">Experience HSMS for Yourself</h2>
            <p className="cta-text">
              Schedule a campus tour, meet our leadership team, and see our learning community in action.
            </p>
            <div className="cta-actions">
              <Link to="/contact" className="btn-site-primary bg-white text-brand-700 hover:bg-brand-50">
                Schedule a Visit
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link to="/admissions" className="btn-site-secondary border-white text-white hover:bg-white/10">
                View Admissions
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
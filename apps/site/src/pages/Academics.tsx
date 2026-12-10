import { Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Target,
  FlaskConical,
  Music,
  Zap,
  Globe,
  Users,
  Award,
  Shield,
  ChevronRight,
  CheckCircle,
  Brain,
  Heart,
  Palette,
  Code,
  Microscope,
  Calculator,
} from 'lucide-react';

const curriculumOverview = {
  framework: 'Competency-Based Curriculum (CBC)',
  levels: ['Early Years (PP1–PP2)', 'Lower Primary (Grades 1–3)', 'Upper Primary (Grades 4–6)', 'Junior Secondary (Grades 7–9)'],
  coreCompetencies: [
    'Communication & Collaboration',
    'Critical Thinking & Problem Solving',
    'Imagination & Creativity',
    'Citizenship',
    'Digital Literacy',
    'Learning to Learn',
    'Self-Efficacy',
  ],
  learningAreas: [
    { area: 'Languages', subjects: ['English', 'Kiswahili', 'Indigenous Language', 'Foreign Language (French)'] },
    { area: 'Mathematics', subjects: ['Mathematics'] },
    { area: 'Science & Technology', subjects: ['Science', 'Agriculture', 'Home Science', 'Computer Studies'] },
    { area: 'Social Studies', subjects: ['Social Studies', 'Religious Education (CRE/IRE/HRE)'] },
    { area: 'Creative Arts', subjects: ['Art & Craft', 'Music', 'Physical Education'] },
    { area: 'Technical & Pre-Vocational', subjects: ['Business Studies', 'Pre-Technical Studies'] },
  ],
};

const pathways = [
  {
    name: 'STEM Pathway',
    icon: FlaskConical,
    description: 'Science, Technology, Engineering & Mathematics focus for learners with aptitude in scientific inquiry and innovation.',
    subjects: ['Advanced Mathematics', 'Physics', 'Chemistry', 'Biology', 'Computer Science', 'Robotics', 'Engineering Design'],
    careers: ['Medicine', 'Engineering', 'Data Science', 'Research', 'Technology'],
  },
  {
    name: 'Social Sciences Pathway',
    icon: Globe,
    description: 'Humanities and social sciences for learners interested in understanding society, governance, and human behaviour.',
    subjects: ['History & Citizenship', 'Geography', 'Business Studies', 'Economics', 'Psychology', 'Law', 'Media Studies'],
    careers: ['Law', 'Public Policy', 'Journalism', 'International Relations', 'Education'],
  },
  {
    name: 'Arts & Sports Pathway',
    icon: Palette,
    description: 'Creative and performing arts, sports talent development for learners with artistic and athletic gifts.',
    subjects: ['Visual Arts', 'Music', 'Drama & Theatre', 'Dance', 'Sports Science', 'Physical Education', 'Sports Management'],
    careers: ['Professional Arts', 'Sports', 'Entertainment', 'Creative Industries', 'Coaching'],
  },
];

const approach = [
  {
    title: 'Inquiry-Based Learning',
    icon: Brain,
    description: 'Learners explore questions, investigate problems, and construct knowledge through guided discovery and hands-on experimentation.',
  },
  {
    title: 'Collaborative Projects',
    icon: Users,
    description: 'Group projects develop teamwork, communication, and leadership while applying learning to real-world challenges.',
  },
  {
    title: 'Formative Assessment',
    icon: Target,
    description: 'Continuous assessment for learning — not just of learning — with timely feedback that guides improvement.',
  },
  {
    title: 'Differentiated Instruction',
    icon: Shield,
    description: 'Teaching adapted to diverse learning styles, paces, and needs ensuring every learner is appropriately challenged.',
  },
  {
    title: 'Digital Integration',
    icon: Code,
    description: 'Technology embedded across the curriculum: coding from Grade 4, digital portfolios, online research, and multimedia creation.',
  },
  {
    title: 'Values Integration',
    icon: Heart,
    description: 'Ethical decision-making, empathy, and social responsibility woven into every learning area and school activity.',
  },
];

const assessmentInfo = [
  { title: 'Classroom Assessment', description: 'Ongoing teacher observation, quizzes, projects, and portfolio evidence gathered daily and weekly.' },
  { title: 'School-Based Assessment (SBA)', description: 'Standardized termly assessments aligned to CBC learning outcomes, moderated for consistency.' },
  { title: 'National Assessment (KNEC)', description: 'Kenya National Examinations Council assessments at Grade 3, 6, and 9 (KPSEA & KJSEA).' },
  { title: 'Competency Reporting', description: 'Termly reports detailing competency levels (Exceeds, Meets, Approaches, Below) with narrative feedback.' },
  { title: 'Parent Conferences', description: 'Termly learning conferences reviewing progress, goals, and support strategies with teachers.' },
  { title: 'Digital Portfolios', description: 'Learner-curated digital portfolios showcasing growth, achievements, and reflections over time.' },
];

const supportProgrammes = [
  { name: 'Learning Support', description: 'Targeted intervention for learners needing additional help in literacy, numeracy, or specific learning areas.', icon: BookOpen },
  { name: 'Gifted & Talented', description: 'Enrichment programmes, advanced projects, and competition preparation for high-ability learners.', icon: Award },
  { name: 'Language Support', description: 'English and Kiswahili language acquisition support for learners from diverse linguistic backgrounds.', icon: Globe },
  { name: 'STEM Enrichment', description: 'Robotics club, coding bootcamps, science fair preparation, and innovation challenges.', icon: FlaskConical },
  { name: 'Arts Excellence', description: 'Advanced music, drama, and visual arts training with performance and exhibition opportunities.', icon: Music },
  { name: 'Sports Development', description: 'Specialized coaching, inter-school competitions, and talent identification programmes.', icon: Zap },
];

export function Academics() {
  return (
    <>
      {/* Page Header */}
      <section className="section bg-gradient-to-b from-brand-50 to-white" aria-labelledby="academics-heading">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="section-eyebrow">Academic Excellence</span>
            <h1 id="academics-heading" className="section-title">Our Educational Offering</h1>
            <p className="section-description">
              Comprehensive CBC implementation from Early Years through Junior Secondary, with specialized pathways and personalized support.
            </p>
          </div>
        </div>
      </section>

      {/* Curriculum Overview */}
      <section className="section bg-white" aria-labelledby="curriculum-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="curriculum-heading" className="section-title">CBC Curriculum Framework</h2>
            <p className="section-description">Kenya's Competency-Based Curriculum implemented with fidelity and innovation.</p>
          </div>
          <div className="grid lg:grid-cols-3 gap-8 mt-12">
            <article className="site-card lg:col-span-2">
              <div className="p-6">
                <h3 className="text-xl font-semibold text-ink-900 mb-4">Learning Levels</h3>
                <div className="space-y-4">
                  {curriculumOverview.levels.map((level, index) => (
                    <div key={index} className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
                      <div className="flex-shrink-0 w-12 h-12 rounded-full bg-brand-100 flex items-center justify-center">
                        <GraduationCap className="h-6 w-6 text-brand-700" aria-hidden="true" />
                      </div>
                      <div>
                        <h4 className="font-medium text-ink-900">{level}</h4>
                        <p className="text-sm text-ink-600">
                          {index === 0 && 'Play-based foundation for literacy, numeracy, and social skills'}
                          {index === 1 && 'Core competencies development through integrated learning areas'}
                          {index === 2 && 'Expanded curriculum with project-based learning and digital literacy'}
                          {index === 3 && 'Specialized subjects with career pathway exploration'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <h3 className="text-xl font-semibold text-ink-900 mb-4">7 Core Competencies</h3>
                <ul className="space-y-3">
                  {curriculumOverview.coreCompetencies.map((comp, index) => (
                    <li key={index} className="flex items-center gap-3">
                      <CheckCircle className="h-5 w-5 text-brand-600 flex-shrink-0" aria-hidden="true" />
                      <span className="text-sm text-ink-700">{comp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </article>
          </div>

          <div className="mt-10">
            <h3 className="text-xl font-semibold text-ink-900 mb-6">Learning Areas & Subjects</h3>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {curriculumOverview.learningAreas.map((area, index) => (
                <article key={index} className="site-card">
                  <div className="p-6">
                    <h4 className="font-semibold text-ink-900 mb-3">{area.area}</h4>
                    <ul className="space-y-2">
                      {area.subjects.map((subject, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm text-ink-600">
                          <CheckCircle className="h-4 w-4 text-brand-600 flex-shrink-0" aria-hidden="true" />
                          {subject}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Pathways */}
      <section className="section bg-canvas" aria-labelledby="pathways-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="pathways-heading" className="section-title">Senior School Pathways (Grade 10+)</h2>
            <p className="section-description">Three specialized pathways allowing learners to pursue their interests and strengths.</p>
          </div>
          <div className="grid gap-8 lg:grid-cols-3 mt-12">
            {pathways.map((pathway, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="feature-icon">
                    <pathway.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="feature-title">{pathway.name}</h3>
                  <p className="feature-text">{pathway.description}</p>
                  <h4 className="mt-4 font-medium text-ink-900">Key Subjects</h4>
                  <ul className="mt-2 space-y-1 max-h-40 overflow-y-auto">
                    {pathway.subjects.map((subject, i) => (
                      <li key={i} className="text-sm text-ink-600 flex items-center gap-2">
                        <CheckCircle className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                        {subject}
                      </li>
                    ))}
                  </ul>
                  <h4 className="mt-4 font-medium text-ink-900">Career Directions</h4>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {pathway.careers.map((career, i) => (
                      <span key={i} className="badge badge-primary text-xs">{career}</span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
          <p className="mt-8 text-center text-ink-600">
            <em>Note: Pathway selection occurs at the end of Junior Secondary (Grade 9) based on learner interests, aptitude, and career guidance.</em>
          </p>
        </div>
      </section>

      {/* Teaching & Learning Approach */}
      <section className="section bg-white" aria-labelledby="approach-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="approach-heading" className="section-title">Teaching & Learning Approach</h2>
            <p className="section-description">Evidence-based pedagogical practices that develop deep understanding and lifelong learning skills.</p>
          </div>
          <div className="feature-grid mt-12">
            {approach.map((item, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="feature-icon">
                    <item.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="feature-title">{item.title}</h3>
                  <p className="feature-text">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Assessment */}
      <section className="section bg-canvas" aria-labelledby="assessment-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="assessment-heading" className="section-title">Assessment & Learner Development</h2>
            <p className="section-description">A comprehensive assessment system that supports growth and informs teaching.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mt-12">
            {assessmentInfo.map((item, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <h3 className="font-semibold text-ink-900">{item.title}</h3>
                  <p className="feature-text">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Support & Enrichment */}
      <section className="section bg-white" aria-labelledby="support-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="support-heading" className="section-title">Academic Support & Enrichment</h2>
            <p className="section-description">Targeted programmes ensuring every learner thrives, from intervention to extension.</p>
          </div>
          <div className="feature-grid mt-12">
            {supportProgrammes.map((item, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="feature-icon">
                    <item.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="feature-title">{item.name}</h3>
                  <p className="feature-text">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-canvas" aria-labelledby="academics-cta-heading">
        <div className="container-site">
          <div className="cta-section bg-brand-700">
            <h2 id="academics-cta-heading" className="cta-title">Explore Admissions for Your Child</h2>
            <p className="cta-text">
              Learn about entry requirements, the application process, and how to join our learning community.
            </p>
            <div className="cta-actions">
              <Link to="/admissions" className="btn-site-primary bg-white text-brand-700 hover:bg-brand-50">
                View Admissions
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn-site-secondary border-white text-white hover:bg-white/10">
                Contact Us
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
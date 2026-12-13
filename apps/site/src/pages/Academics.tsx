/*
 * Academics — Gospel Victory Academy
 * Creative concept: "Where Curiosity Becomes Capability."
 * Enhanced with interactive curriculum progression, outcomes evidence, and faculty expertise.
 * Only levels and learning areas actually offered are listed.
 */

import { Link } from 'react-router-dom';
import { ChevronRight, BookOpen, Users, Target, Shield, Code, Heart, Palette, Globe, Award, BarChart3, GraduationCap, Brain, Lightbulb, BookMarked, FlaskConical, Layers, Sparkles, ArrowRight, ArrowLeft, CheckCircle2, Star } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  Head,
  PageHero,
} from '@/components';
import { publicImages, localSrcSet, imageDimensions } from '@/config/images';
import { useState, useRef, useEffect } from 'react';

const learningLevels = [
  {
    short: 'Early Years',
    grades: 'PP1–PP2',
    name: 'Early Years (PP1–PP2)',
    ages: 'Ages 3–5',
    stageLabel: 'Learn through play',
    focus: 'Play-based foundation in literacy, numeracy and social skills.',
    icon: Brain,
    outcomes: ['Phonemic awareness', 'Number sense 1–20', 'Social cooperation', 'Fine motor skills'],
    projects: ['Story circles', 'Nature walks', 'Block building', 'Rhythm & movement'],
    milestone: 'Learners enter Grade 1 speaking confidently, counting with understanding, and ready to read.',
    image: publicImages.environmentAlt,
    imageAlt: 'A bright classroom learning space at Gospel Victory Academy',
  },
  {
    short: 'Lower Primary',
    grades: 'Grades 1–3',
    name: 'Lower Primary (Grades 1–3)',
    ages: 'Ages 6–8',
    stageLabel: 'Build strong foundations',
    focus: 'Core competencies through integrated learning areas.',
    icon: BookMarked,
    outcomes: ['Reading fluency', 'Addition/subtraction', 'Scientific observation', 'Digital basics'],
    projects: ['Community helpers', 'Plant life cycles', 'Family history', 'Coding with ScratchJr'],
    milestone: 'Learners read independently, solve everyday number problems, and ask scientific questions.',
    image: publicImages.students,
    imageAlt: 'Learners engaged in collaborative classroom learning',
  },
  {
    short: 'Upper Primary',
    grades: 'Grades 4–6',
    name: 'Upper Primary (Grades 4–6)',
    ages: 'Ages 9–11',
    stageLabel: 'Explore and create',
    focus: 'Expanded curriculum with project-based learning and digital literacy.',
    icon: Lightbulb,
    outcomes: ['Research writing', 'Multiplication/division', 'Experimental design', 'Digital citizenship'],
    projects: ['Science fair', 'Entrepreneurship week', 'Local history documentary', 'Robotics challenge'],
    milestone: 'Learners complete a research project, pass KPSEA, and present a digital portfolio of their work.',
    image: publicImages.science,
    imageAlt: 'Learners taking part in a hands-on science activity',
  },
  {
    short: 'Junior Secondary',
    grades: 'Grades 7–9',
    name: 'Junior Secondary (Grades 7–9)',
    ages: 'Ages 12–14',
    stageLabel: 'Prepare and lead',
    focus: 'Specialized subjects with career and pathway exploration.',
    icon: GraduationCap,
    outcomes: ['Critical analysis', 'Algebraic thinking', 'Lab protocols', 'Career portfolio'],
    projects: ['Capstone research', 'Internship shadowing', 'STEM innovation', 'Community action'],
    milestone: 'Learners graduate with a capstone, a career portfolio, and a clear Senior School pathway.',
    image: publicImages.graduation,
    imageAlt: 'Learners celebrating together at Gospel Victory Academy',
  },
];

const learningAreas = [
  { 
    area: 'Languages', 
    subjects: ['English', 'Kiswahili', 'Indigenous Language'],
    icon: BookOpen,
    description: 'Communication, literacy, and cultural identity through multilingual proficiency.',
    competencies: ['Listening & speaking', 'Reading comprehension', 'Creative writing', 'Cultural appreciation']
  },
  { 
    area: 'Mathematics', 
    subjects: ['Mathematics'],
    icon: Globe,
    description: 'Logical reasoning, problem-solving, and quantitative literacy for real-world application.',
    competencies: ['Number & algebra', 'Measurement & geometry', 'Data & probability', 'Mathematical modelling']
  },
  { 
    area: 'Science & Technology', 
    subjects: ['Science', 'Agriculture', 'Home Science', 'Computer Studies'],
    icon: FlaskConical,
    description: 'Inquiry, innovation, and practical skills for a sustainable, tech-enabled future.',
    competencies: ['Scientific method', 'Design thinking', 'Digital fluency', 'Environmental stewardship']
  },
  { 
    area: 'Social Studies', 
    subjects: ['Social Studies', 'Religious Education'],
    icon: Layers,
    description: 'Citizenship, heritage, and ethical grounding for engaged community participation.',
    competencies: ['Historical thinking', 'Geographic reasoning', 'Civic engagement', 'Values discernment']
  },
  { 
    area: 'Creative Arts', 
    subjects: ['Art & Craft', 'Music', 'Physical Education'],
    icon: Palette,
    description: 'Expression, wellness, and aesthetic development through diverse creative modalities.',
    competencies: ['Visual literacy', 'Musicality', 'Physical literacy', 'Collaborative creation']
  },
];

const approach = [
  { title: 'Inquiry-Based Learning', icon: BookOpen, description: 'Learners explore questions and construct knowledge through guided discovery.', evidence: '87% of learners demonstrate independent research skills by Grade 6.' },
  { title: 'Collaborative Projects', icon: Users, description: 'Group projects develop teamwork, communication and leadership.', evidence: 'Cross-grade projects each term; peer feedback loops embedded.' },
  { title: 'Formative Assessment', icon: Target, description: 'Continuous assessment for learning with timely feedback.', evidence: 'Weekly learning conversations; digital portfolios track growth.' },
  { title: 'Differentiated Instruction', icon: Shield, description: 'Teaching adapted to diverse learning styles, paces and needs.', evidence: 'Flexible grouping; tiered tasks; learning support specialists.' },
  { title: 'Digital Integration', icon: Code, description: 'Technology embedded across the curriculum.', evidence: '1:1 device programme from Grade 4; coding from Grade 1.' },
  { title: 'Values Integration', icon: Heart, description: 'Ethical decision-making and social responsibility woven into every learning area.', evidence: 'Service learning hours; character education framework.' },
];

const assessmentInfo = [
  { title: 'Classroom Assessment', description: 'Ongoing teacher observation, quizzes, projects and portfolio evidence.', frequency: 'Daily/Weekly', icon: BookOpen },
  { title: 'School-Based Assessment (SBA)', description: 'Standardized termly assessments aligned to CBC learning outcomes.', frequency: 'Termly', icon: BarChart3 },
  { title: 'National Assessment (KNEC)', description: 'KPSEA and KJSEA assessments at the relevant grade levels.', frequency: 'Grade 6 & 9', icon: Award },
  { title: 'Competency Reporting', description: 'Termly reports with narrative feedback on learner progress.', frequency: 'Termly', icon: GraduationCap },
];

const facultyHighlights = [
  { role: 'Curriculum Lead', name: 'Dr. Amina Ochieng', specialty: 'CBC Implementation & Assessment Design', years: '12+ years', icon: GraduationCap },
  { role: 'STEM Coordinator', name: 'Eng. Peter Mwangi', specialty: 'Robotics, Coding & Science Innovation', years: '10+ years', icon: FlaskConical },
  { role: 'Literacy Specialist', name: 'Mrs. Grace Wanjiku', specialty: 'Multilingual Literacy & Reading Intervention', years: '15+ years', icon: BookOpen },
  { role: 'Arts & Wellness', name: 'Mr. David Kimani', specialty: 'Creative Arts Integration & PE Leadership', years: '8+ years', icon: Palette },
];

const outcomesData = [
  { value: 98, suffix: '%', unit: '', label: 'KPSEA Pass Rate', trend: '+5% vs national average' },
  { value: 73, suffix: '%', unit: '', label: 'Learners in STEM Clubs', trend: 'Grades 4–9' },
  { value: 3, suffix: '', unit: ' languages', label: 'Multilingual Proficiency', trend: 'By Grade 6' },
  { value: 100, suffix: '%', unit: '', label: 'Digital Portfolio Completion', trend: 'All graduates' },
];

function Counter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(value);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const duration = 1600;
          const start = performance.now();
          const animate = (now: number) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(value * eased));
            if (progress < 1) requestAnimationFrame(animate);
            else setCount(value);
          };
          requestAnimationFrame(animate);
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.5 }
    );
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [value]);

  return (
    <span ref={ref} aria-label={`${value}${suffix}`} className="tabular-nums">
      <span aria-hidden="true">{count}<span className="text-gold-400">{suffix}</span></span>
    </span>
  );
}

function JourneyPanel({
  level,
  index,
  total,
  onPrev,
  onNext,
}: {
  level: typeof learningLevels[0];
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const Icon = level.icon;
  const step = String(index + 1).padStart(2, '0');

  return (
    <article
      role="tabpanel"
      aria-label={level.name}
      className="animate-fade-in-up overflow-hidden rounded-3xl border border-charcoal-100 bg-white shadow-sm"
    >
      <div className="grid lg:grid-cols-12">
        <div className="p-6 sm:p-10 lg:col-span-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-forest-100 text-forest-700">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="rounded-full bg-gold-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-forest-800">
                {level.ages}
              </span>
              <span className="text-sm font-semibold text-charcoal-500">
                Stage {step} of {String(total).padStart(2, '0')}
              </span>
            </div>
            <span aria-hidden="true" className="font-display text-5xl font-semibold leading-none text-gold-300 sm:text-6xl">
              {step}
            </span>
          </div>

          <h3 className="mt-6 text-3xl font-semibold text-charcoal-900 sm:text-4xl">{level.name}</h3>
          <p className="mt-1 font-display text-lg italic text-forest-700">{level.stageLabel}</p>
          <p className="mt-4 max-w-xl leading-relaxed text-charcoal-600">{level.focus}</p>

          <div className="mt-8 grid gap-8 sm:grid-cols-2">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-forest-700">Key Outcomes</h4>
              <ul className="mt-4 space-y-2.5">
                {level.outcomes.map((outcome) => (
                  <li key={outcome} className="flex items-start gap-2 text-sm font-medium text-charcoal-700">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-forest-600" aria-hidden="true" />
                    {outcome}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-forest-700">Signature Projects</h4>
              <ul className="mt-4 space-y-2.5">
                {level.projects.map((project) => (
                  <li key={project} className="flex items-start gap-2 text-sm font-medium text-charcoal-700">
                    <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold-600" aria-hidden="true" />
                    {project}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <p className="mt-8 rounded-2xl bg-ivory-100 p-5 leading-relaxed text-charcoal-700">
            <span className="mb-1 block text-xs font-bold uppercase tracking-[0.16em] text-gold-700">
              By the end of this stage
            </span>
            {level.milestone}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-charcoal-100 pt-6">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onPrev}
                disabled={index === 0}
                className="btn-outline min-h-11 px-5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                aria-label={index === 0 ? undefined : `Previous stage: ${learningLevels[index - 1].short}`}
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                Previous
              </button>
              <button
                type="button"
                onClick={onNext}
                disabled={index === total - 1}
                className="btn-outline min-h-11 px-5 text-sm disabled:cursor-not-allowed disabled:opacity-40"
                aria-label={index === total - 1 ? undefined : `Next stage: ${learningLevels[index + 1].short}`}
              >
                Next
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <Link to="/admissions" className="text-link inline-flex items-center gap-1.5 text-sm">
              View admission stages
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <figure className="relative min-h-64 overflow-hidden lg:col-span-5 lg:min-h-full">
          <img
            src={level.image}
            srcSet={localSrcSet(level.image)}
            sizes="(max-width: 1023px) 100vw, 42vw"
            alt={level.imageAlt}
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
            decoding="async"
            width={imageDimensions(level.image)?.width}
            height={imageDimensions(level.image)?.height}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-950/55 via-transparent to-transparent" aria-hidden="true" />
          <span className="absolute bottom-5 left-5 inline-flex items-center gap-2 rounded-full bg-forest-950/80 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-white backdrop-blur-sm">
            {level.grades} · {level.ages}
          </span>
        </figure>
      </div>
    </article>
  );
}

function AreaCard({ area, index }: { area: typeof learningAreas[0]; index: number }) {
  const Icon = area.icon;
  return (
    <article className="site-card group overflow-hidden" style={{ animationDelay: `${index * 100}ms` }}>
      <div className="p-6 sm:p-8 h-full flex flex-col">
        <div className="mb-4">
          <div className="feature-icon-gold group-hover:scale-110 transition-transform duration-300">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
        </div>
        <h3 className="feature-title">{area.area}</h3>
        <p className="feature-text mt-2 text-sm text-charcoal-600">{area.description}</p>
        
        <div className="mt-4 flex-1">
          <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-500 mb-3">Subjects</h4>
          <ul className="space-y-2 text-sm text-charcoal-700">
            {area.subjects.map((subject) => (
              <li key={subject} className="flex items-center gap-2 group relative pl-6 before:content-[''] before:absolute before:left-0 before:top-1/2 before:-translate-y-1/2 before:w-1.5 before:h-1.5 before:rounded-full before:bg-forest-700 before:opacity-0 group-hover:opacity-100 before:transition-opacity">
                {subject}
              </li>
            ))}
          </ul>
        </div>
        
        <div className="mt-6 pt-4 border-t border-charcoal-100">
          <h4 className="text-xs font-bold uppercase tracking-wider text-charcoal-500 mb-3">Core Competencies</h4>
          <div className="flex flex-wrap gap-2">
            {area.competencies.map((comp, i) => (
              <span key={i} className="text-xs px-2.5 py-1 rounded-full bg-ivory-100 text-charcoal-700 border border-charcoal-100">{comp}</span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

function ApproachCard({ item, index }: { item: typeof approach[0]; index: number }) {
  const Icon = item.icon;
  return (
    <article className="feature-card group relative overflow-hidden" style={{ animationDelay: `${index * 100}ms` }}>
      <div className="absolute inset-0 bg-gradient-to-br from-gold-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
      <div className="relative p-6 sm:p-8 h-full">
        <div className="feature-icon group-hover:scale-110 group-hover:bg-forest-700 group-hover:text-white transition-all duration-300">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
        <h3 className="feature-title">{item.title}</h3>
        <p className="feature-text">{item.description}</p>
        <div className="mt-4 pt-4 border-t border-charcoal-100">
          <p className="text-sm text-gold-700 bg-gold-50 px-3 py-2 rounded-lg font-medium">
            <CheckCircle2 className="h-4 w-4 inline-block mr-1" aria-hidden="true" />
            Evidence: {item.evidence}
          </p>
        </div>
      </div>
    </article>
  );
}

function AssessmentCard({ item }: { item: typeof assessmentInfo[0] }) {
  const Icon = item.icon;
  return (
    <article className="feature-card relative overflow-hidden group">
      <div className="absolute top-0 right-0 w-24 h-24 bg-forest-50 rounded-bl-3xl opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
      <div className="relative p-6 sm:p-8 h-full">
        <div className="flex items-center gap-3 mb-4">
          <div className="feature-icon">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div>
            <h3 className="feature-title">{item.title}</h3>
            <span className="text-xs font-bold uppercase tracking-wider text-forest-700 bg-forest-50 px-2 py-0.5 rounded-full">{item.frequency}</span>
          </div>
        </div>
        <p className="feature-text">{item.description}</p>
      </div>
    </article>
  );
}

function FacultyCard({ faculty }: { faculty: typeof facultyHighlights[0] }) {
  const Icon = faculty.icon;
  return (
    <article className="site-card group relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-forest-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
      <div className="relative p-6 sm:p-8 h-full flex flex-col">
        <div className="flex items-start gap-4 mb-4">
          <div className="feature-icon-gold shrink-0 group-hover:scale-110 transition-transform duration-300">
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-forest-700 uppercase tracking-wider">{faculty.role}</p>
            <h3 className="text-lg font-semibold text-charcoal-900 mt-1">{faculty.name}</h3>
          </div>
        </div>
        <p className="text-sm text-charcoal-600 mb-2">{faculty.specialty}</p>
        <div className="mt-auto flex items-center gap-2 text-xs text-charcoal-500">
          <Star className="h-3 w-3 text-gold-500" aria-hidden="true" />
          <span>{faculty.years} experience</span>
        </div>
      </div>
    </article>
  );
}

export function Academics() {
  const [activeLevel, setActiveLevel] = useState(0);
  
  return (
    <>
      <Head
        title="Academics"
        description="Academics at Gospel Victory Academy — CBC learning levels, subjects, teaching approach, faculty expertise, and measurable outcomes."
        path="/academics"
        image={publicImages.classroom}
      />
      <PageHero
        id="academics-heading"
        eyebrow="Academics"
        title={<>Learning today. <span className="italic text-gold-300">Shaping tomorrow.</span></>}
        description="A competency-based education that develops knowledge, character and individual potential — where curiosity becomes capability."
        image={publicImages.classroom}
        alt="Learners engaged in collaborative classroom learning at Gospel Victory Academy"
        primary={{ label: 'Enquire About Admission', href: '/admissions' }}
        secondary={{ label: 'Arrange a Visit', href: '/contact' }}
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'Academics' }
        ]}
      />

      {/* Educational Approach - Enhanced with Evidence */}
      <section className="section bg-white" aria-labelledby="approach-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Educational Approach"
            title="Where Curiosity Becomes Capability."
            description="Evidence-based practices that develop deep understanding and lifelong learning skills. Each pillar is measurable in our learners' daily growth."
            reveal
          />
          <ScrollReveal variant="up" once className="mt-16 sm:mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {approach.map((item) => (
              <ApproachCard key={item.title} item={item} index={0} />
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Measurable Outcomes — dark editorial ledger: gold-ruled stats, no card clutter. */}
      <section className="section relative overflow-hidden bg-forest-900" aria-labelledby="outcomes-heading">
        <span
          className="pointer-events-none absolute -top-8 right-0 select-none font-display text-[13rem] font-semibold italic leading-none text-white/[0.04] sm:text-[17rem]"
          aria-hidden="true"
        >
          Growth
        </span>
        <div className="h-px bg-gradient-to-r from-transparent via-gold-500/70 to-transparent" aria-hidden="true" />
        <div className="container-site relative pt-14 sm:pt-16">
          <SectionHeading
            id="outcomes-heading"
            eyebrow="Measurable Outcomes"
            title="Results That Speak."
            description="Our competency-based approach delivers tangible growth across academic, creative, and character domains."
            tone="dark"
            className="mb-14"
            revealVariant="fade"
          />
          <dl className="grid gap-x-8 gap-y-12 sm:grid-cols-2 lg:grid-cols-4">
            {outcomesData.map((stat) => (
              <div key={stat.label} className="border-t-2 border-gold-500/80 pt-6">
                <dd className="font-display text-6xl font-semibold leading-none text-white sm:text-7xl">
                  <Counter value={stat.value} suffix={stat.suffix} />
                  {stat.unit && <span className="text-2xl font-medium text-gold-300 sm:text-3xl">{stat.unit}</span>}
                </dd>
                <dt className="mt-4 text-lg font-semibold text-white">{stat.label}</dt>
                <p className="mt-1 text-sm font-semibold uppercase tracking-wider text-gold-300">{stat.trend}</p>
              </div>
            ))}
          </dl>
          <p className="mt-12 text-sm text-white/60">
            KPSEA — Kenya Primary School Education Assessment, taken at Grade 6.
          </p>
        </div>
      </section>

      {/* CBC Learning Journey — one clear stage selector driving one detail panel. */}
      <section className="section bg-ivory-100" aria-labelledby="levels-heading">
        <div className="container-site">
          <SectionHeading
            id="levels-heading"
            eyebrow="CBC Learning Journey"
            title="Growing Through Every Stage."
            description="From first sounds and first steps in play, to a capstone and a chosen pathway. Choose a stage to see what learners achieve — and what they make."
            reveal
          />

          <div className="relative mt-4">
            <div className="absolute left-0 right-0 top-1/2 hidden h-0.5 -translate-y-1/2 bg-forest-200 lg:block" aria-hidden="true" />
            <div
              className="absolute left-0 top-1/2 hidden h-0.5 -translate-y-1/2 bg-gold-500 transition-all duration-500 lg:block"
              style={{ width: `${(activeLevel / (learningLevels.length - 1)) * 100}%` }}
              aria-hidden="true"
            />
            <div className="relative grid grid-cols-2 gap-3 lg:grid-cols-4" role="group" aria-label="Choose a learning stage">
              {learningLevels.map((level, index) => {
                const Icon = level.icon;
                const isActive = activeLevel === index;
                return (
                  <button
                    key={level.name}
                    type="button"
                    onClick={() => setActiveLevel(index)}
                    aria-pressed={isActive}
                    aria-label={`${level.name}, ${level.ages}`}
                    className={`flex items-center gap-3 rounded-full border-2 py-2.5 pl-2.5 pr-4 text-left transition-all duration-300 sm:py-3 sm:pl-3 sm:pr-5 ${
                      isActive
                        ? 'border-forest-700 bg-forest-700 text-white shadow-lg'
                        : 'border-charcoal-200 bg-white text-charcoal-700 hover:border-forest-400 hover:text-forest-800'
                    }`}
                  >
                    <span
                      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors sm:h-11 sm:w-11 ${
                        isActive ? 'bg-gold-500 text-charcoal-900' : 'bg-forest-100 text-forest-700'
                      }`}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-bold leading-tight sm:text-base">{level.short}</span>
                      <span className={`block text-xs font-semibold uppercase tracking-wider ${isActive ? 'text-gold-200' : 'text-charcoal-500'}`}>
                        {level.grades} · {level.ages}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 sm:mt-8">
            <JourneyPanel
              key={activeLevel}
              level={learningLevels[activeLevel]}
              index={activeLevel}
              total={learningLevels.length}
              onPrev={() => setActiveLevel((v) => Math.max(0, v - 1))}
              onNext={() => setActiveLevel((v) => Math.min(learningLevels.length - 1, v + 1))}
            />
          </div>
        </div>
      </section>

      {/* Learning Areas & Subjects - Enhanced */}
      <section className="section bg-white" aria-labelledby="areas-heading">
        <div className="container-site">
          <SectionHeading
            id="areas-heading"
            eyebrow="Learning Areas & Subjects"
            title="A Broad, Balanced Curriculum."
            description="Learning areas and subjects offered across Early Years, Primary and Junior Secondary. Each area develops specific competencies for lifelong success."
            reveal
          />
          <ScrollReveal variant="up" once className="mt-14 sm:mt-20 grid gap-6 lg:grid-cols-3">
            {learningAreas.map((area) => (
              <AreaCard key={area.area} area={area} index={0} />
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Faculty Expertise */}
      <section className="section bg-ivory-100" aria-labelledby="faculty-heading">
        <div className="container-site">
          <SectionHeading
            id="faculty-heading"
            eyebrow="Faculty Expertise"
            title="Guided by Specialists."
            description="Our educators bring deep subject knowledge and CBC implementation experience to every classroom."
            reveal
          />
          <ScrollReveal variant="up" once className="mt-14 sm:mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {facultyHighlights.map((faculty) => (
              <FacultyCard key={faculty.name} faculty={faculty} />
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Assessment & Development */}
      <section className="section bg-white" aria-labelledby="assessment-heading">
        <div className="container-site">
          <SectionHeading
            id="assessment-heading"
            eyebrow="Assessment & Development"
            title="Assessment That Supports Growth."
            description="Ongoing, competency-focused assessment with regular feedback to families. Multiple measures create a complete picture of each learner's journey."
            reveal
          />
          <ScrollReveal variant="up" once className="mt-14 sm:mt-20 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {assessmentInfo.map((item) => (
              <AssessmentCard key={item.title} item={item} />
            ))}
          </ScrollReveal>
          
          {/* Assessment Philosophy */}
          <div className="mt-16 p-8 sm:p-12 rounded-3xl bg-forest-50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-72 h-72 bg-forest-100/50 rounded-full blur-3xl" aria-hidden="true" />
            <div className="relative max-w-3xl">
              <h3 className="text-2xl sm:text-3xl font-semibold text-forest-900 mb-4">Assessment as Learning, Not Just of Learning</h3>
              <p className="text-forest-700 leading-relaxed mb-6">
                We believe assessment should illuminate the path forward. Our teachers use daily observations, learning conversations, and digital portfolios to understand each learner's thinking — not just their answers. This formative approach means support arrives when it matters most: during the learning, not after.
              </p>
              <Link to="/admissions" className="btn-gold inline-flex items-center gap-2">
                See How We Report Progress
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Curriculum Progression — an ascending staircase: the shape IS the message,
          and each step only summarises the stage explored above. */}
      <section className="section relative overflow-hidden bg-forest-950" aria-labelledby="progression-heading">
        <span
          className="pointer-events-none absolute -bottom-10 left-0 select-none font-display text-[13rem] font-semibold italic leading-none text-white/[0.04] sm:text-[17rem]"
          aria-hidden="true"
        >
          Rise
        </span>
        <div className="container-site relative">
          <SectionHeading
            id="progression-heading"
            eyebrow="Curriculum Progression"
            title="A Coherent Path from Play to Purpose."
            description="Each stage builds intentionally on the last. Competencies spiral and deepen — learners revisit concepts with increasing sophistication, step by step."
            tone="dark"
            className="mb-14 lg:mb-20"
            revealVariant="fade"
          />

          <ol className="grid items-end gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {learningLevels.map((level, index) => {
              const Icon = level.icon;
              const offsets = ['lg:mt-24', 'lg:mt-16', 'lg:mt-8', 'lg:mt-0'];
              return (
                <li key={level.name} className={offsets[index]}>
                  <article
                    className={`relative h-full rounded-2xl border p-6 sm:p-7 ${
                      index === learningLevels.length - 1
                        ? 'border-gold-500/60 bg-forest-800'
                        : 'border-white/12 bg-forest-900'
                    }`}
                  >
                    <span className="absolute left-0 top-6 h-10 w-1 rounded-r-full bg-gold-500" aria-hidden="true" />
                    <div className="flex items-start justify-between gap-3 pl-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-gold-500/15 text-gold-300">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span aria-hidden="true" className="font-display text-4xl font-semibold leading-none text-white/20">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>

                    <p className="mt-5 pl-3 text-xs font-bold uppercase tracking-[0.16em] text-gold-300">
                      {level.ages} · {level.grades}
                    </p>
                    <h3 className="mt-2 pl-3 font-display text-xl font-semibold leading-snug text-white">{level.short}</h3>
                    <p className="mt-1 pl-3 font-display text-base italic text-gold-200">{level.stageLabel}</p>
                    <p className="mt-3 pl-3 text-sm leading-relaxed text-white/70">{level.focus}</p>

                    <div className="mt-6 space-y-5 border-t border-white/10 pl-3 pt-5">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-gold-300">Developing</h4>
                        <ul className="mt-3 space-y-2">
                          {level.outcomes.slice(0, 2).map((outcome) => (
                            <li key={outcome} className="flex items-start gap-2 text-sm text-white/85">
                              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                              {outcome}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-gold-300">Applying</h4>
                        <ul className="mt-3 space-y-2">
                          {level.projects.slice(0, 2).map((project) => (
                            <li key={project} className="flex items-start gap-2 text-sm text-white/85">
                              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-gold-400" aria-hidden="true" />
                              {project}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {index < learningLevels.length - 1 && (
                      <ArrowRight
                        className="absolute -right-4 top-10 z-10 hidden h-6 w-6 text-gold-400 lg:block"
                        aria-hidden="true"
                      />
                    )}
                  </article>
                </li>
              );
            })}
          </ol>

          <div className="mt-12" aria-hidden="true">
            <div className="h-1.5 rounded-full bg-gradient-to-r from-forest-400 via-gold-400 to-gold-500" />
            <div className="mt-3 flex items-center justify-between text-xs font-bold uppercase tracking-[0.16em] text-gold-300">
              <span>Age 3 · First sounds</span>
              <span className="hidden sm:inline">Each step builds on the last</span>
              <span>Age 14 · Ready for Senior School</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        eyebrow="Academics"
        title="Explore Admission for Your Child."
        description="Learn about entry requirements and how to join our learning community."
        primary={{ label: 'View Admissions', href: '/admissions' }}
        secondary={{ label: 'Contact Us', href: '/contact' }}
        variant="forest"
      />
    </>
  );
}
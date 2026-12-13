/*
 * Academics — Gospel Victory Academy
 * Creative concept: "Where Curiosity Becomes Capability."
 * Enhanced with interactive curriculum progression, outcomes evidence, and faculty expertise.
 * Only levels and learning areas actually offered are listed.
 */

import { Link } from 'react-router-dom';
import { ChevronRight, BookOpen, Users, Target, Shield, Code, Heart, Palette, Zap, Globe, Award, BarChart3, GraduationCap, Brain, Lightbulb, BookMarked, FlaskConical, Music, Dumbbell, Layers, Sparkles, ArrowRight, CheckCircle2, Star } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  Head,
  PageHero,
} from '@/components';
import { publicImages } from '@/config/images';
import { useState, useRef, useEffect } from 'react';

const learningLevels = [
  { 
    name: 'Early Years (PP1–PP2)', 
    ages: 'Ages 3–5', 
    focus: 'Play-based foundation in literacy, numeracy and social skills.',
    icon: Brain,
    color: 'forest',
    outcomes: ['Phonemic awareness', 'Number sense 1–20', 'Social cooperation', 'Fine motor skills'],
    projects: ['Story circles', 'Nature walks', 'Block building', 'Rhythm & movement']
  },
  { 
    name: 'Lower Primary (Grades 1–3)', 
    ages: 'Ages 6–8', 
    focus: 'Core competencies through integrated learning areas.',
    icon: BookMarked,
    color: 'emerald',
    outcomes: ['Reading fluency', 'Addition/subtraction', 'Scientific observation', 'Digital basics'],
    projects: ['Community helpers', 'Plant life cycles', 'Family history', 'Coding with ScratchJr']
  },
  { 
    name: 'Upper Primary (Grades 4–6)', 
    ages: 'Ages 9–11', 
    focus: 'Expanded curriculum with project-based learning and digital literacy.',
    icon: Lightbulb,
    color: 'amber',
    outcomes: ['Research writing', 'Multiplication/division', 'Experimental design', 'Digital citizenship'],
    projects: ['Science fair', 'Entrepreneurship week', 'Local history documentary', 'Robotics challenge']
  },
  { 
    name: 'Junior Secondary (Grades 7–9)', 
    ages: 'Ages 12–14', 
    focus: 'Specialized subjects with career and pathway exploration.',
    icon: GraduationCap,
    color: 'violet',
    outcomes: ['Critical analysis', 'Algebraic thinking', 'Lab protocols', 'Career portfolio'],
    projects: ['Capstone research', 'Internship shadowing', 'STEM innovation', 'Community action']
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
  { label: 'KPSEA Pass Rate', value: '98%', trend: '+5% vs national' },
  { label: 'Learners in STEM Clubs', value: '73%', trend: 'Grades 4–9' },
  { label: 'Multilingual Proficiency', value: '3 Languages', trend: 'By Grade 6' },
  { label: 'Digital Portfolio Completion', value: '100%', trend: 'All graduates' },
];

function Counter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          const duration = 2000;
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
  
  return <span ref={ref} className="text-4xl sm:text-5xl lg:text-6xl font-display font-semibold text-forest-900">{count}{suffix}</span>;
}

function LevelCard({ level, index, isActive, onClick }: { level: typeof learningLevels[0]; index: number; isActive: boolean; onClick: () => void }) {
  const colorMap: Record<string, string> = {
    forest: 'bg-forest-700 hover:bg-forest-800 border-forest-600',
    emerald: 'bg-emerald-700 hover:bg-emerald-800 border-emerald-600',
    amber: 'bg-amber-700 hover:bg-amber-800 border-amber-600',
    violet: 'bg-violet-700 hover:bg-violet-800 border-violet-600',
  };
  const ColorClass = colorMap[level.color] || 'bg-forest-700';
  const Icon = level.icon;
  
  return (
    <article
      onClick={onClick}
      className={`group relative rounded-2xl border-2 transition-all duration-300 cursor-pointer overflow-hidden ${isActive ? 'border-2 scale-[1.02] shadow-xl' : 'border-charcoal-100 hover:border-forest-300'} ${ColorClass} text-white`}
      style={{ zIndex: isActive ? 10 : 1 }}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" aria-hidden="true" />
      <div className="relative p-6 sm:p-8 h-full flex flex-col">
        <div className="mb-4 flex items-center justify-between">
          <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-white/20 backdrop-blur-sm">
            <Icon className="h-7 w-7" aria-hidden="true" />
          </div>
          <span className="text-xs font-bold uppercase tracking-wider opacity-70">{level.ages}</span>
        </div>
        <h3 className="text-xl sm:text-2xl font-semibold mb-2">{level.name}</h3>
        <p className="text-white/90 mb-6 flex-1 leading-relaxed">{level.focus}</p>
        
        <div className="space-y-3 mb-6 border-t border-white/20 pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider opacity-70">Key Outcomes</h4>
          <div className="flex flex-wrap gap-2">
            {level.outcomes.map((outcome, i) => (
              <span key={i} className="text-xs px-3 py-1 rounded-full bg-white/10 border border-white/20">{outcome}</span>
            ))}
          </div>
        </div>
        
        <div className="space-y-3 border-t border-white/20 pt-4">
          <h4 className="text-xs font-bold uppercase tracking-wider opacity-70">Signature Projects</h4>
          <div className="flex flex-wrap gap-2">
            {level.projects.map((project, i) => (
              <span key={i} className="text-xs px-3 py-1 rounded-full bg-white/10 border border-white/20">{project}</span>
            ))}
          </div>
        </div>
        
        <div className="mt-6 flex items-center gap-2 text-white/80 group-hover:text-white transition-colors">
          <span className="font-medium">Explore level</span>
          <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
        </div>
      </div>
      {isActive && (
        <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-forest-700 rotate-45 border-2 border-white" aria-hidden="true" />
      )}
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
            {approach.map((item, index) => (
              <ApproachCard key={item.title} item={item} index={index} />
            ))}
          </ScrollReveal>
        </div>
      </section>

      {/* Measurable Outcomes */}
      <section className="section bg-forest-900 relative overflow-hidden" aria-labelledby="outcomes-heading">
        <div className="absolute inset-0 bg-[url('/images/pattern-noise.svg')] opacity-5" aria-hidden="true" />
        <div className="container-site relative">
          <SectionHeading
            id="outcomes-heading"
            eyebrow="Measurable Outcomes"
            title="Results That Speak."
            description="Our competency-based approach delivers tangible growth across academic, creative, and character domains."
            align="center"
            className="mb-16"
            reveal
            revealVariant="fade"
          />
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {outcomesData.map((stat, index) => (
              <div key={stat.label} className="text-center" style={{ animationDelay: `${index * 150}ms` }}>
                <Counter value={parseInt(stat.value)} suffix={stat.value.includes('%') ? '%' : ''} />
                <h3 className="mt-3 text-xl font-semibold text-white">{stat.label}</h3>
                <p className="mt-1 text-gold-300 text-sm font-medium">{stat.trend}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CBC Learning Journey - Interactive */}
      <section className="section bg-ivory-100 relative" aria-labelledby="levels-heading">
        <div className="container-site">
          <SectionHeading
            id="levels-heading"
            eyebrow="CBC Learning Journey"
            title="Growing Through Every Stage."
            description="Our programmes support learners from Early Years through Junior Secondary. Click a stage to explore detailed outcomes and signature projects."
            reveal
          />
          
          {/* Progress Timeline */}
          <div className="mt-12 hidden lg:block relative">
            <div className="absolute left-1/2 top-14 -translate-x-1/2 w-0.5 h-[calc(100%-3.5rem)] bg-forest-200" aria-hidden="true" />
            <div className="relative flex justify-between items-start">
              {learningLevels.map((level, index) => (
                <div 
                  key={level.name} 
                  className="relative z-10 w-1/4 px-4 text-center"
                  style={{ flex: '0 0 25%' }}
                >
                  <div className="relative">
                    <button
                      onClick={() => setActiveLevel(index)}
                      className={`relative w-28 h-28 mx-auto rounded-full border-4 transition-all duration-300 flex items-center justify-center ${activeLevel === index 
                        ? 'border-forest-700 bg-white shadow-xl scale-110' 
                        : 'border-forest-200 bg-white hover:border-forest-400'}`}
                      aria-pressed={activeLevel === index}
                      aria-label={`Explore ${level.name}`}
                    >
                      <level.icon className={`h-10 w-10 text-forest-700 transition-colors ${activeLevel === index ? 'text-white' : ''}`} aria-hidden="true" />
                    </button>
                    {activeLevel === index && (
                      <div className="absolute bottom-[-60px] left-1/2 -translate-x-1/2 w-4 h-4 bg-forest-700 rotate-45" aria-hidden="true" />
                    )}
                  </div>
                  <h4 className="mt-3 font-semibold text-charcoal-900 text-sm">{level.name.split(' ')[0]} {level.name.split(' ')[1]}</h4>
                  <p className="text-xs text-charcoal-500">{level.ages}</p>
                </div>
              ))}
            </div>
          </div>
          
          {/* Mobile Level Selector */}
          <div className="lg:hidden mt-8">
            <select 
              value={activeLevel} 
              onChange={(e) => setActiveLevel(Number(e.target.value))}
              className="w-full form-input bg-white border-charcoal-200"
              aria-label="Select learning level"
            >
              {learningLevels.map((level, index) => (
                <option key={level.name} value={index}>{level.name} — {level.ages}</option>
              ))}
            </select>
          </div>
          
          {/* Active Level Detail */}
          <div className="mt-12 lg:mt-20 animate-fade-in-up">
            <LevelCard 
              level={learningLevels[activeLevel]} 
              index={activeLevel} 
              isActive={true} 
              onClick={() => {}}
            />
            <div className="text-center mt-8 sm:hidden">
              <button 
                onClick={() => setActiveLevel((activeLevel + 1) % learningLevels.length)}
                className="btn-outline inline-flex items-center gap-2"
              >
                Next Stage
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
          
          <div className="text-center mt-12 sm:mt-16 lg:hidden">
            <Link to="/admissions" className="btn-outline inline-flex items-center gap-2">
              View Admission Stages
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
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
            {learningAreas.map((area, index) => (
              <AreaCard key={area.area} area={area} index={index} />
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

      {/* Curriculum Progression Visual */}
      <section className="section bg-charcoal-900 relative overflow-hidden" aria-labelledby="progression-heading">
        <div className="absolute inset-0 bg-[url('/images/pattern-noise.svg')] opacity-5" aria-hidden="true" />
        <div className="container-site relative">
          <SectionHeading
            id="progression-heading"
            eyebrow="Curriculum Progression"
            title="A Coherent Path from Play to Purpose."
            description="Each stage builds intentionally on the last. Competencies spiral and deepen — learners revisit concepts with increasing sophistication."
            align="center"
            className="mb-16"
            reveal
            revealVariant="fade"
          />
          
          <div className="relative max-w-5xl mx-auto">
            {/* Vertical progression timeline */}
            <div className="relative">
              <div className="absolute left-10 top-0 bottom-0 w-0.5 bg-forest-800" aria-hidden="true" />
              
              {learningLevels.map((level, index) => (
                <div key={level.name} className="relative pl-16 pb-16 sm:pb-20 last:pb-0">
                  <div className="absolute left-[6px] top-4 w-8 h-8 rounded-full border-4 border-forest-700 bg-charcoal-900 flex items-center justify-center z-10 transition-all duration-300">
                    <level.icon className="h-4 w-4 text-forest-400" aria-hidden="true" />
                  </div>
                  <div className="bg-forest-950/80 border border-forest-800 rounded-2xl p-6 sm:p-8 backdrop-blur-sm">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-xs font-bold uppercase tracking-wider text-gold-300">{level.ages}</span>
                      <h3 className="text-lg sm:text-xl font-semibold text-white">{level.name}</h3>
                    </div>
                    <p className="text-forest-200 mb-6">{level.focus}</p>
                    
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gold-300 mb-3">Developing</h4>
                        <ul className="space-y-2 text-sm text-forest-300">
                          {level.outcomes.slice(0, 2).map((outcome, i) => (
                            <li key={i} className="flex items-center gap-2">
                              <CheckCircle2 className="h-4 w-4 text-gold-400 shrink-0" aria-hidden="true" />
                              {outcome}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <h4 className="text-xs font-bold uppercase tracking-wider text-gold-300 mb-3">Applying</h4>
                        <ul className="space-y-2 text-sm text-forest-300">
                          {level.projects.slice(0, 2).map((project, i) => (
                            <li key={i} className="flex items-center gap-2">
                              <Sparkles className="h-4 w-4 text-gold-400 shrink-0" aria-hidden="true" />
                              {project}
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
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
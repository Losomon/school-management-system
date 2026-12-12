/*
 * Academics — Gospel Victory Academy
 * Creative concept: "Where Curiosity Becomes Capability."
 * Only levels and learning areas actually offered are listed.
 */

import { Link } from 'react-router-dom';
import { ChevronRight, BookOpen, Users, Target, Shield, Code, Heart, Palette, Zap, Globe } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  Head,
  PageHero,
} from '@/components';
import { publicImages } from '@/config/images';

const learningLevels = [
  { name: 'Early Years (PP1–PP2)', ages: 'Ages 3–5', focus: 'Play-based foundation in literacy, numeracy and social skills.' },
  { name: 'Lower Primary (Grades 1–3)', ages: 'Ages 6–8', focus: 'Core competencies through integrated learning areas.' },
  { name: 'Upper Primary (Grades 4–6)', ages: 'Ages 9–11', focus: 'Expanded curriculum with project-based learning and digital literacy.' },
  { name: 'Junior Secondary (Grades 7–9)', ages: 'Ages 12–14', focus: 'Specialized subjects with career and pathway exploration.' },
];

const learningAreas = [
  { area: 'Languages', subjects: ['English', 'Kiswahili', 'Indigenous Language'] },
  { area: 'Mathematics', subjects: ['Mathematics'] },
  { area: 'Science & Technology', subjects: ['Science', 'Agriculture', 'Home Science', 'Computer Studies'] },
  { area: 'Social Studies', subjects: ['Social Studies', 'Religious Education'] },
  { area: 'Creative Arts', subjects: ['Art & Craft', 'Music', 'Physical Education'] },
];

const approach = [
  { title: 'Inquiry-Based Learning', icon: BookOpen, description: 'Learners explore questions and construct knowledge through guided discovery.' },
  { title: 'Collaborative Projects', icon: Users, description: 'Group projects develop teamwork, communication and leadership.' },
  { title: 'Formative Assessment', icon: Target, description: 'Continuous assessment for learning with timely feedback.' },
  { title: 'Differentiated Instruction', icon: Shield, description: 'Teaching adapted to diverse learning styles, paces and needs.' },
  { title: 'Digital Integration', icon: Code, description: 'Technology embedded across the curriculum.' },
  { title: 'Values Integration', icon: Heart, description: 'Ethical decision-making and social responsibility woven into every learning area.' },
];

const assessmentInfo = [
  { title: 'Classroom Assessment', description: 'Ongoing teacher observation, quizzes, projects and portfolio evidence.' },
  { title: 'School-Based Assessment (SBA)', description: 'Standardized termly assessments aligned to CBC learning outcomes.' },
  { title: 'National Assessment (KNEC)', description: 'KPSEA and KJSEA assessments at the relevant grade levels.' },
  { title: 'Competency Reporting', description: 'Termly reports with narrative feedback on learner progress.' },
];

export function Academics() {
  const areaIcons: Record<string, typeof BookOpen> = {
    'Languages': BookOpen,
    'Mathematics': Globe,
    'Science & Technology': Zap,
    'Social Studies': BookOpen,
    'Creative Arts': Palette,
  };

  return (
    <>
      <Head
        title="Academics"
        description="Academics at Gospel Victory Academy — CBC learning levels, subjects, and teaching approach."
        path="/academics"
        image={publicImages.classroom}
      />
      <PageHero
        id="academics-heading"
        eyebrow="Academics"
        title={<>Learning today. <span className="italic text-gold-300">Shaping tomorrow.</span></>}
        description="A competency-based education that develops knowledge, character and individual potential — where curiosity becomes capability."
        image={publicImages.classroom}
        imageId="photo-1509062522246-3755977927d7"
        alt="Illustrative stock photo of learners engaged in a classroom"
        primary={{ label: 'Enquire About Admission', href: '/admissions' }}
        secondary={{ label: 'Arrange a Visit', href: '/contact' }}
      />

      {/* Educational approach */}
      <section className="section bg-white" aria-labelledby="approach-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Educational Approach"
            title="Where Curiosity Becomes Capability."
            description="Evidence-based practices that develop deep understanding and lifelong learning skills."
            reveal
          />
          <ScrollReveal variant="up" once className="mt-16 sm:mt-20 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {approach.map((item) => {
              const Icon = item.icon;
              return (
                <article key={item.title} className="feature-card">
                  <div className="feature-icon" aria-hidden="true"><Icon className="h-6 w-6" /></div>
                  <h3 className="feature-title">{item.title}</h3>
                  <p className="feature-text">{item.description}</p>
                </article>
              );
            })}
          </ScrollReveal>
        </div>
      </section>

      {/* Learning levels / journey */}
      <section className="section bg-ivory-100" aria-labelledby="levels-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="CBC Learning Journey"
            title="Growing Through Every Stage."
            description="Our programmes support learners from Early Years through Junior Secondary."
            reveal
          />
          <div className="relative mt-16 sm:mt-20">
            <div className="absolute inset-0 h-0.5 bg-charcoal-100" aria-hidden="true" />
            <div className="relative grid gap-8 sm:grid-cols-2 lg:grid-cols-4 items-start">
              {learningLevels.map((level) => (
                <div key={level.name} className="text-center sm:text-left">
                  <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-forest-700 text-white text-xl font-bold mx-auto sm:mx-0 mb-4">
                    {level.name.charAt(0)}
                  </div>
                  <h3 className="text-lg font-semibold text-charcoal-900">{level.name}</h3>
                  <p className="mt-1 text-sm text-charcoal-600">{level.ages}</p>
                  <p className="mt-2 text-sm text-charcoal-600">{level.focus}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="text-center mt-12 sm:mt-16">
            <Link to="/admissions" className="btn-outline inline-flex items-center gap-2">
              View Admission Stages
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* Learning areas & subjects */}
      <section className="section bg-white" aria-labelledby="areas-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Learning Areas & Subjects"
            title="A Broad, Balanced Curriculum."
            description="Learning areas and subjects offered across Early Years, Primary and Junior Secondary."
            reveal
          />
          <div className="grid gap-6 mt-14 sm:mt-20 lg:grid-cols-3">
            {learningAreas.map((area) => {
              const Icon = areaIcons[area.area] ?? BookOpen;
              return (
                <article key={area.area} className="site-card">
                  <div className="p-6">
                    <div className="feature-icon mb-3" aria-hidden="true"><Icon className="h-6 w-6" /></div>
                    <h3 className="feature-title">{area.area}</h3>
                    <ul className="mt-3 space-y-2 text-sm text-charcoal-600">
                      {area.subjects.map((subject) => (
                        <li key={subject} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-forest-700" aria-hidden="true" />
                          {subject}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Assessment */}
      <section className="section bg-ivory-100" aria-labelledby="assessment-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Assessment & Development"
            title="Assessment That Supports Growth."
            description="Ongoing, competency-focused assessment with regular feedback to families."
            reveal
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mt-14 sm:mt-20">
            {assessmentInfo.map((item) => (
              <article key={item.title} className="feature-card">
                <h3 className="feature-title">{item.title}</h3>
                <p className="feature-text">{item.description}</p>
              </article>
            ))}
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
      />
    </>
  );
}


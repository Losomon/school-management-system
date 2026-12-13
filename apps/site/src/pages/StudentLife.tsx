/*
 * Student Life — Gospel Victory Academy
 * Creative concept: "Growing Beyond the Classroom."
 * Visual documentary — authentic photographs, no unverified activity claims.
 */

import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import {
  SectionHeading,
  CTASection,
  MasonryGallery,
  Head,
  PageHero,
} from '@/components';
import { publicImages } from '@/config/images';
import { galleryImages } from '@/content/site';

const lifeMoments = [
  {
    title: 'Everyday Learning',
    description: 'Classrooms where learners are known by name and encouraged to ask questions.',
    image: publicImages.classroom,
  },
  {
    title: 'Sports & Physical Activity',
    description: 'Play and movement that build teamwork, confidence and wellbeing.',
    image: publicImages.sports,
  },
  {
    title: 'Creative Arts',
    description: 'Art, music and drama that give every learner a voice.',
    image: publicImages.arts,
  },
  {
    title: 'Teamwork & Collaboration',
    description: 'Group projects and shared goals that develop communication and leadership.',
    image: publicImages.students,
  },
  {
    title: 'School Events',
    description: 'Assemblies, celebrations and community gatherings through the year.',
    image: publicImages.campusLife,
  },
  {
    title: 'Learner Achievements',
    description: 'Progress celebrated at every stage of the CBC learning journey.',
    image: publicImages.graduation,
  },
];

export function StudentLife() {
  return (
    <>
      <Head
        title="Student Life"
        description="Student life at Gospel Victory Academy — activities, facilities, and community."
        path="/student-life"
        image={publicImages.campusLife}
      />
      <PageHero
        id="studentlife-heading"
        eyebrow="Student Life"
        title={<>Growing beyond <span className="italic text-gold-300">the classroom.</span></>}
        description="From lessons to play, creativity to community — every part of the school day helps learners discover who they are and what they can become."
        image={publicImages.campusLife}
        alt="Learners taking part in school life at Gospel Victory Academy"
        primary={{ label: 'Enquire About Admission', href: '/admissions' }}
        secondary={{ label: 'View Gallery', href: '/gallery' }}
      />

      {/* Everyday learning / moments grid */}
      <section className="section bg-white" aria-labelledby="moments-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Student Life"
            title="Every Day Is an Opportunity to Discover."
            description="Real learner experiences at Gospel Victory Academy."
            reveal
          />
          <div className="grid gap-8 lg:grid-cols-3 mt-16 sm:mt-20">
            {lifeMoments.map((moment) => (
              <article key={moment.title} className="group relative rounded-2xl overflow-hidden" tabIndex={0}>
                <img
                  src={moment.image}
                  alt={`${moment.title} at Gospel Victory Academy`}
                  className="h-64 sm:h-80 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  loading="lazy"
                  width="800"
                  height="600"
                  decoding="async"
                />
                {/* Title + description are always visible (touch/keyboard safe); hover only zooms the photo. */}
                <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/75 via-black/25 to-transparent p-6 sm:p-8">
                  <div>
                    <h3 className="text-xl font-semibold text-white">{moment.title}</h3>
                    <p className="mt-1 text-sm text-gold-100">{moment.description}</p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section className="section bg-ivory-100" aria-labelledby="gallery-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Student Life Gallery"
            title="Moments From the School Day."
            description="A preview of school life at the academy — eight of our thirteen photographs. Academy-approved photography can replace these images."
            reveal
          />
          <MasonryGallery images={galleryImages.slice(0, 8)} className="mt-10 sm:mt-14" />
          <div className="mt-10 flex flex-col items-center justify-between gap-4 text-center sm:mt-12 sm:flex-row sm:text-left">
            <p className="text-sm font-medium text-charcoal-600">
              Showing 8 of 13 photographs from the full gallery.
            </p>
            <Link to="/gallery" className="btn-outline inline-flex items-center gap-2">
              View Full Gallery
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        eyebrow="Student Life"
        title="Come and See the School in Action."
        description="Arrange a visit and experience Gospel Victory Academy for yourself."
        primary={{ label: 'Arrange a School Visit', href: '/contact' }}
        secondary={{ label: 'Admissions Enquiry', href: '/admissions' }}
        variant="charcoal"
      />
    </>
  );
}


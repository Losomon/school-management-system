/*
 * Gospel Victory Academy — site content
 *
 * CONTENT INTEGRITY NOTES:
 * - Items marked [VERIFY] must be confirmed by the school before publication.
 * - Verified contact channels, dates and policies must be supplied by the
 *   school before they are displayed.
 * - Temporary imagery (Unsplash) reflects Kenyan school environments and MUST be
 *   replaced with authorised Gospel Victory Academy photography before go-live.
 * - No learner names appear with photos (gallery consent rule).
 */

import type { GalleryImage } from '@/components/MasonryGallery';
import { publicImages } from '../config/images';

export const siteInfo = {
  name: 'Gospel Victory Academy',
  tagline: 'Every Child. Every Possibility. Every Future.',
  description:
    'A community-focused CBC school in Mathare, Nairobi, founded by Pastor Jennifer Jomo. ' +
    'Building knowledge, nurturing character and creating opportunities for every learner.',
  address: 'Mathare, Nairobi, Kenya',
  founder: 'Pastor Jennifer Jomo',
};

export const homePillars = [
  {
    title: 'Academic Development',
    description:
      'Strong foundations in literacy, numeracy and all CBC learning areas through engaging, age-appropriate instruction.',
    icon: 'BookOpen',
  },
  {
    title: 'Creativity & Innovation',
    description:
      'Curiosity, exploration and problem-solving through arts, music, drama and project-based learning.',
    icon: 'Palette',
  },
  {
    title: 'Character Development',
    description:
      'Responsibility, respect, integrity and compassion — values that guide learners throughout life.',
    icon: 'Shield',
  },
  {
    title: 'Community & Collaboration',
    description:
      'Teamwork, communication and positive relationships with peers, teachers and families.',
    icon: 'Users',
  },
];

export const homePathways = [
  {
    number: '1',
    title: 'Early Years Education',
    description: 'Foundational learning through play, discovery and development (PP1–PP2).',
  },
  {
    number: '2',
    title: 'Primary Education',
    description: 'Academic foundations, essential competencies and life skills (Grades 1–6).',
  },
  {
    number: '3',
    title: 'Junior School',
    description: 'Independence, practical knowledge and future pathways (Grades 7–9).',
  },
];

export interface NewsStory {
  slug: string;
  title: string;
  category: string;
  date: string;
  excerpt: string;
  image: string;
  content: string;
}

// Keep the public feed empty until academy-approved stories are available.
export const newsItems: NewsStory[] = [];

// Stock images are editorial stand-ins, not photographs of Gospel Victory Academy.
export const galleryImages: GalleryImage[] = [
  { id: 'g1', src: publicImages.classroom, alt: 'Illustrative stock photo of a classroom learning activity', caption: 'A day of discovery', category: 'Learning', size: 'large' },
  { id: 'g2', src: publicImages.sports, alt: 'Illustrative stock photo of children taking part in sport', caption: 'Movement and play', category: 'Sport & play', size: 'medium' },
  { id: 'g3', src: publicImages.arts, alt: 'Illustrative stock photo of a creative arts performance', caption: 'Creative expression', category: 'Arts & culture', size: 'small' },
  { id: 'g4', src: publicImages.students, alt: 'Illustrative stock photo of students learning together', caption: 'Learning together', category: 'Learning', size: 'medium' },
  { id: 'g5', src: publicImages.cultural, alt: 'Illustrative stock photo of a group sharing an outdoor activity', caption: 'A sense of belonging', category: 'Community', size: 'small' },
  { id: 'g6', src: publicImages.library, alt: 'Illustrative stock photo of books and reading', caption: 'Time to read', category: 'Learning', size: 'medium' },
  { id: 'g7', src: publicImages.music, alt: 'Illustrative stock photo of a music performance', caption: 'Finding a rhythm', category: 'Arts & culture', size: 'medium' },
  { id: 'g8', src: publicImages.science, alt: 'Illustrative stock photo of a practical science activity', caption: 'Questions become discoveries', category: 'Learning', size: 'medium' },
];

export const admissionsFaqs = [
  {
    question: 'Which learning stages does the academy offer?',
    answer: 'The academy describes its learning journey as Early Years (PP1–PP2), Primary (Grades 1–6) and Junior School (Grades 7–9). Ask the school to confirm current class availability.',
  },
  {
    question: 'How do I start the admissions process?',
    answer: 'Send an enquiry using the form on this page. The academy can explain its current process and what information is needed.',
  },
  {
    question: 'Can I arrange a school visit?',
    answer: 'Use the contact form to ask about a visit. The school can confirm available times and provide directions.',
  },
  {
    question: 'What documents or fees should I prepare?',
    answer: 'Requirements and fees have not been published here because they need confirmation from the academy. Ask the school for the current details before preparing or sending documents.',
  },
];

// [VERIFY] About content pending school confirmation.
export const aboutContent = {
  values: [
    { title: 'Compassion', description: 'Treating others with kindness and understanding.' },
    { title: 'Integrity', description: 'Doing what is right and being accountable.' },
    { title: 'Excellence', description: 'Striving for continuous improvement.' },
    { title: 'Unity', description: 'Building a supportive learning community.' },
    { title: 'Curiosity', description: 'Encouraging exploration and discovery.' },
    { title: 'Responsibility', description: 'Developing accountable and thoughtful learners.' },
  ],
  philosophy: [
    'Competency-Based Curriculum (CBC) implemented across all offered grades.',
    'Learner-centred education that respects individual pace and style.',
    'Practical and experiential learning through projects and real-world connections.',
    'Creativity and critical thinking integrated into daily lessons.',
    'Character development woven into every subject and interaction.',
  ],
};

export const safeguardingContent = {
  commitment: 'Every learner deserves to be treated with dignity and to feel safe while learning.',
  reporting:
    'The academy’s designated safeguarding contact and approved reporting procedures have not yet been provided for publication. Ask the school for its official reporting channel; do not include sensitive details in the general enquiry form.',
  note: 'This page needs review against the academy’s approved safeguarding policy before publication.',
};

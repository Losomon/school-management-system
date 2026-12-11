/*
 * Gospel Victory Academy — site content
 *
 * CONTENT INTEGRITY NOTES:
 * - Items marked [VERIFY] must be confirmed by the school before publication.
 * - Statistics, contact details, dates and policies are placeholders until the
 *   school supplies approved figures.
 * - Temporary imagery (Unsplash) reflects Kenyan school environments and MUST be
 *   replaced with authorised Gospel Victory Academy photography before go-live.
 * - No learner names appear with photos (gallery consent rule).
 */

import type { GalleryImage } from '@/components/MasonryGallery';

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;
export const siteInfo = {
  name: 'Gospel Victory Academy',
  tagline: 'Every Child. Every Possibility. Every Future.',
  description:
    'A community-focused CBC school in Mathare, Nairobi, founded by Pastor Jennifer Jomo. ' +
    'Building knowledge, nurturing character and creating opportunities for every learner.',
  // [VERIFY] Contact details pending school confirmation.
  address: 'Mathare, Nairobi, Kenya',
  phone: '+254 700 000 000',
  email: 'info@gospelvictory.ac.ke',
  officeHours: 'Monday – Friday: 7:30 AM – 4:30 PM · Saturday: 8:00 AM – 12:00 PM · Sunday: Closed',
  // [VERIFY] Founding year pending school records.
  founded: 2015,
  founder: 'Pastor Jennifer Jomo',
  domain: 'https://gospelvictory.ac.ke',
};

// [VERIFY] Statistics pending school confirmation. Marked as placeholders.
export const homeStats = [
  { value: '200+', label: 'Learners', note: '[VERIFY]' },
  { value: '15+', label: 'Teachers', note: '[VERIFY]' },
  { value: '3', label: 'Learning Stages', note: 'PP1–PP2, Grades 1–6, Grades 7–9' },
  { value: '10+', label: 'Years in Mathare', note: '[VERIFY]' },
];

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

// [VERIFY] News articles are placeholders — replace with real school announcements.
export const newsItems = [
  {
    slug: 'welcome-to-the-new-academic-year',
    title: 'Welcome to the New Academic Year',
    category: 'Announcement',
    date: '13 Jan 2026',
    excerpt: 'We welcome learners back for a new term of discovery, growth and achievement at Gospel Victory Academy.',
    image: unsplash('photo-1509062522246-3755977927d7'),
    content: '<p>[VERIFY] Replace with the school’s approved announcement text.</p>',
  },
  {
    slug: 'cbc-learning-showcase',
    title: 'CBC Learning Showcase',
    category: 'Event',
    date: '5 Feb 2026',
    excerpt: 'Learners present their project work across science, creative arts and technology.',
    image: unsplash('photo-1523240795612-9a054b0db644'),
    content: '<p>[VERIFY] Replace with the school’s approved event text.</p>',
  },
  {
    slug: 'community-clean-up-day',
    title: 'Community Clean-Up Day',
    category: 'Community',
    date: '14 Feb 2026',
    excerpt: 'Learners, parents and teachers join the Mathare community clean-up initiative.',
    image: unsplash('photo-1577896851231-70ef18881754'),
    content: '<p>[VERIFY] Replace with the school’s approved community story.</p>',
  },
];

// Temporary imagery reflecting Kenyan school environments — MUST be replaced with academy photos.
export const galleryImages: GalleryImage[] = [
  { id: 'g1', src: unsplash('photo-1509062522246-3755977927d7'), alt: 'Learners engaged in a classroom activity', caption: 'Classroom learning', category: 'Classroom activities', size: 'large' },
  { id: 'g2', src: unsplash('photo-1461896836934-ffe607ba8211'), alt: 'Children taking part in sports and physical activity', caption: 'Sports and recreation', category: 'Student experiences', size: 'medium' },
  { id: 'g3', src: unsplash('photo-1516280440614-37939bbacd81'), alt: 'Learners in a creative arts session', caption: 'Creative arts and expression', category: 'Creative learning', size: 'small' },
  { id: 'g4', src: unsplash('photo-1523240795612-9a054b0db644'), alt: 'Teacher supporting a small group of learners', caption: 'Teacher and learners', category: 'Classroom activities', size: 'medium' },
  { id: 'g5', src: unsplash('photo-1577896851231-70ef18881754'), alt: 'School community event with parents and learners', caption: 'School event', category: 'School events', size: 'small' },
  { id: 'g6', src: unsplash('photo-1524995997946-a1c2e315a42f'), alt: 'Learners reading in the school library', caption: 'Reading in the library', category: 'Learning resources', size: 'medium' },
  { id: 'g7', src: unsplash('photo-1507838153414-b4b713384a76'), alt: 'Music class with learners', caption: 'Music and creative expression', category: 'Creative learning', size: 'medium' },
  { id: 'g8', src: unsplash('photo-1532094349884-543bc11b234d'), alt: 'Science activity with learners', caption: 'Practical science learning', category: 'Classroom activities', size: 'medium' },
];

export const admissionsStages = [
  { level: 'Early Years (PP1–PP2)', ages: 'Ages 4–5', assessment: 'Play-based observation & parent interview' },
  { level: 'Lower Primary (Grades 1–3)', ages: 'Ages 6–8', assessment: 'Literacy/numeracy screening & interview' },
  { level: 'Upper Primary (Grades 4–6)', ages: 'Ages 9–11', assessment: 'CBC competency assessment & interview' },
  { level: 'Junior Secondary (Grades 7–9)', ages: 'Ages 12–14', assessment: 'Subject assessments & interview' },
];

// [VERIFY] Admissions process steps pending confirmation of actual procedures.
export const admissionsProcess = [
  { step: '1', title: 'Make an enquiry', description: 'Contact the academy to express interest and request information.' },
  { step: '2', title: 'Receive admissions guidance', description: 'The school shares available classes, requirements and next steps.' },
  { step: '3', title: 'Arrange a school visit', description: 'Visit the campus where available and meet the admissions team.' },
  { step: '4', title: 'Submit application information', description: 'Provide learner details and required documents for review.' },
  { step: '5', title: 'Receive confirmation', description: 'The school confirms the outcome and next enrolment steps.' },
];

// [VERIFY] Required documents pending school confirmation.
export const admissionsDocuments = [
  'Completed enrolment enquiry form',
  'Copy of learner\'s birth certificate',
  'Previous school report or transfer document (where applicable)',
  'Passport-size photograph of the learner',
  'Parent or guardian ID copy',
];

// [VERIFY] FAQ answers pending school confirmation.
export const admissionsFaqs = [
  {
    q: 'What classes are accepting applications?',
    a: 'Gospel Victory Academy offers Early Years (PP1–PP2), Lower Primary (Grades 1–3), Upper Primary (Grades 4–6) and Junior Secondary (Grades 7–9). Please contact the office to confirm current availability.',
  },
  {
    q: 'How do I start the admissions process?',
    a: 'Complete the admissions enquiry form on this page or contact the school by phone or email. We will guide you through the next steps.',
  },
  {
    q: 'Can I arrange a school visit?',
    a: 'Yes. Contact the academy to arrange a visit where available and meet the admissions team.',
  },
  {
    q: 'What documents are required?',
    a: 'A birth certificate, previous school records where applicable, a passport-size photo and a guardian ID. Full details are shared during the enquiry.',
  },
  {
    q: 'Is there an application fee?',
    a: 'Please contact the academy to confirm whether an application fee applies and the current amount.',
  },
];

// [VERIFY] About content pending school confirmation.
export const aboutContent = {
  vision: {
    title: 'Our Vision',
    text: 'To nurture confident, capable and responsible learners prepared to contribute positively to society — equipped with knowledge, character and the belief that they can shape their own future.',
    note: '[VERIFY] Draft wording pending school approval.',
  },
  mission: {
    title: 'Our Mission',
    text: 'To provide meaningful, inclusive and quality education that develops knowledge, character and individual potential — through the Competency-Based Curriculum, dedicated teachers, and a learning environment where every child is seen, valued and supported.',
    note: '[VERIFY] Draft wording pending school approval.',
  },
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

// [VERIFY] Safeguarding content pending approved school documentation.
export const safeguardingContent = {
  commitment:
    'Gospel Victory Academy is committed to the safety, wellbeing and protection of every learner. We believe every child deserves to feel safe, respected and valued.',
  reporting:
    'Any concerns about a learner\'s safety or wellbeing should be reported to the school office immediately. The school will follow its child protection procedures and appropriate contact channels.',
  note: '[VERIFY] Replace with the school’s approved safeguarding policy, designated officer and procedures before publication.',
};

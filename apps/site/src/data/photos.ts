/**
 * PHOTOGRAPHY SLOTS. Every image on the site is a named slot. To replace a temporary placeholder with a real photo,
 * drop a file named `<slot id>.jpg` (or .jpeg .png .webp .avif) into `src/assets/photos/` and rebuild.
 * No code changes needed. Only use photos the school owns, and only identifiable children with guardian consent.
 *
 * `alt` is used once the real photo is present; write it to describe what is actually in the picture.
 * `needed` tells the school what to photograph.
 */
export interface Slot {
  alt: string;
  needed: string;
  /** width / height */
  ratio: number;
}

const s = (needed: string, alt: string, ratio = 4 / 3): Slot => ({ needed, alt, ratio });

const GALLERY_NUMBERS = [
  '01',
  '02',
  '03',
  '04',
  '05',
  '06',
  '07',
  '08',
  '09',
  '10',
  '11',
  '12',
] as const;
type GalleryId = `gallery-${(typeof GALLERY_NUMBERS)[number]}`;
const gallerySlots = Object.fromEntries(
  GALLERY_NUMBERS.map((n, i) => [
    `gallery-${n}`,
    s(
      'Gallery photograph (see gallery categories)',
      'A photograph from school life at Gospel Victory Academy',
      [4 / 5, 3 / 2, 1, 4 / 3][i % 4]!,
    ),
  ]),
) as Record<GalleryId, Slot>;

export const SLOTS = {
  'hero-home': s(
    'Wide, bright photo of learners in the school compound or a classroom (landscape, ≥ 2400 px wide)',
    'Learners of Gospel Victory Academy at school',
    16 / 10,
  ),
  'intro-home': s(
    'Learners and a teacher working together in class (portrait or square)',
    'A teacher and learners in a Gospel Victory Academy classroom',
    4 / 5,
  ),
  'life-1': s('Learners in a lesson', 'Learners taking part in a lesson', 4 / 5),
  'life-2': s('Learners at play or in sport', 'Learners playing together at school', 1),
  'life-3': s('Creative work: art, music or drama', 'Learners enjoying a creative activity', 4 / 3),
  'life-4': s('A school event or celebration', 'A celebration at Gospel Victory Academy', 3 / 2),
  'founder-portrait': s(
    'Portrait of Pastor Jennifer Jomo (approved by her)',
    'Pastor Jennifer Jomo, founder of Gospel Victory Academy',
    4 / 5,
  ),
  'leadership-team': s(
    'Group photo of the school leadership team',
    'The leadership team of Gospel Victory Academy',
    3 / 2,
  ),
  'community-1': s(
    'Parents and learners together at a school gathering',
    'Parents and learners at a school gathering',
    3 / 2,
  ),
  'community-2': s('The school in its neighbourhood', 'The school community in Mathare', 4 / 5),
  'about-hero': s(
    'The school building or compound, welcoming and well lit',
    'Gospel Victory Academy school compound',
    16 / 9,
  ),
  'about-story': s(
    'An early photo of the school, or the founder with learners',
    'An early moment in the story of Gospel Victory Academy',
    4 / 5,
  ),
  'academics-hero': s(
    'Learners working on a practical or group task',
    'Learners working together on a task',
    16 / 9,
  ),
  'academics-practical': s(
    'Hands-on learning: science, farming, craft or ICT',
    'Learners doing a hands-on activity',
    3 / 2,
  ),
  'academics-teachers': s(
    'Teachers planning or teaching',
    'Teachers at Gospel Victory Academy',
    3 / 2,
  ),
  'admissions-hero': s(
    'A welcoming parent-and-child photo at the school gate or office',
    'A parent and child visiting the school',
    16 / 9,
  ),
  'student-life-hero': s(
    'Learners laughing together outdoors',
    'Learners enjoying time together at school',
    16 / 9,
  ),
  sports: s('Learners in sport or physical education', 'Learners taking part in sport', 3 / 2),
  arts: s(
    'Learners painting, singing, dancing or acting',
    'Learners in a creative arts activity',
    4 / 5,
  ),
  teamwork: s(
    'Learners collaborating on a group project',
    'Learners collaborating on a group project',
    3 / 2,
  ),
  events: s(
    'A school event: sports day, open day, graduation, assembly',
    'A school event at Gospel Victory Academy',
    3 / 2,
  ),
  'facilities-hero': s(
    'A confirmed learning space with natural light',
    'A learning space at Gospel Victory Academy',
    16 / 9,
  ),
  classrooms: s(
    'A classroom with learners or ready for a lesson',
    'A classroom at Gospel Victory Academy',
    3 / 2,
  ),
  library: s('Library or reading corner (only if the school has one)', 'The school library', 3 / 2),
  'ict-science': s(
    'ICT or science area (only if the school has one)',
    'The ICT or science area',
    3 / 2,
  ),
  'play-area': s('Sports field or play area', 'The play area at Gospel Victory Academy', 3 / 2),
  'news-default': s(
    'A general school photo used when an article has no image',
    'Gospel Victory Academy',
    3 / 2,
  ),
  'gallery-hero': s(
    'Striking photo of school life',
    'School life at Gospel Victory Academy',
    16 / 9,
  ),
  'contact-hero': s(
    'The school entrance or signboard',
    'The entrance of Gospel Victory Academy',
    16 / 9,
  ),
  'safeguarding-hero': s(
    'A calm, caring moment between a teacher and a learner',
    'A teacher caring for a learner',
    16 / 9,
  ),
  'news-hero': s(
    'A moment from a recent school event',
    'A recent event at Gospel Victory Academy',
    16 / 9,
  ),
  'cta-visit': s(
    'Welcoming photo of the school gate with learners',
    'The school gate at Gospel Victory Academy',
    3 / 2,
  ),
  ...gallerySlots,
} satisfies Record<string, Slot>;

export type SlotId = keyof typeof SLOTS;

/**
 * REVIEW IMAGES found online. Source: https://kcefund.org/schools/gospel-victory-academy/ (Kijabe Children's Education Fund,
 * a partner of the academy). They are real photos of the academy's kindergarten graduation.
 *
 * NOT CLEARED FOR PUBLICATION. Before launch the school must (1) confirm it may use them (KCEF/photographer permission),
 * (2) hold guardian consent for every identifiable child, then (3) DOWNLOAD the files into src/assets/photos/<slot>.jpg.
 * Until a local file exists these are shown only in review mode (PUBLIC_SHOW_SAMPLE_CONTENT=true) and are never hotlinked
 * in a production build. Remove `src/data/photos.ts → CANDIDATES` entries once real files are in place.
 */
export interface Candidate {
  url: string;
  alt: string;
  credit: string;
}
const KCEF = 'https://kcefund.org/wp-content/uploads/2022/06/';
const c = (n: number, alt: string): Candidate => ({
  url: `${KCEF}kindergarten-graduation${n}.jpeg`,
  alt,
  credit: "Photo via Kijabe Children's Education Fund (rights to be confirmed)",
});

export const CANDIDATES: Partial<Record<SlotId, Candidate>> = {
  'hero-home': c(1, 'Kindergarten graduation ceremony at Gospel Victory Academy'),
  'life-4': c(2, 'Kindergarten learners in caps and gowns at their graduation'),
  events: c(3, 'Kindergarten graduation at Gospel Victory Academy'),
  'gallery-03': c(4, 'Graduating learners holding their diplomas'),
  'gallery-08': c(5, 'Kindergarten graduates celebrating together'),
  'gallery-02': c(6, 'Kindergarten graduates at Gospel Victory Academy'),
  'community-1': c(5, 'Kindergarten graduates celebrating together'),
  'news-default': c(3, 'Kindergarten graduation at Gospel Victory Academy'),
  'about-story': c(7, 'A young graduate in cap and gown looking at the camera'),
  'student-life-hero': c(5, 'Kindergarten graduates celebrating together'),
};

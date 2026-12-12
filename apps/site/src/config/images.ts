/*
 * Local photography for Gospel Victory Academy.
 *
 * All images live in `public/images/` and were supplied by the school.
 * Masters are served as the largest `srcset` candidate; `-640w`, `-1024w`,
 * `-1600w` and `-2400w` variants (generated at the same aspect ratio) are
 * offered only when narrower than the master. `localSrcSet` mirrors that
 * rule from the width manifest below — keep the two in sync when adding
 * photographs.
 *
 * Consent note: learner photographs must only be published with appropriate
 * parental/guardian consent (see the safeguarding policy page).
 */

const IMAGES_DIR = '/images';

/** Master width/height per file, used to build correct responsive srcsets. */
const dimensions: Record<string, { width: number; height: number }> = {
  'hero-learners.jpg': { width: 1200, height: 630 },
  'introduction-school.jpg': { width: 1200, height: 800 },
  'academics-learning.jpg': { width: 1800, height: 1200 },
  'why-gva-community.jpg': { width: 1140, height: 760 },
  'leadership-founder.jpg': { width: 2048, height: 1365 },
  'environment-school.jpg': { width: 980, height: 653 },
  'environment-classroom.jpg': { width: 900, height: 600 },
  'admissions-next-chapter.jpg': { width: 2500, height: 1668 },
  'contact-visit.jpg': { width: 1000, height: 667 },
  'news-community.jpg': { width: 4288, height: 3216 },
  'student-life-01.jpg': { width: 1200, height: 800 },
  'student-life-02.jpg': { width: 1000, height: 660 },
  'student-life-03.jpg': { width: 800, height: 500 },
  'student-life-04.jpg': { width: 2560, height: 1587 },
  'student-life-05.jpg': { width: 2500, height: 1667 },
  'student-life-06.jpg': { width: 2200, height: 1467 },
  'student-life-07.jpg': { width: 2500, height: 1667 },
  'student-life-08.jpg': { width: 2304, height: 1728 },
  'student-life-09.jpg': { width: 1500, height: 841 },
  'student-life-10.jpg': { width: 1280, height: 960 },
  'student-life-11.jpg': { width: 800, height: 600 },
  'student-life-12.jpg': { width: 1147, height: 860 },
  'student-life-13.jpg': { width: 768, height: 472 },
};

const VARIANT_WIDTHS = [640, 1024, 1600, 2400];

const file = (name: string) => `${IMAGES_DIR}/${name}`;

/**
 * Build a `srcset` for a local master image. Variants follow the
 * `<name>-<width>w.jpg` convention in `public/images/`.
 */
export function localSrcSet(src: string): string | undefined {
  const name = src.split('/').pop();
  if (!name) return undefined;
  const dims = dimensions[name];
  if (!dims) return undefined;
  const base = name.replace(/\.jpg$/, '');
  const candidates = VARIANT_WIDTHS.filter((w) => w < dims.width).map(
    (w) => `${IMAGES_DIR}/${base}-${w}w.jpg ${w}w`,
  );
  candidates.push(`${src} ${dims.width}w`);
  return candidates.join(', ');
}

export function imageDimensions(src: string): { width: number; height: number } | undefined {
  const name = src.split('/').pop();
  return name ? dimensions[name] : undefined;
}

export const imageSizes = {
  hero: '100vw',
  fullWidth: '100vw',
  editorial: '(max-width: 640px) 100vw, (max-width: 1024px) 80vw, 1200px',
  half: '(max-width: 1023px) 100vw, 50vw',
  gallery: '(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw',
};

/** Social share image: the supplied 1200×630 hero photograph. */
export const ogImageUrl = file('hero-learners.jpg');

export const publicImages = {
  hero: file('hero-learners.jpg'),
  introduction: file('introduction-school.jpg'),
  campus: file('environment-school.jpg'),
  classroom: file('academics-learning.jpg'),
  students: file('student-life-01.jpg'),
  science: file('student-life-07.jpg'),
  library: file('student-life-09.jpg'),
  sports: file('student-life-05.jpg'),
  football: file('student-life-06.jpg'),
  arts: file('student-life-10.jpg'),
  music: file('student-life-12.jpg'),
  graduation: file('student-life-08.jpg'),
  principal: file('leadership-founder.jpg'),
  leadership: file('leadership-founder.jpg'),
  campusLife: file('introduction-school.jpg'),
  computerLab: file('student-life-11.jpg'),
  cultural: file('news-community.jpg'),
  admissions: file('admissions-next-chapter.jpg'),
  boarding: file('environment-classroom.jpg'),
  dining: file('student-life-13.jpg'),
  chooseUs: file('why-gva-community.jpg'),
  environment: file('environment-school.jpg'),
  environmentAlt: file('environment-classroom.jpg'),
  admissionsCta: file('admissions-next-chapter.jpg'),
  contact: file('contact-visit.jpg'),
  news: file('news-community.jpg'),
};

/** All thirteen supplied student-life photographs, in filename order. */
export const studentLifeImages: string[] = [
  'student-life-01.jpg',
  'student-life-02.jpg',
  'student-life-03.jpg',
  'student-life-04.jpg',
  'student-life-05.jpg',
  'student-life-06.jpg',
  'student-life-07.jpg',
  'student-life-08.jpg',
  'student-life-09.jpg',
  'student-life-10.jpg',
  'student-life-11.jpg',
  'student-life-12.jpg',
  'student-life-13.jpg',
].map(file);

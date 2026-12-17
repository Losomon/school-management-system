import type { SlotId } from './photos';

export const GALLERY_CATEGORIES = [
  { id: 'classroom', label: 'Classroom activities' },
  { id: 'learners', label: 'Student experiences' },
  { id: 'events', label: 'School events' },
  { id: 'creative', label: 'Creative learning' },
  { id: 'community', label: 'Community activities' },
] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]['id'];

export interface GalleryItem {
  slot: SlotId;
  category: GalleryCategory;
  /** Describes the real photo; update when you add the file */
  caption: string;
  featured?: boolean;
}

/** One entry per gallery photo. Add the file `gallery-NN.jpg` to src/assets/photos and edit the caption. */
export const GALLERY: GalleryItem[] = [
  {
    slot: 'gallery-01',
    category: 'classroom',
    caption: 'Classroom activity (caption to be confirmed)',
    featured: true,
  },
  {
    slot: 'gallery-02',
    category: 'learners',
    caption: 'Learners together (caption to be confirmed)',
    featured: true,
  },
  {
    slot: 'gallery-03',
    category: 'events',
    caption: 'School event (caption to be confirmed)',
    featured: true,
  },
  {
    slot: 'gallery-04',
    category: 'creative',
    caption: 'Creative learning (caption to be confirmed)',
  },
  {
    slot: 'gallery-05',
    category: 'community',
    caption: 'Community activity (caption to be confirmed)',
  },
  {
    slot: 'gallery-06',
    category: 'classroom',
    caption: 'Classroom activity (caption to be confirmed)',
  },
  {
    slot: 'gallery-07',
    category: 'learners',
    caption: 'Learners together (caption to be confirmed)',
  },
  { slot: 'gallery-08', category: 'events', caption: 'School event (caption to be confirmed)' },
  {
    slot: 'gallery-09',
    category: 'creative',
    caption: 'Creative learning (caption to be confirmed)',
  },
  {
    slot: 'gallery-10',
    category: 'community',
    caption: 'Community activity (caption to be confirmed)',
  },
  {
    slot: 'gallery-11',
    category: 'classroom',
    caption: 'Classroom activity (caption to be confirmed)',
  },
  {
    slot: 'gallery-12',
    category: 'learners',
    caption: 'Learners together (caption to be confirmed)',
  },
];

import { SHOW_SAMPLES } from './site';

const keys = Object.keys(import.meta.glob('/src/assets/photos/*.{jpg,jpeg,png,webp,avif}'));
const names = new Set(keys.map((k) => (k.split('/').pop() ?? '').replace(/\.[^.]+$/, '')));

/** True when a real photo file exists for the slot (src/assets/photos/<slot>.*). */
export const hasPhoto = (slot: string) => names.has(slot);

/** Galleries show real photos in production, and placeholders/review images too while reviewing the design. */
export const isShowable = (slot: string) => hasPhoto(slot) || SHOW_SAMPLES;

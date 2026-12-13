/*
 * Photo mosaic with lightbox.
 * Tiles are sized by the data (`size`) to tile the grid exactly in DOM order
 * (large 2x2 + two smalls + medium 2x1 per two rows, optional full-width
 * finale) — no dense-flow backfilling, so visual, keyboard and lightbox
 * order all agree. Category filtering only appears when the images actually
 * span more than one category.
 */

import { useState, useCallback } from 'react';
import { Lightbox } from './Lightbox';
import { Expand } from 'lucide-react';
import { localSrcSet, imageSizes } from '../config/images';

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  category: string;
  size: 'large' | 'medium' | 'small' | 'wide';
}

interface MasonryGalleryProps {
  images: GalleryImage[];
  className?: string;
}

const sizeClasses: Record<GalleryImage['size'], string> = {
  large: 'col-span-2 row-span-2',
  medium: 'col-span-2 row-span-1',
  small: 'col-span-1 row-span-1',
  wide: 'col-span-2 row-span-2 lg:col-span-4',
};

/** Responsive `sizes` per tile footprint, so wide/large tiles get a sharp-enough variant. */
const sizeImages: Record<GalleryImage['size'], string> = {
  large: '(max-width: 1023px) 100vw, 600px',
  medium: '(max-width: 1023px) 100vw, 600px',
  small: imageSizes.gallery,
  wide: '(max-width: 1023px) 100vw, 1200px',
};

export function MasonryGallery({ images, className }: MasonryGalleryProps) {
  const [category, setCategory] = useState<string>('All');
  const [lightbox, setLightbox] = useState<boolean>(false);
  const [lbIndex, setLbIndex] = useState(0);
  const [lbImages, setLbImages] = useState<GalleryImage[]>([]);

  const realCategories = Array.from(new Set(images.map((img) => img.category)));
  const hasFilter = realCategories.length > 1;
  const filtered = category === 'All' ? images : images.filter((img) => img.category === category);
  const categories = ['All', ...realCategories];

  const openLightbox = useCallback(
    (idx: number) => {
      setLbIndex(idx);
      setLbImages(filtered);
      setLightbox(true);
    },
    [filtered],
  );

  return (
    <section className={`${className ?? ''}`}>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 sm:mb-12">
        {hasFilter ? (
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide sm:gap-3" role="group" aria-label="Filter photographs by category">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-5 py-2 text-sm font-semibold transition-colors ${
                  category === cat
                    ? 'bg-forest-700 text-white'
                    : 'border border-charcoal-200 bg-white text-charcoal-600 hover:bg-charcoal-50'
                }`}
                aria-pressed={category === cat}
              >
                {cat}
              </button>
            ))}
          </div>
        ) : (
          <p className="text-sm font-medium text-charcoal-600">
            Select any photograph to enlarge it.
          </p>
        )}
        <p className="text-sm font-semibold uppercase tracking-wider text-charcoal-500" aria-live="polite">
          {filtered.length} photograph{filtered.length !== 1 ? 's' : ''}
        </p>
      </div>

      <div
        className="grid auto-rows-[9.5rem] grid-cols-2 gap-3 sm:auto-rows-[11rem] sm:gap-4 lg:auto-rows-[12.5rem] lg:grid-cols-4 lg:gap-5"
        aria-label="Photo gallery"
      >
        {filtered.map((image, index) => (
          <button
            key={image.id}
            type="button"
            className={`gallery-item gallery-image-button group ${sizeClasses[image.size]}`}
            aria-label={`Enlarge photograph: ${image.caption ?? image.alt}`}
            onClick={() => openLightbox(index)}
          >
            <img
              src={image.src}
              srcSet={localSrcSet(image.src)}
              sizes={sizeImages[image.size]}
              alt=""
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
              decoding="async"
            />
            <span
              aria-hidden="true"
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-forest-950/60 text-white opacity-80 backdrop-blur-sm transition-all duration-300 group-hover:bg-forest-950/85 group-hover:opacity-100 sm:right-4 sm:top-4"
            >
              <Expand className="h-4 w-4" />
            </span>
            {image.caption && (
              <span
                aria-hidden="true"
                className="absolute bottom-3 left-3 max-w-[calc(100%-1.5rem)] truncate rounded-full bg-forest-950/70 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-sm sm:bottom-4 sm:left-4 sm:text-sm"
              >
                {image.caption}
              </span>
            )}
          </button>
        ))}
      </div>

      <Lightbox isOpen={lightbox} onClose={() => setLightbox(false)} images={lbImages} initialIndex={lbIndex} />
    </section>
  );
}

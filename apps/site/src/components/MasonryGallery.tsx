/*
 * Masonry gallery with category filtering and lightbox.
 * Lazy-loads below-the-fold images; all captions/alt text are meaningful.
 */

import { useState, useCallback } from 'react';
import { Lightbox } from './Lightbox';
import { ChevronRight } from 'lucide-react';

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  category: string;
  size: 'large' | 'medium' | 'small';
}

interface MasonryGalleryProps {
  images: GalleryImage[];
  className?: string;
}

export function MasonryGallery({ images, className }: MasonryGalleryProps) {
  const [category, setCategory] = useState<string>('All');
  const [lightbox, setLightbox] = useState<boolean>(false);
  const [lbIndex, setLbIndex] = useState(0);
  const [lbImages, setLbImages] = useState<GalleryImage[]>([]);

  const filtered = category === 'All' ? images : images.filter((img) => img.category === category);
  const categories = ['All', ...Array.from(new Set(images.map((img) => img.category)))];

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
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10 sm:mb-16">
        <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                category === cat
                  ? 'bg-forest-700 text-white'
                  : 'border border-charcoal-200 text-charcoal-600 hover:bg-charcoal-50'
              }`}
              role="tab"
              aria-pressed={category === cat}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="ml-auto text-sm text-charcoal-500">
          {filtered.length} photograph{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>

      <div
        className="gallery-masonry grid gap-4 sm:gap-5 lg:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4"
        role="grid"
        aria-label="Gallery"
      >
        {filtered.map((image) => {
          const colSpan = image.size === 'large' ? 2 : image.size === 'medium' ? 2 : 1;
          return (
            <article
              key={image.id}
              className={`gallery-item cursor-pointer group lg:col-span-${colSpan} ${
                image.size === 'large' ? 'lg:row-span-2 aspect-[4/3]' : 'aspect-square'
              }`}
              role="griditem"
              aria-label={image.alt}
              onClick={() => openLightbox(filtered.indexOf(image))}
            >
              <img
                src={image.src}
                alt={image.alt}
                className="gallery-item-image"
                loading="lazy"
              />
              <div className="gallery-item-overlay">
                <div className="flex items-center gap-2 text-white font-medium text-sm">
                  <span>View</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/70 to-transparent">
                {image.caption && (
                  <p className="text-white text-sm font-medium leading-tight">{image.caption}</p>
                )}
              </div>
            </article>
          );
        })}
      </div>

      <Lightbox isOpen={lightbox} onClose={() => setLightbox(false)} images={lbImages} initialIndex={lbIndex} />
    </section>
  );
}

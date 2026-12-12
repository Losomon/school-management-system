/*
 * Masonry gallery with category filtering and lightbox.
 * Lazy-loads below-the-fold images; all captions/alt text are meaningful.
 */

import { useState, useCallback } from 'react';
import { Lightbox } from './Lightbox';
import { ArrowUpRight } from 'lucide-react';
import { imageDimensions, imageSizes, localSrcSet } from '../config/images';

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
      {categories.length > 1 && (
      <div className="flex flex-wrap items-center justify-between gap-4 mb-10 sm:mb-16">
        <div className="flex gap-2 sm:gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`inline-flex min-h-11 items-center px-5 py-2 rounded-full text-sm font-semibold transition-colors ${
                category === cat
                  ? 'bg-forest-700 text-white'
                  : 'border border-charcoal-200 text-charcoal-600 hover:bg-charcoal-50'
              }`}
              aria-pressed={category === cat}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="ml-auto text-sm text-charcoal-500" aria-live="polite">
          {filtered.length} photograph{filtered.length !== 1 ? 's' : ''}
        </div>
      </div>
      )}

      <div
        className="gallery-masonry grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6"
        aria-label="Photo gallery"
      >
        {filtered.map((image, index) => {
          const sizeClass = image.size === 'large'
            ? 'lg:col-span-2 lg:row-span-2 aspect-[4/5] lg:aspect-[4/3]'
            : image.size === 'medium'
              ? 'lg:col-span-2 aspect-[4/3] lg:aspect-[16/10]'
              : 'lg:col-span-1 aspect-[4/5]';
          return (
            <button
              key={image.id}
              type="button"
              className={`gallery-item gallery-image-button group ${sizeClass}`}
              aria-label={`Open photo: ${image.caption ?? image.alt}`}
              onClick={() => openLightbox(index)}
            >
              <img
                src={image.src}
                srcSet={localSrcSet(image.src)}
                sizes={imageSizes.gallery}
                alt={image.alt}
                className="gallery-item-image"
                loading="lazy"
                decoding="async"
                width={imageDimensions(image.src)?.width ?? 800}
                height={imageDimensions(image.src)?.height ?? 600}
              />
              <div className="gallery-item-overlay">
                <div className="flex items-center gap-2 text-white font-medium text-sm">
                  <span>View photograph</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>
              <div className="pointer-events-none absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent p-3 pt-12 text-left sm:p-5 sm:pt-16">
                {image.caption && (
                  <p className="text-sm font-medium leading-tight text-white sm:text-base">{image.caption}</p>
                )}
              </div>
            </button>
          );
        })}
      </div>

      <Lightbox isOpen={lightbox} onClose={() => setLightbox(false)} images={lbImages} initialIndex={lbIndex} />
    </section>
  );
}

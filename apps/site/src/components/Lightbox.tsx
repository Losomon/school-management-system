/*
 * Accessible image lightbox with keyboard and touch navigation.
 */

import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { imageDimensions } from '../config/images';

interface LightboxProps {
  isOpen: boolean;
  onClose: () => void;
  images: Array<{ src: string; alt: string; caption?: string }>;
  initialIndex: number;
}

export function Lightbox({ isOpen, onClose, images, initialIndex = 0 }: LightboxProps) {
  const [index, setIndex] = useState(initialIndex);
  const imgRef = useRef<HTMLImageElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setIndex(initialIndex);
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    closeRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowLeft') setIndex((i) => (i === 0 ? images.length - 1 : i - 1));
      else if (e.key === 'ArrowRight') setIndex((i) => (i === images.length - 1 ? 0 : i + 1));
      else if (e.key === 'Tab') {
        const dialog = closeRef.current?.closest('[role="dialog"]');
        const focusable = dialog?.querySelectorAll<HTMLElement>('button:not([disabled])');
        if (!focusable?.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
      previousFocusRef.current?.focus();
    };
  }, [isOpen, initialIndex, onClose, images.length]);

  if (!isOpen) return null;

  const image = images[index];
  const controlClass =
    'z-10 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-white hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 transition-colors disabled:opacity-30 disabled:cursor-not-allowed';

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label="Image lightbox"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button ref={closeRef} onClick={onClose} type="button" className={`${controlClass} absolute right-4 top-4`} aria-label="Close lightbox">
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
      <div className="relative flex max-h-[90vh] max-w-[90vw] items-center justify-center gap-2 sm:gap-6">
        <button
          type="button"
          onClick={() => setIndex((i) => (i === 0 ? images.length - 1 : i - 1))}
          disabled={images.length === 1}
          className={controlClass}
          aria-label="Previous image"
        >
          <ChevronLeft className="h-6 w-6" aria-hidden="true" />
        </button>
        <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/5 shadow-2xl">
          <img
            ref={imgRef}
            src={image.src}
            alt={image.alt}
            className="block max-h-[78vh] max-w-full object-contain"
            loading="eager"
            width={imageDimensions(image.src)?.width ?? 1200}
            height={imageDimensions(image.src)?.height ?? 900}
          />
          {image.caption && (
            <div className="absolute bottom-4 left-4 right-4 rounded-lg bg-black/40 px-3 py-2 text-sm font-medium text-white backdrop-blur-sm">
              {image.caption}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIndex((i) => (i === images.length - 1 ? 0 : i + 1))}
          disabled={images.length === 1}
          className={controlClass}
          aria-label="Next image"
        >
          <ChevronRight className="h-6 w-6" aria-hidden="true" />
        </button>
      </div>
      <div className="absolute bottom-4 left-1/2 z-20 flex -translate-x-1/2 flex-col items-center gap-1">
        <div className="flex items-center">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setIndex(i)}
              className="inline-flex h-11 w-11 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-400 rounded-full"
              aria-label={`Go to image ${i + 1} of ${images.length}`}
              aria-current={i === index ? 'true' : undefined}
            >
              <span className={`block h-2 w-2 rounded-full transition-colors ${i === index ? 'bg-gold-400' : 'bg-white/40'}`} aria-hidden="true" />
            </button>
          ))}
        </div>
        <p className="text-sm font-medium text-white" aria-live="polite">
          {index + 1} of {images.length}
        </p>
      </div>
    </div>
  );
}

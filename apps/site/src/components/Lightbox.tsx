/*
 * Accessible image lightbox with keyboard and touch navigation.
 */

import { useState, useRef, useEffect } from 'react';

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
      <button
        ref={closeRef}
        onClick={onClose}
        type="button"
        className="absolute top-4 right-4 z-20 h-10 w-10 rounded-full bg-white/10 text-white hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-gold-400 transition-colors"
        aria-label="Close lightbox"
      >
        <span className="text-[24px] leading-none">×</span>
      </button>
      <div className="relative max-w-[90vw] max-h-[90vh] flex items-center justify-center gap-4 sm:gap-8 group">
        <button
          type="button"
          onClick={() => setIndex((i) => (i === 0 ? images.length - 1 : i - 1))}
          disabled={images.length === 1}
          className="z-10 h-12 w-12 rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Previous image"
        >
          <span className="text-[28px] leading-none">‹</span>
        </button>
        <div className="relative rounded-2xl overflow-hidden bg-white/5 shadow-2xl border border-white/10">
          <img
            ref={imgRef}
            src={image.src}
            alt={image.alt}
            className="max-w-[90vw] max-h-[80vh] object-contain block"
            loading="eager"
          />
          {image.caption && (
            <div className="absolute bottom-4 left-4 right-4 text-white text-sm font-medium backdrop-blur-sm bg-black/40 px-3 py-2 rounded-lg">
              {image.caption}
            </div>
          )}
        </div>
        <button
          type="button"
          onClick={() => setIndex((i) => (i === images.length - 1 ? 0 : i + 1))}
          disabled={images.length === 1}
          className="z-10 h-12 w-12 rounded-full bg-white/10 text-white hover:bg-white/20 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
          aria-label="Next image"
        >
          <span className="text-[28px] leading-none">›</span>
        </button>
      </div>
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex gap-2 text-xs text-white/70">
        {images.map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => setIndex(i)}
            className={`h-2 w-2 rounded-full transition-colors ${i === index ? 'bg-gold-500' : 'bg-white/30 hover:bg-white/50'}`}
            aria-label={`Image ${i + 1} of ${images.length}`}
            aria-pressed={i === index}
          />
        ))}
      </div>
      <p className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 text-white text-sm font-medium">
        {index + 1} of {images.length}
      </p>
    </div>
  );
}

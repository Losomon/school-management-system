import { useState } from 'react';
import {
  Image,
  Video,
  Grid,
  ChevronLeft,
  ChevronRight,
  X,
  Download,
  Share2,
  Heart,
  Search,
  Filter,
  ChevronDown,
} from 'lucide-react';

const albums = [
  {
    id: 'campus',
    title: 'Campus & Facilities',
    description: 'Aerial views, buildings, classrooms, labs, and outdoor spaces.',
    cover: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    count: 24,
    type: 'photos',
  },
  {
    id: 'events',
    title: 'School Events',
    description: 'Sports days, cultural festivals, prize giving, and celebrations.',
    cover: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    count: 48,
    type: 'photos',
  },
  {
    id: 'academics',
    title: 'Learning in Action',
    description: 'Classroom activities, science experiments, projects, and presentations.',
    cover: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    count: 32,
    type: 'photos',
  },
  {
    id: 'sports',
    title: 'Sports & Games',
    description: 'Team matches, athletics, swimming, and sports day highlights.',
    cover: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    count: 36,
    type: 'photos',
  },
  {
    id: 'arts',
    title: 'Arts & Performances',
    description: 'Music concerts, drama productions, art exhibitions, and dance.',
    cover: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    count: 28,
    type: 'photos',
  },
  {
    id: 'student-life',
    title: 'Daily Student Life',
    description: 'Candid moments, friendships, clubs, and community activities.',
    cover: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    count: 42,
    type: 'photos',
  },
  {
    id: 'video-tour',
    title: 'Campus Video Tour',
    description: 'Guided video walkthrough of our campus facilities.',
    cover: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    count: 5,
    type: 'videos',
  },
  {
    id: 'archives',
    title: 'Historical Archives',
    description: 'HSMS through the years — from foundation to present.',
    cover: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    count: 18,
    type: 'photos',
  },
];

const albumImages: Record<string, string[]> = {
  campus: [
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  ],
  events: [
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  ],
  academics: [
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  ],
  sports: [
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  ],
  arts: [
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  ],
  'student-life': [
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  ],
  'video-tour': [
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  ],
  archives: [
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
    'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  ],
};

export function Gallery() {
  const [selectedAlbum, setSelectedAlbum] = useState<string | null>(null);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'grid' | 'masonry'>('grid');

  const currentAlbumImages = selectedAlbum ? albumImages[selectedAlbum] || [] : [];
  const currentAlbum = albums.find((a) => a.id === selectedAlbum);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => {
    setLightboxOpen(false);
    setSelectedAlbum(null);
  };

  const nextImage = () => setLightboxIndex((i) => (i + 1) % currentAlbumImages.length);
  const prevImage = () => setLightboxIndex((i) => (i - 1 + currentAlbumImages.length) % currentAlbumImages.length);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') prevImage();
    if (e.key === 'ArrowRight') nextImage();
  };

  return (
    <>
      {/* Page Header */}
      <section className="section bg-gradient-to-b from-brand-50 to-white" aria-labelledby="gallery-heading">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="section-eyebrow">Photo & Video Gallery</span>
            <h1 id="gallery-heading" className="section-title">Moments at HSMS</h1>
            <p className="section-description">
              Explore our curated collection of photographs and videos capturing life, learning, and celebrations at our school.
            </p>
          </div>
        </div>
      </section>

      {/* Album Grid */}
      {!selectedAlbum && (
        <section className="section bg-canvas" aria-labelledby="albums-heading">
          <div className="container-site">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
              <h2 id="albums-heading" className="text-2xl font-bold text-ink-900">Albums</h2>
              <div className="flex items-center gap-3">
                <label htmlFor="view-mode" className="text-sm text-ink-600">View:</label>
                <select
                  id="view-mode"
                  value={viewMode}
                  onChange={(e) => setViewMode(e.target.value as 'grid' | 'masonry')}
                  className="form-input w-auto py-2"
                >
                  <option value="grid">Grid</option>
                  <option value="masonry">Masonry</option>
                </select>
              </div>
            </div>

            <div
              className={`grid gap-6 ${viewMode === 'grid' ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}
              role="list"
              aria-label="Photo albums"
            >
              {albums.map((album) => (
                <article
                  key={album.id}
                  role="listitem"
                  onClick={() => setSelectedAlbum(album.id)}
                  className="site-card group cursor-pointer overflow-hidden"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && setSelectedAlbum(album.id)}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
                    <img
                      src={album.cover}
                      alt=""
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                      <div className="w-full text-white">
                        <div className="flex items-center justify-between mb-2">
                          <span className="badge badge-primary text-sm">{album.type === 'videos' ? 'Videos' : 'Photos'}</span>
                          <span className="text-sm font-medium bg-black/50 px-2 py-1 rounded">{album.count} items</span>
                        </div>
                        <h3 className="text-lg font-semibold mb-1">{album.title}</h3>
                        <p className="text-sm opacity-90 line-clamp-1">{album.description}</p>
                      </div>
                    </div>
                    <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={(e) => { e.stopPropagation(); setSelectedAlbum(album.id); }}
                        className="bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg hover:bg-white transition-colors"
                        aria-label={`Open ${album.title} album`}
                      >
                        <Image className="h-5 w-5 text-ink-900" />
                      </button>
                    </div>
                  </div>
                  <div className="p-4 bg-white">
                    <h3 className="font-semibold text-ink-900">{album.title}</h3>
                    <p className="text-sm text-ink-500 mt-1">{album.count} {album.type === 'videos' ? 'videos' : 'photos'}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Album View */}
      {selectedAlbum && (
        <section className="section bg-white" aria-labelledby={`album-${selectedAlbum}`}>
          <div className="container-site">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
              <button
                onClick={() => setSelectedAlbum(null)}
                className="inline-flex items-center gap-2 text-sm font-medium text-ink-600 hover:text-ink-900 transition-colors"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                Back to Albums
              </button>
              <div className="flex-1">
                <h2 id={`album-${selectedAlbum}`} className="text-2xl font-bold text-ink-900">{currentAlbum?.title}</h2>
                <p className="text-ink-600 mt-1">{currentAlbum?.description}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="badge badge-primary text-sm">{currentAlbum?.type === 'videos' ? 'Videos' : 'Photos'}</span>
                <span className="text-sm text-ink-500">{currentAlbum?.count} items</span>
              </div>
            </div>

            <div
              className={`grid gap-4 ${viewMode === 'grid' ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4' : 'grid-cols-1'}`}
              role="list"
              aria-label={`${currentAlbum?.title} items`}
            >
              {currentAlbumImages.map((image, index) => (
                <div
                  key={index}
                  role="listitem"
                  onClick={() => openLightbox(index)}
                  className={`relative aspect-square overflow-hidden rounded-xl bg-slate-200 cursor-zoom-in group ${viewMode === 'masonry' && index === 0 ? 'lg:col-span-2 lg:row-span-2' : ''}`}
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && openLightbox(index)}
                >
                  {currentAlbum?.type === 'videos' ? (
                    <>
                      <video src={image} className="h-full w-full object-cover" muted preload="metadata" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 group-hover:bg-black/50 transition-colors">
                        <div className="bg-white rounded-full p-4 shadow-xl transform group-hover:scale-110 transition-transform">
                          <Video className="h-8 w-8 text-brand-700" aria-hidden="true" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <img
                      src={image}
                      alt={`${currentAlbum?.title} - Image ${index + 1}`}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                  )}
                  <div className="absolute bottom-3 left-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity flex justify-between p-2">
                    <button
                      onClick={(e) => { e.stopPropagation(); openLightbox(index); }}
                      className="bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg hover:bg-white transition-colors"
                      aria-label="View fullscreen"
                    >
                      <Image className="h-4 w-4 text-ink-900" />
                    </button>
                    <div className="flex gap-1">
                      <button className="bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg hover:bg-white transition-colors" aria-label="Download">
                        <Download className="h-4 w-4 text-ink-900" />
                      </button>
                      <button className="bg-white/90 backdrop-blur-sm rounded-full p-2 shadow-lg hover:bg-white transition-colors" aria-label="Share">
                        <Share2 className="h-4 w-4 text-ink-900" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Consent Notice */}
      <section className="section bg-canvas" aria-labelledby="consent-heading">
        <div className="container-site">
          <div className="max-w-3xl mx-auto text-center">
            <div className="site-card p-8">
              <Shield className="h-12 w-12 text-brand-600 mx-auto mb-4" aria-hidden="true" />
              <h2 id="consent-heading" className="text-xl font-semibold text-ink-900 mb-3">Student Privacy & Consent</h2>
              <p className="text-ink-600 mb-4">
                All identifiable student photographs and videos published on this website are shared with explicit written consent from parents or legal guardians, in accordance with our Safeguarding Policy and data protection regulations.
              </p>
              <p className="text-ink-600 mb-4">
                We respect every family's privacy preferences. If you wish to update consent preferences or request removal of specific media, please contact our Data Protection Officer.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a href="/policies/safeguarding" className="btn-site-outline">
                  View Safeguarding Policy
                </a>
                <a href="/contact" className="btn-site-primary">
                  Contact DPO
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
          onClick={closeLightbox}
          onKeyDown={handleKeyDown}
          role="dialog"
          aria-modal="true"
          aria-label={`${currentAlbum?.title} - Image ${lightboxIndex + 1} of ${currentAlbumImages.length}`}
        >
          <button
            onClick={closeLightbox}
            className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors p-2"
            aria-label="Close lightbox"
          >
            <X className="h-8 w-8" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); prevImage(); }}
            className="absolute left-6 text-white/70 hover:text-white transition-colors p-2 md:block hidden"
            aria-label="Previous"
          >
            <ChevronLeft className="h-10 w-10" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); nextImage(); }}
            className="absolute right-6 text-white/70 hover:text-white transition-colors p-2 md:block hidden"
            aria-label="Next"
          >
            <ChevronRight className="h-10 w-10" />
          </button>
          <div className="relative max-h-[85vh] max-w-[90vw]">
            {currentAlbum?.type === 'videos' ? (
              <video
                src={currentAlbumImages[lightboxIndex]}
                controls
                className="max-h-[85vh] max-w-[90vw]"
                autoPlay
              />
            ) : (
              <img
                src={currentAlbumImages[lightboxIndex]}
                alt={`${currentAlbum?.title} - Image ${lightboxIndex + 1}`}
                className="max-h-[85vh] max-w-[90vw] object-contain"
              />
            )}
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/70 text-center">
              <p>{lightboxIndex + 1} of {currentAlbumImages.length}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
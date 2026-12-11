import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { CTASection, Head, MasonryGallery } from '@/components';
import { publicImages } from '@/config/images';
import { galleryImages, siteInfo } from '@/content/site';

export function Gallery() {
  return (
    <>
      <Head
        title="Gallery"
        description="Illustrative photographs of learning, creativity and community at Gospel Victory Academy."
        path="/gallery"
        image={publicImages.students}
      />
      <section className="relative overflow-hidden bg-forest-900 text-white" aria-labelledby="gallery-heading">
        <div className="absolute inset-0">
          <img
            src={publicImages.students}
            alt="Illustrative stock photo of students sharing a learning moment"
            className="h-full w-full object-cover opacity-45"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-900/80 to-forest-900/15" />
        </div>
        <div className="container-site relative grid min-h-[68svh] items-end gap-10 pb-16 pt-24 sm:pb-24 lg:min-h-[76svh] lg:grid-cols-[1.2fr_0.8fr] lg:items-end lg:pb-28">
          <div className="max-w-3xl">
            <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-gold-300">A visual journal · {siteInfo.address}</p>
            <h1 id="gallery-heading" className="text-5xl font-medium leading-[1.04] text-white sm:text-6xl lg:text-7xl">
              Small moments.<br /><span className="font-display italic text-gold-300">Big possibilities.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
              Explore themes of learning, creativity and community. These stock photographs are illustrative placeholders,
              not images of Gospel Victory Academy or its learners.
            </p>
          </div>
          <Link to="#photo-journal" className="inline-flex items-center gap-3 text-sm font-semibold text-white no-underline lg:justify-self-end">
            Browse the journal
            <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40">
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </Link>
        </div>
      </section>

      <section id="photo-journal" className="section bg-ivory-100" aria-labelledby="journal-heading">
        <div className="container-site">
          <div className="mb-10 flex flex-col gap-5 border-b border-charcoal-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest-700">The photo journal</p>
              <h2 id="journal-heading" className="mt-3 max-w-2xl text-3xl leading-tight sm:text-4xl">A picture of what learning can feel like.</h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-charcoal-600">
              Filter by theme, then open any photograph to explore it. Academy photography can replace these illustrative images when approved.
            </p>
          </div>
          <MasonryGallery images={galleryImages} />
        </div>
      </section>

      <section className="bg-white py-10 sm:py-14">
        <div className="container-site flex flex-col gap-5 border-y border-charcoal-100 py-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="max-w-2xl font-display text-2xl leading-snug text-charcoal-900 sm:text-3xl">
            A visit is the best way to see the academy beyond a photograph.
          </p>
          <Link to="/contact" className="inline-flex shrink-0 items-center gap-2 text-sm font-bold text-forest-700 underline decoration-gold-500 underline-offset-4">
            Ask about a visit <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <CTASection
        eyebrow="Visit the academy"
        title="See the school for yourself."
        description="Ask the academy about arranging a visit or start an admissions enquiry."
        primary={{ label: 'Arrange a School Visit', href: '/contact' }}
        secondary={{ label: 'Admissions Enquiry', href: '/admissions' }}
        variant="charcoal"
      />
    </>
  );
}

import { Link } from 'react-router-dom';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { CTASection, Head, MasonryGallery, PageHero, SectionHeading } from '@/components';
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
      <PageHero
        id="gallery-heading"
        eyebrow={`A visual journal · ${siteInfo.address}`}
        title={<>Small moments.<br /><span className="italic text-gold-300">Big possibilities.</span></>}
        description="Explore themes of learning, creativity and community through illustrative photography."
        image={publicImages.students}
        imageId="photo-1523240795612-9a054b0db644"
        alt="Illustrative stock photo of students sharing a learning moment"
      >
        <Link to="#photo-journal" className="mt-9 inline-flex min-h-11 items-center gap-3 text-sm font-semibold text-white no-underline">
          Browse the journal
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40" aria-hidden="true">
            <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
          </span>
        </Link>
      </PageHero>

      <section id="photo-journal" className="section bg-ivory-100" aria-labelledby="journal-heading">
        <div className="container-site">
          <div className="mb-10 flex flex-col gap-5 border-b border-charcoal-200 pb-8 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              id="journal-heading"
              eyebrow="The photo journal"
              title="A picture of what learning can feel like."
              className="mb-0"
            />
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
          <Link to="/contact" className="text-link inline-flex shrink-0 items-center gap-2 text-sm font-bold">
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

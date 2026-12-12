import { Link } from 'react-router-dom';
import { ArrowRight, Newspaper } from 'lucide-react';
import { CTASection, Head, PageHero, SectionHeading } from '@/components';
import { publicImages } from '@/config/images';
import { siteInfo, newsItems } from '@/content/site';

export function News() {
  return (
    <>
      <Head
        title="News & Events"
        description="News and events from Gospel Victory Academy in Mathare, Nairobi."
        path="/news"
        image={publicImages.cultural}
      />
      <PageHero
        id="news-heading"
        eyebrow={`News & events · ${siteInfo.address}`}
        title={<>The next chapter <span className="italic text-gold-300">starts here.</span></>}
        description="Notes from school life, learning and the community — shared as academy-approved stories become available."
        image={publicImages.cultural}
        imageId="photo-1529156069898-49953e39b3ac"
        alt="Illustrative stock photo of a community activity"
      />

      <section className="section bg-ivory-100" aria-labelledby="updates-heading">
        <div className="container-site">
          {newsItems.length > 0 ? (
            <>
              <SectionHeading
                eyebrow="From the academy"
                title="Stories and updates."
                description="The latest approved news and events from the school community."
              />
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {newsItems.map((article) => (
                  <article key={article.slug} className="news-card">
                    <div className="news-card-image">
                      <img src={article.image} alt="" loading="lazy" width="800" height="450" decoding="async" />
                    </div>
                    <div className="news-card-content">
                      <p className="news-card-meta">{article.category}<span className="news-card-date">{article.date}</span></p>
                      <h2 className="news-card-title">{article.title}</h2>
                      <p className="news-card-excerpt">{article.excerpt}</p>
                      <Link to={`/news/${article.slug}`} className="news-card-link">
                        Read story <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div className="relative flex min-h-64 items-center justify-center overflow-hidden rounded-3xl bg-forest-800 p-12 text-gold-300">
                <span className="absolute -right-8 -top-14 font-display text-[15rem] leading-none text-white/[0.04]" aria-hidden="true">01</span>
                <Newspaper className="relative h-16 w-16 stroke-[1.2]" aria-hidden="true" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-forest-700">A note from the school</p>
                <h2 id="updates-heading" className="mt-4 max-w-xl text-4xl leading-tight sm:text-5xl">
                  Good stories deserve to be told <span className="italic text-forest-700">well.</span>
                </h2>
                <p className="mt-5 max-w-xl leading-7 text-charcoal-600">
                  We’re preparing updates with the academy so the details are accurate and every photograph is approved. In the meantime, ask us directly about school life, admissions or a visit.
                </p>
                <Link to="/contact" className="btn-primary mt-7">
                  Ask the academy <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      <CTASection
        eyebrow="Stay connected"
        title="Curious about life at the academy?"
        description="Send a question to the school team or start an admissions enquiry."
        primary={{ label: 'Contact the School', href: '/contact' }}
        secondary={{ label: 'Admissions', href: '/admissions' }}
        variant="charcoal"
      />
    </>
  );
}

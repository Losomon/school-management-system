import { Link } from 'react-router-dom';
import { ArrowRight, Newspaper } from 'lucide-react';
import { CTASection, Head, SectionHeading } from '@/components';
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
      <section className="relative flex min-h-[65svh] items-end overflow-hidden bg-forest-900" aria-labelledby="news-heading">
        <img
          src={publicImages.cultural}
          alt="Illustrative stock photo of a community activity"
          className="absolute inset-0 h-full w-full object-cover opacity-60"
          loading="eager"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-forest-900/55 to-forest-900/10" />
        <div className="container-site relative z-10 pb-16 pt-24 sm:pb-24 lg:pb-28">
          <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-gold-300">News & events · {siteInfo.address}</p>
          <h1 id="news-heading" className="max-w-4xl text-5xl font-medium leading-[1.05] text-white sm:text-6xl lg:text-7xl">
            The next chapter <span className="font-display italic text-gold-300">starts here.</span>
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/80 sm:text-lg">
            Notes from school life, learning and the community — shared as academy-approved stories become available.
          </p>
        </div>
      </section>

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
                      <img src={article.image} alt="" loading="lazy" />
                    </div>
                    <div className="news-card-content">
                      <p className="text-xs font-semibold uppercase tracking-wider text-forest-700">{article.category} · {article.date}</p>
                      <h2 className="mt-3 text-2xl">{article.title}</h2>
                      <p className="text-sm text-charcoal-600">{article.excerpt}</p>
                      <Link to={`/news/${article.slug}`} className="news-card-link mt-auto">
                        Read story <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="mx-auto grid max-w-5xl gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
              <div className="relative flex min-h-64 items-center justify-center overflow-hidden rounded-[2rem] bg-forest-800 p-12 text-gold-300">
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

/*
 * News & Events — Gospel Victory Academy
 * Editorial news listing. Articles are placeholders pending school content.
 */

import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Calendar, Newspaper } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  Head,
} from '@/components';
import { fadeIn } from '@/lib/animation';
import { newsItems } from '@/content/site';

export function News() {
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const featured = newsItems[0];
  const latest = newsItems.slice(1);

  const categoryIcons: Record<string, typeof Newspaper> = {
    Announcement: Newspaper,
    Event: Calendar,
    Community: Users,
  };

  return (
    <>
      <Head
        title="News & Events"
        description="News and events from Gospel Victory Academy in Mathare, Nairobi."
        path="/news"
        image="/images/og-default.jpg"
      />
      {/* Hero */}
      <section ref={heroRef} className="relative overflow-hidden" aria-labelledby="news-heading">
        <div className="absolute inset-0 z-0">
          <img
            src={unsplash('photo-1504674900291-31f36276ce9a')}
            alt="Gospel Victory Academy news and community"
            className="h-[500px] sm:h-[700px] w-full object-cover animate-slow-zoom"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-800/40 to-transparent" />
        </div>
        <div className="relative z-10 container-site px-4 sm:px-6 lg:px-8 py-20 sm:py-32 lg:py-40 text-center">
          <span className="section-eyebrow mx-auto mb-4">News & Events</span>
          <h1 id="news-heading" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight mb-6">
            Stories From Our Learning Community.
          </h1>
          <p className="text-lg sm:text-xl text-gold-100/90 max-w-2xl mx-auto leading-relaxed mb-10">
            Selected news articles and school announcements from Gospel Victory Academy.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/contact" className="btn-gold">Contact the School</Link>
            <Link to="/admissions" className="btn-outline border-white text-white hover:bg-white/10">Admissions</Link>
          </div>
        </div>
      </section>

      {/* Featured story */}
      <section className="section bg-white" aria-labelledby="featured-heading">
        <div className="container-site">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
            <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-xl border border-charcoal-100 sticky top-24">
              <img
                src={featured.image}
                alt={featured.title}
                className="h-full w-full object-cover"
                loading="eager"
              />
            </div>
            <div className="pt-8 lg:pt-0">
              <SectionHeading
                eyebrow="Featured Story"
                title={featured.title}
                description={featured.excerpt}
                reveal
              />
              <div className="mt-8 flex items-center gap-4 text-sm text-charcoal-500">
                <div className="flex items-center gap-1.5">
                  <Calendar className="h-4 w-4" aria-hidden="true" />
                  <span>{featured.date}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Star className="h-4 w-4 text-charcoal-400" aria-hidden="true" />
                  <span>{featured.category}</span>
                </div>
              </div>
              <div className="mt-8">
                <Link to={`/news/${featured.slug}`} className="btn-primary inline-flex items-center gap-2">
                  Read Story
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Latest articles */}
      <section className="section bg-ivory-50" aria-labelledby="latest-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Latest Announcements"
            title="Recent News from the Academy."
            description="Keep up to date with school events and announcements."
            reveal
          />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 mt-14 sm:mt-20">
            {latest.map((article) => {
              const Icon = categoryIcons[article.category] ?? Newspaper;
              return (
                <article key={article.slug} className="news-card group">
                  <div className="news-card-image">
                    <img src={article.image} alt={article.title} loading="lazy" />
                  </div>
                  <div className="news-card-content">
                    <div className="news-card-meta">
                      <div className="flex items-center gap-1.5">
                        <Icon className="h-4 w-4 text-charcoal-400" aria-hidden="true" />
                        <span className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">{article.category}</span>
                      </div>
                      <span className="text-xs text-charcoal-400">{article.date}</span>
                    </div>
                    <h3 className="news-card-title">{article.title}</h3>
                    <p className="news-card-excerpt">{article.excerpt}</p>
                    <Link to={`/news/${article.slug}`} className="news-card-link">
                      Read story
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="text-center mt-12 sm:mt-16">
            <Link to="/contact" className="btn-outline inline-flex items-center gap-2">
              Contact the School
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      {/* CTA */}
      <CTASection
        eyebrow="News & Events"
        title="Stay Connected With Our Community."
        description="Contact the academy for the latest updates and upcoming events."
        primary={{ label: 'Contact the School', href: '/contact' }}
        secondary={{ label: 'Admissions', href: '/admissions' }}
        variant="charcoal"
      />
    </>
  );
}

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

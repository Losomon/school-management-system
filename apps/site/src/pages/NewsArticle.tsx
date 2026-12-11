/*
 * News article — Gospel Victory Academy
 * Individual article page with related stories and sharing.
 */

import { useEffect, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, ChevronLeft, Calendar, Share2, Mail, Facebook, X, Newspaper } from 'lucide-react';
import {
  SectionHeading,
  ScrollReveal,
  CTASection,
  Head,
} from '@/components';
import { fadeIn } from '@/lib/animation';
import { newsItems } from '@/content/site';

export function NewsArticle() {
  const { slug } = useParams();
  const article = newsItems.find((a) => a.slug === slug);
  const heroRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fadeIn(heroRef.current, { duration: 0.9 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!article) {
    return (
      <>
        <Head title="Article Not Found" description="The article you are looking for could not be found." path="/news" noIndex />
        <section className="section py-24 text-center">
          <div className="container-site">
            <h2 className="text-3xl font-semibold text-charcoal-900 mb-4">Article Not Found</h2>
            <p className="text-charcoal-600 mb-6">The article you're looking for could not be found.</p>
            <Link to="/news" className="btn-outline">Back to News</Link>
        </div>
      </section>
      </>
    );
  }

  const related = newsItems.filter((a) => a.slug !== slug).slice(0, 3);

  const shareUrl = `${window.location.origin}${window.location.pathname}`;
  const shareText = encodeURIComponent(`${article.title} — ${siteInfo.name}`);

  return (
    <>
      <Head
        title={article.title}
        description={article.excerpt}
        path={`/news/${article.slug}`}
        image={article.image}
        type="article"
      />
      {/* Article Hero */}
      <section ref={heroRef} className="relative overflow-hidden" aria-labelledby="article-heading">
        <div className="absolute inset-0 z-0">
          <img
            src={article.image}
            alt={article.title}
            className="h-[500px] sm:h-[700px] w-full object-cover animate-slow-zoom"
            loading="eager"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-forest-900/80 via-forest-800/40 to-transparent" />
        </div>
        <div className="relative z-10 container-site px-4 sm:px-6 lg:px-8 py-20 sm:py-32 lg:py-40">
          <nav className="flex items-center gap-2 text-sm text-gold-200 mb-8" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-white transition-colors">Home</Link>
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <Link to="/news" className="hover:text-white transition-colors">News</Link>
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            <span className="text-white font-medium">{article.title}</span>
          </nav>

          <div className="flex items-center gap-2 mb-4">
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-medium bg-forest-100 text-forest-700">
              {article.category}
            </span>
            <span className="text-xs text-gold-300/90">{article.date}</span>
          </div>
          <h1 id="article-heading" className="text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight mb-6">
            {article.title}
          </h1>
          <p className="text-lg sm:text-xl text-gold-100/90 leading-relaxed max-w-2xl">
            {article.excerpt}
          </p>
        </div>
      </section>

      {/* Article Content */}
      <section className="section bg-white" aria-labelledby="content-heading">
        <div className="container-site">
          <article className="max-w-2xl mx-auto">
            <div
              id="content-heading"
              className="prose prose-lg text-charcoal-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: article.content }}
            />
            <div className="mt-12 pt-8 border-t border-charcoal-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <Share2 className="h-5 w-5 text-charcoal-500" aria-hidden="true" />
                <span className="text-sm font-medium text-charcoal-900">Share this story</span>
              </div>
              <div className="flex gap-3">
                <a
                  href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg text-charcoal-400 hover:text-forest-700 hover:bg-charcoal-100 transition-colors"
                  aria-label="Share on Facebook"
                >
                  <Facebook className="h-5 w-5" />
                </a>
                <a
                  href={`https://x.com/intent/tweet?text=${shareText}&url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 rounded-lg text-charcoal-400 hover:text-forest-700 hover:bg-charcoal-100 transition-colors"
                  aria-label="Share on X"
                >
                  <X className="h-5 w-5" />
                </a>
                <a
                  href={`mailto:?subject=${shareText}&body=${encodeURIComponent(shareUrl)}`}
                  className="p-2 rounded-lg text-charcoal-400 hover:text-forest-700 hover:bg-charcoal-100 transition-colors"
                  aria-label="Share via email"
                >
                  <Mail className="h-5 w-5" />
                </a>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* Related stories */}
      <section className="section bg-ivory-50" aria-labelledby="related-heading">
        <div className="container-site">
          <SectionHeading
            eyebrow="Related Stories"
            title="More From Our Community."
            description="Related news and announcements."
            reveal
          />
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 mt-14 sm:mt-20">
            {related.map((item) => (
              <article key={item.slug} className="news-card group">
                <div className="news-card-image">
                  <img src={item.image} alt={item.title} loading="lazy" />
                </div>
                <div className="news-card-content">
                  <div className="news-card-meta">
                    <span className="text-xs font-medium text-charcoal-500 uppercase tracking-wider">{item.category}</span>
                    <span className="text-xs text-charcoal-400">{item.date}</span>
                  </div>
                  <h3 className="news-card-title">{item.title}</h3>
                  <p className="news-card-excerpt">{item.excerpt}</p>
                  <Link to={`/news/${item.slug}`} className="news-card-link">
                    Read story
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Back CTA */}
      <CTASection
        eyebrow="News & Events"
        title="Stay Connected With Our Community."
        description="Contact the academy for the latest updates and upcoming events."
        primary={{ label: 'Contact the School', href: '/contact' }}
        secondary={{ label: 'All News', href: '/news' }}
        variant="charcoal"
      />
    </>
  );
}

const siteInfo = {
  name: 'Gospel Victory Academy',
};

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

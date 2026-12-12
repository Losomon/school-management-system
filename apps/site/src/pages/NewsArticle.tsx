/*
 * News article — Gospel Victory Academy
 * Individual article page with related stories and sharing.
 */

import { Link, useParams } from 'react-router-dom';
import { ArrowRight, Share2, Mail, Facebook, X } from 'lucide-react';
import {
  SectionHeading,
  CTASection,
  Head,
  PageHero,
} from '@/components';
import { newsItems, siteInfo } from '@/content/site';

export function NewsArticle() {
  const { slug } = useParams();
  const article = newsItems.find((a) => a.slug === slug);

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
      <PageHero
        id="article-heading"
        eyebrow={`${article.category} · ${article.date}`}
        title={article.title}
        description={article.excerpt}
        image={article.image}
        alt={article.title}
        breadcrumb={[{ label: 'Home', href: '/' }, { label: 'News', href: '/news' }, { label: article.title }]}
      />

      {/* Article Content */}
      <section className="section bg-white" aria-labelledby="content-heading">
        <div className="container-site">
          <article className="max-w-2xl mx-auto">
            <div
              id="content-heading"
              className="site-prose"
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
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-charcoal-500 hover:text-forest-700 hover:bg-charcoal-100 transition-colors"
                  aria-label="Share on Facebook"
                >
                  <Facebook className="h-5 w-5" />
                </a>
                <a
                  href={`https://x.com/intent/tweet?text=${shareText}&url=${encodeURIComponent(shareUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-charcoal-500 hover:text-forest-700 hover:bg-charcoal-100 transition-colors"
                  aria-label="Share on X"
                >
                  <X className="h-5 w-5" />
                </a>
                <a
                  href={`mailto:?subject=${shareText}&body=${encodeURIComponent(shareUrl)}`}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full text-charcoal-500 hover:text-forest-700 hover:bg-charcoal-100 transition-colors"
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
      <section className="section bg-ivory-100" aria-labelledby="related-heading">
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
                    {item.category}<span className="news-card-date">{item.date}</span>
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


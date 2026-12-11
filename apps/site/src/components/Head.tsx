/*
 * Head — per-page SEO meta, Open Graph, canonical URL and structured data.
 */

import { useEffect, useRef } from 'react';

interface HeadProps {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: 'website' | 'article';
  canonical?: string;
  noIndex?: boolean;
}

export function Head({ title, description, path, image, type = 'website', canonical, noIndex }: HeadProps) {
  const defaultTitle = 'Gospel Victory Academy — Every Child. Every Possibility. Every Future.';
  const defaultDescription =
    'A community-focused CBC school in Mathare, Nairobi, founded by Pastor Jennifer Jomo. Building knowledge, nurturing character and creating opportunities for every learner.';
  const siteUrl = 'https://gospelvictory.ac.ke';
  const fullCanonical = canonical ?? `${siteUrl}${path}`;
  const fullTitle = title ? `${title} | Gospel Victory Academy` : defaultTitle;

  useEffect(() => {
    document.title = fullTitle;

    const setMeta = (name: string, value: string) => {
      let el = document.querySelector(`meta[name="${name}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('name', name);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    const setProp = (prop: string, value: string) => {
      let el = document.querySelector(`meta[property="${prop}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute('property', prop);
        document.head.appendChild(el);
      }
      el.setAttribute('content', value);
    };

    setMeta('description', description);
    setMeta('robots', noIndex ? 'noindex,nofollow' : 'index,follow');
    setProp('og:title', fullTitle);
    setProp('og:description', description);
    setProp('og:type', type);
    setProp('og:url', fullCanonical);
    setProp('og:image', image ?? `${siteUrl}/images/og-default.jpg`);
    setProp('og:site_name', 'Gospel Victory Academy');
    setProp('twitter:title', fullTitle);
    setProp('twitter:description', description);
    setProp('twitter:image', image ?? `${siteUrl}/images/og-default.jpg`);
    setProp('twitter:card', 'summary_large_image');

    // Canonical link
    let link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', fullCanonical);

    // Structured data — EducationalOrganization
    const existing = document.getElementById('gva-schema');
    if (existing) existing.remove();
    const schema = document.createElement('script');
    schema.id = 'gva-schema';
    schema.type = 'application/ld+json';
    schema.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'School',
      name: 'Gospel Victory Academy',
      url: siteUrl,
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Mathare',
        addressRegion: 'Nairobi',
        addressCountry: 'KE',
      },
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+254 700 000 000',
        contactType: 'admissions',
        email: 'info@gospelvictory.ac.ke',
      },
    });
    document.head.appendChild(schema);

    return () => {
      // leave schema in place; not removing on unmount to avoid flash
    };
  }, [title, description, path, image, type, canonical, noIndex, fullTitle, fullCanonical]);

  return null;
}

export default Head;

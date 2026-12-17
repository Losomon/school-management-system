import type { SlotId } from '../data/photos';
import { SHOW_SAMPLES } from './site';

export interface NewsEntry {
  slug: string;
  title: string;
  summary: string;
  date: string;
  category: string;
  imageSlot: SlotId;
  sample: boolean;
  /** Astro renders the markdown body with this component */
  Content: any; // eslint-disable-line @typescript-eslint/no-explicit-any
}

/**
 * NEWS CONTENT: one Markdown file per story in src/content/news/. Frontmatter:
 *   title, summary, date (YYYY-MM-DD), category, image (a photo slot id, optional), sample (true only for demo stories)
 * Sample stories are hidden unless PUBLIC_SHOW_SAMPLE_CONTENT=true, so real visitors never see invented news.
 */
const modules = import.meta.glob('/src/content/news/*.md', { eager: true }) as Record<
  string,
  { frontmatter: Record<string, string | boolean>; Content: unknown }
>;

export const NEWS_CATEGORIES = ['Announcements', 'Events', 'Academics', 'Community'] as const;

export function allNews(): NewsEntry[] {
  return Object.entries(modules)
    .map(([file, m]) => {
      const f = m.frontmatter;
      return {
        slug: file.split('/').pop()!.replace(/\.md$/, ''),
        title: String(f.title),
        summary: String(f.summary ?? ''),
        date: String(f.date),
        category: String(f.category ?? 'Announcements'),
        imageSlot: (f.image as SlotId) ?? 'news-default',
        sample: f.sample === true,
        Content: m.Content,
      } satisfies NewsEntry;
    })
    .filter((n) => SHOW_SAMPLES || !n.sample)
    .sort((a, b) => b.date.localeCompare(a.date));
}

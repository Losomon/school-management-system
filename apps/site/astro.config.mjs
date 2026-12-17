import sitemap from '@astrojs/sitemap';
import { defineConfig } from 'astro/config';

// TODO(school): set PUBLIC_SITE_URL to the real domain before launch (canonical URLs, sitemap, social cards use it).
const site = process.env.PUBLIC_SITE_URL || 'https://gospelvictoryacademy.example';

export default defineConfig({
  site,
  outDir: process.env.ASTRO_OUT_DIR || 'dist',
  trailingSlash: 'always',
  build: { format: 'directory' },
  integrations: [sitemap({ filter: (page) => !/\/(error|404)\/$/.test(page) })],
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' },
});

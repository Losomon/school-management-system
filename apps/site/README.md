# Gospel Victory Academy: public website (`apps/site`)

A complete public website for Gospel Victory Academy (CBC school, Mathare, Nairobi): 16 pages, a "window-dock" navigation, an editorial design with an arch motif, a GSAP motion system, a gallery with lightbox, and real enquiry forms connected to the school's API.

**Stack:** Astro 7 (static output) · GSAP + ScrollTrigger · plain CSS design tokens · self-hosted Playfair Display + Manrope · TypeScript. Node ≥ 22.23.4.

## Run it

```bash
pnpm install
pnpm --filter @hsms/site dev          # http://localhost:4321  (review mode: sample content + review images visible)
pnpm --filter @hsms/site build        # production build into dist/ (sample content OFF)
pnpm --filter @hsms/site test         # 54 tests; builds a review AND a production site first
pnpm --filter @hsms/site audit        # SEO, headings, links, anchors, axe, contrast over the built pages
pnpm --filter @hsms/site typecheck    # astro check
```

## Pages
Home · About Us · Academics · Admissions · Student Life · Facilities · News & Events (+ article template) · Gallery · Contact · Safeguarding · Privacy Policy · Terms of Service · 404 · Error. All share one layout, header, footer, lightbox and design tokens.

## The two modes (important)
| | Review mode (`pnpm dev`) | Production (`pnpm build`) |
|---|---|---|
| Sample news articles | shown, labelled **SAMPLE** | **not built** |
| Placeholder photo tiles / online review images | shown with a "rights pending" flag | **never shown**; no hotlinks |
| "Awaiting school confirmation" markers | shown | hidden (set `PUBLIC_SHOW_PLACEHOLDERS=false` at launch) |
| Enquiry forms | send to `PUBLIC_API_URL` | send only if `PUBLIC_API_URL` is set, otherwise say honestly nothing is sent |

Tests prove the production build contains no review images, sample content, "awaiting" markers or unconfirmed contact details.

## Configuration (`.env`, see `.env.example`)
`PUBLIC_SITE_URL` (canonical URLs, sitemap, social cards) · `PUBLIC_API_URL` (enquiry backend) · `PUBLIC_PORTAL_URL` (optional footer link) · `PUBLIC_SHOW_PLACEHOLDERS` · `PUBLIC_SHOW_SAMPLE_CONTENT`. All values are public; never put secrets here.

## Where things live
```text
src/
├── data/        school.ts (every fact; null until confirmed) · nav.ts · photos.ts (image slots) · gallery.ts · faqs.ts · cbc.ts · events.ts
├── components/  Header (window dock) · Footer · Hero · Photo · Gallery · Lightbox · FilmStrip · EnquiryForm · FAQ · Journey · Motto …
├── pages/       one file per page; news/[slug].astro is the article template
├── content/news one Markdown file per news story
├── scripts/     ui.ts (testable interactions) · motion.ts (GSAP) · main.ts (boot after each page transition)
├── styles/      tokens.css (colours, type, motion) · global.css
└── assets/photos/   drop real photographs here
```

## The six things the school will do
1. **Fill in facts:** edit `src/data/school.ts` (phone, email, address, vision, values, history…). Everything updates; nothing is invented. See `CONTENT-NEEDED.md`.
2. **Replace photos:** save `<slot-id>.jpg` into `src/assets/photos/` (slot ids and what to photograph are in `src/data/photos.ts`). The site makes AVIF/WebP at four widths automatically. Real photos always win over the online review images. Add alt text edits in `photos.ts`.
3. **Add the logo:** save `logo.svg` (or `.png`) as `src/assets/brand/logo.svg`; replace `public/favicon.svg`; regenerate social cards with `node scripts/make-og.mjs` or drop a real `public/og-default.png` (1200×630).
4. **Publish news:** add `src/content/news/<slug>.md` with `title, summary, date, category, image` (a photo slot id). No code needed. See the two sample files.
5. **Gallery:** add photos as `gallery-01.jpg … gallery-12.jpg` and edit the captions and categories in `src/data/gallery.ts`.
6. **Go live:** set the env values, set `PUBLIC_SHOW_PLACEHOLDERS=false`, remove the online review entries from `CANDIDATES` in `photos.ts`, build, deploy `dist/` to any static host (Netlify, Vercel, Cloudflare Pages, S3).

## Enquiry forms
`EnquiryForm` posts to `{PUBLIC_API_URL}/public/enquiries` (built in `apps/api`: validated, rate-limited, honeypot, stored, staff triage at `/enquiries`). Requirements: the site's origin must be in the API's `CORS_ORIGIN`; set `ENQUIRY_NOTIFY_EMAIL` and a real mail provider so staff are told. If the API is not configured the form says nothing is being sent: it never fakes success.

## Design and motion
- **Identity:** forest green `#153D32`, gold `#D9AF62`, ivory `#F8F6F0`, charcoal `#242824`. Gold is never used as text on light backgrounds (contrast); `gold-ink #7A5A14` is used instead. Contrast pairs are verified in `pnpm audit`.
- **Motif:** the arch (a doorway, a window, a rising sun), used for portraits, menus, frames.
- **Navigation:** floating capsule with a sliding gold bead that follows hover and focus, arch "window" submenus, scroll-progress line, hides on scroll down and returns on scroll up, full-screen circular-reveal menu on mobile.
- **Motion:** preloader (first visit only, ≤ 1.6 s) → hero line reveals and slow image zoom → staggered reveals, image masks, parallax depth → scroll-lit motto → pinned CBC journey (desktop) → timeline fill → gallery re-entry on filter. Honours `prefers-reduced-motion`: no animation and everything visible. If scripts fail, a failsafe reveals all content after 4.5 s.
- **First-time visitors:** a "Where would you like to start?" chooser, breadcrumbs, a floating enquiry button that hides when the form is on screen, back-to-top, reading progress on articles.

## Quality gates (all currently pass)
`astro check` 0 errors · 54 tests (interaction behaviour on the real built markup, form states, content-integrity of production) · `audit`: 16 pages for titles, descriptions, canonicals, Open Graph, one h1, heading order, landmarks, alt text, labels, unique ids, **every internal link and #anchor**, JSON-LD, sitemap, robots, axe-core, brand contrast.

## Not yet verified (honest list)
- **No real browser was available**, so the visual result, animation feel, and cross-browser behaviour have **not been seen**. Test on a real phone and laptop (Chrome, Safari, Firefox) before launch.
- Lighthouse / Core Web Vitals have not been measured. Shipped weight is small (about 54 KB gzipped JavaScript, 13 KB CSS, ~100 KB fonts).
- Screen-reader testing by a person is still needed.

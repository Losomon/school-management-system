# apps/site: public website and online admissions (no login)

One public experience, two surfaces: the **school website** and the **online admissions portal**. It is separate from `apps/web` so pages are fast, indexable and cacheable, but it uses the same API (`/public/*` endpoints) and the same design tokens.

**Recommended stack:** Astro (static-first, React islands for the application form) or Next.js. Pick one in `docs/adr/` before building.

```text
apps/site/
├── public/                 favicons, social images, robots.txt
└── src/
    ├── pages/              index · about · academics · admissions (index, apply, status) · news · events · gallery · contact · policies
    ├── layouts/            SiteLayout (header, footer, language switch)
    ├── components/         Hero, NewsCard, EventList, Gallery, ApplicationWizard, ContactForm
    ├── content/            build-time content fetched from /public/*
    └── styles/             imports ../../web/src/design-system/tokens/tokens.css
```
Details: `docs/design/PUBLIC-SITE-AND-ADMISSIONS.md`.

# PUBLIC-SITE-AND-ADMISSIONS.md: the 2 public surfaces (`apps/site`)

## Purpose and approach
One public experience, two surfaces: the **school website** (#20) and the **online admission portal** (#21). Separate app from `apps/web` for speed, SEO and caching; same API (`/public/*`) and same design tokens.

| Option | Pros | Cons |
|---|---|---|
| **Astro** (recommended) | Static-first, tiny JS, React islands for the application form | New tool |
| Next.js | One React stack, SSR/ISR | Heavier |
Record the choice as an ADR before building.

## Site map
```text
/                     Home: hero, welcome, key facts, latest news, upcoming events, Apply · Portal login
/about                History, mission/vision/values, leadership, facilities
/academics            CBC levels, learning areas, pathways (STEM, Social Sciences, Arts & Sports), co-curricular
/admissions           Process, requirements, key dates, fees summary, FAQ → /admissions/apply
/admissions/apply     Application wizard
/admissions/status    Track by reference number
/news · /news/[slug]  Articles
/events               Public calendar (+ ICS download)
/gallery              Albums (consented photos only)
/contact              Map, phones, form
/policies             Privacy, safeguarding, terms
```

## Design signature
Warmer and more editorial than the app: larger type, generous whitespace, real photography (consented), school colours via tokens, trust cues (accreditation, contact, location). Mobile-first; text over images always contrast-checked; no autoplay media.

## Online admission portal
**Wizard steps:** 1 Learner → 2 Guardians → 3 Previous school and documents → 4 Consent and privacy → 5 Review and submit → Confirmation (reference number).
**Design rules:** one question group per screen on mobile; progress indicator; save-and-resume link by email/SMS; inline validation in plain language; upload progress with size/type hints; large touch targets; no account required to apply; confirmation by email/SMS; status page shows a human-readable timeline (Received → Under review → Interview → Offer → Decision).
**Staff side:** the Admissions Officer uses the **Desk** family pipeline in `apps/web`.
**Rules:** required consent checkboxes; duplicate detection; intake capacity and closing dates shown; spam protection (rate limit, CAPTCHA, honeypot); virus-scanned uploads; applicant data retention message shown on the form.

## Content and editing
Staff edit pages, news, events and gallery in the **Studio** family (Website Editor). Gallery photos require recorded guardian consent. Rich text is sanitised. SEO fields (title, description, social image) per page.

## SEO, performance, accessibility
Server-rendered/static HTML, semantic headings, sitemap and robots, Open Graph, structured data (School/EducationalOrganization), image alt text required, Lighthouse ≥ 90 on all four categories, LCP ≤ 2.5 s on 4G, WCAG 2.1 AA, Kiswahili option.

## Security and privacy
Read-only public API with field whitelists and caching; no authenticated data; strict CSP; privacy notice and consent text approved by the school; retention job for unsuccessful applications (see `SECURITY.md` §10A).

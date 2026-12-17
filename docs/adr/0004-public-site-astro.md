# ADR 0004: Public website is a separate Astro app with honest forms and gated review content

**Status:** Accepted

**Context:** The public site needs excellent SEO, speed and editorial design, and must never publish invented facts, unlicensed photos of children, or forms that pretend to send.

**Decision:** `apps/site` is a static Astro app (Astro 7, GSAP for motion, plain CSS tokens). It reads all facts from `src/data/school.ts` (null until confirmed) and all pictures through named photo slots. Review content (sample news, placeholder art, online review images) appears only when `PUBLIC_SHOW_SAMPLE_CONTENT=true` and is excluded from production builds; tests enforce this. Enquiry forms post to the HSMS API (`/public/enquiries`) and state plainly when no backend is configured.

**Consequences:** The school can launch with only confirmed content, and filling in `school.ts` and the photo folder completes the site without code changes. Two builds run in tests (review and production). Visual QA still needs real browsers.

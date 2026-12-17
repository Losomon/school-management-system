# Content needed from Gospel Victory Academy

Nothing below has been invented. Each item shows an "awaiting school confirmation" marker in review mode. Send this list to the Principal.

## 1. Facts to confirm (edit `src/data/school.ts`)
| Item | Used on | Notes |
|---|---|---|
| Phone, WhatsApp, email | Footer, Contact, Admissions, menu | Clickable links appear only when filled |
| Full street address, Google Maps link and embed URL | Contact, schema.org | Enables the map and directions |
| Office hours | Contact, footer | |
| Official vision and mission statements | About | Exact approved wording |
| Core values (title + one sentence each) | About | |
| Founding story | About, Home | Approved by the school; the founder is named in the brief |
| Pastor Jennifer Jomo's biography + **her permission** for a portrait | Home, About | |
| Leadership team (names, roles, photos) | About | Optional |
| Milestones (year, title, sentence) | About timeline | Only verified dates |
| Verified figures (learners, years, etc.) | About "Our impact" | Counters appear only when supplied |
| Stages the academy offers (PP, Lower/Upper Primary, Junior, Senior) | Home, Academics | Confirmed stages are highlighted |
| Learning areas actually taught | Academics | Placeholder list shows general CBC areas |
| Classes currently accepting applications | Admissions, form | |
| Admission requirements (documents/information) | Admissions | Do not list until confirmed |
| Real admissions steps | Admissions | The five steps shown are a proposal |
| How school visits are arranged | Admissions, Contact | |
| Approved FAQ answers (6 are waiting) | Admissions, Contact | See `src/data/faqs.ts` |
| Facilities that really exist (classrooms, library, ICT, science, sports) | Facilities | Unlisted facilities are hidden in production |
| Activities offered (sports, arts, clubs, events) | Student Life | Same rule |
| Safeguarding: commitment statement, reporting contact, designated officer, policy | Safeguarding | Needs the approved policy document |
| Event dates | News & Events | Empty state until supplied |
| Social media links | Footer | Optional |
| Privacy Policy and Terms | Legal pages | Draft written from how the site really works; **have the school or its lawyer approve** and add the data-controller details and retention periods |

## 2. Brand assets
- **Logo** (SVG or high-resolution PNG) and the school's colours if they differ from the brief.
  *No official logo or favicon was found online.* The only public page found, from a partner (Kijabe Children's Education Fund), carries that organisation's own branding, which must not be used as the academy's. A temporary wordmark and favicon are in place.
- Social share image (1200 × 630) with a real photograph.

## 3. Photography (see `src/data/photos.ts`: 41 named slots, each says what to photograph)
Priority photos: founder portrait · school entrance/compound · classroom with learners · teachers · sports/play · creative arts · a school event · 12 gallery photos.
**Rules:** the school must own or be licensed to use each photo; **every identifiable child needs written guardian consent**; write honest alt text.

### Online review images (found, not yet cleared)
Seven photos of the academy's kindergarten graduation are published on `kcefund.org/schools/gospel-victory-academy/` (partner page): `…/wp-content/uploads/2022/06/kindergarten-graduation1.jpeg` to `…7.jpeg`. They are wired in **for design review only** (flagged "Review image · rights pending", never shown in production, never hotlinked in a production build).
To use them for real: get permission from Kijabe Children's Education Fund and/or the photographer, confirm guardian consent for the children shown, download the files, save them as e.g. `hero-home.jpg`, `events.jpg`, `gallery-03.jpg` in `src/assets/photos/`, then delete the matching lines in `CANDIDATES` (`src/data/photos.ts`).
That partner page also contains a short account of the academy; **none of it was copied** onto the site. Check it with the school before reusing any facts.

## 4. Technical
- Real domain name → `PUBLIC_SITE_URL`.
- API address for the enquiry forms → `PUBLIC_API_URL`; add the site's origin to the API's `CORS_ORIGIN`.
- Email address that receives enquiry alerts (`ENQUIRY_NOTIFY_EMAIL`) and a mail provider for the API.
- Hosting account for the static site.

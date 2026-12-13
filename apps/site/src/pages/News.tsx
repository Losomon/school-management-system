/*
 * News & Events — Gospel Victory Academy
 *
 * No stories are published until the academy approves them (see
 * `newsItems` in content/site.ts), so while the feed is empty this page
 * carries the load with honest, evergreen sections instead of a blank
 * notice: a redesigned note from the school, the story topics being
 * prepared (with real photography), direct ways to stay close to the
 * academy, and the verified admissions FAQs. When approved stories are
 * added to `newsItems`, they appear at the top automatically.
 */

import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  GraduationCap,
  MapPin,
  MessageCircle,
  PenLine,
  Quote,
} from 'lucide-react';
import { CTASection, FAQAccordion, Head, PageHero, SectionHeading } from '@/components';
import { publicImages, localSrcSet, imageDimensions } from '@/config/images';
import { siteInfo, newsItems, admissionsFaqs } from '@/content/site';

/** Story topics being prepared with the academy — previews, not published stories. */
const storyTopics = [
  {
    title: 'Everyday Learning',
    description: 'Classrooms where learners are known by name and encouraged to ask questions.',
    image: publicImages.classroom,
    href: '/student-life',
    linkLabel: 'See student life',
  },
  {
    title: 'Sports & Physical Activity',
    description: 'Play and movement that build teamwork, confidence and wellbeing.',
    image: publicImages.sports,
    href: '/gallery',
    linkLabel: 'Browse the gallery',
  },
  {
    title: 'Creative Arts',
    description: 'Art, music and drama that give every learner a voice.',
    image: publicImages.arts,
    href: '/student-life',
    linkLabel: 'See student life',
  },
  {
    title: 'Teamwork & Collaboration',
    description: 'Group projects and shared goals that develop communication and leadership.',
    image: publicImages.students,
    href: '/academics',
    linkLabel: 'Explore academics',
  },
  {
    title: 'School Events',
    description: 'Assemblies, celebrations and community gatherings through the year.',
    image: publicImages.cultural,
    href: '/gallery',
    linkLabel: 'Browse the gallery',
  },
  {
    title: 'Learner Achievements',
    description: 'Progress celebrated at every stage of the CBC learning journey.',
    image: publicImages.graduation,
    href: '/academics',
    linkLabel: 'Explore academics',
  },
];

const approvalSteps = [
  { icon: CheckCircle2, text: 'Every detail confirmed with the academy' },
  { icon: Camera, text: 'Every photograph approved for publication' },
  { icon: PenLine, text: 'Written clearly for families, in good time' },
];

/** Direct ways to stay connected while the story feed is being prepared. */
const stayClose = [
  {
    number: '01',
    icon: MapPin,
    title: 'Arrange a visit',
    description: 'The best way to know the academy is to see it. Ask us to confirm an available time.',
    href: '/contact#contact-form',
    linkLabel: 'Plan a visit',
  },
  {
    number: '02',
    icon: GraduationCap,
    title: 'Start an admissions enquiry',
    description: 'Ask about learning stages, current availability and the next step for your child.',
    href: '/admissions#enquire',
    linkLabel: 'Make an enquiry',
  },
  {
    number: '03',
    icon: MessageCircle,
    title: 'Ask us anything',
    description: 'School life, admissions or a visit — send a message and the team will respond.',
    href: '/contact#contact-form',
    linkLabel: 'Send a message',
  },
];

export function News() {
  const hasStories = newsItems.length > 0;

  return (
    <>
      <Head
        title="News & Events"
        description="News and events from Gospel Victory Academy in Mathare, Nairobi."
        path="/news"
        image={publicImages.cultural}
      />
      <PageHero
        id="news-heading"
        eyebrow={`News & events · ${siteInfo.address}`}
        title={<>The next chapter <span className="italic text-gold-300">starts here.</span></>}
        description="Notes from school life, learning and the community — shared as academy-approved stories become available."
        image={publicImages.cultural}
        alt="The Gospel Victory Academy community at school"
        primary={{ label: 'Ask the Academy', href: '/contact' }}
        secondary={{ label: 'Explore Student Life', href: '/student-life' }}
        breadcrumb={[
          { label: 'Home', href: '/' },
          { label: 'News & Events' },
        ]}
      />

      {/* Note from the school (empty feed) or the published stories themselves. */}
      <section className="section bg-ivory-100" aria-labelledby="updates-heading">
        <div className="container-site">
          {hasStories ? (
            <>
              <SectionHeading
                eyebrow="From the academy"
                title="Stories and updates."
                description="The latest approved news and events from the school community."
              />
              <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {newsItems.map((article) => (
                  <article key={article.slug} className="news-card">
                    <div className="news-card-image">
                      <img
                        src={article.image}
                        srcSet={localSrcSet(article.image)}
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        alt={article.title}
                        loading="lazy"
                        width={imageDimensions(article.image)?.width ?? 800}
                        height={imageDimensions(article.image)?.height ?? 450}
                        decoding="async"
                      />
                    </div>
                    <div className="news-card-content">
                      <p className="news-card-meta">{article.category}<span className="news-card-date">{article.date}</span></p>
                      <h2 className="news-card-title">{article.title}</h2>
                      <p className="news-card-excerpt">{article.excerpt}</p>
                      <Link to={`/news/${article.slug}`} className="news-card-link">
                        Read story <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="relative overflow-hidden rounded-3xl bg-forest-900 shadow-sm">
              <span
                className="pointer-events-none absolute -top-10 right-0 select-none font-display text-[13rem] font-semibold italic leading-none text-white/[0.04]"
                aria-hidden="true"
              >
                News
              </span>
              <div className="grid gap-12 p-8 sm:p-12 lg:grid-cols-12 lg:gap-10 lg:p-16">
                <div className="relative lg:col-span-6">
                  <span className="section-eyebrow-on-dark">A note from the school</span>
                  <Quote className="h-10 w-10 text-gold-400" aria-hidden="true" />
                  <h2 id="updates-heading" className="mt-4 font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
                    Good stories deserve to be told <span className="italic text-gold-300">well.</span>
                  </h2>
                  <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">
                    We’re preparing updates with the academy so the details are accurate and every photograph is
                    approved. In the meantime, ask us directly about school life, admissions or a visit — we would
                    love to hear from you.
                  </p>
                  <p className="mt-6 font-display text-xl italic text-gold-200">— Gospel Victory Academy</p>
                  <div className="mt-8 flex flex-wrap gap-4">
                    <Link to="/contact" className="btn-gold inline-flex items-center gap-2">
                      Ask the academy <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link to="/admissions#enquire" className="btn-outline-light inline-flex items-center gap-2">
                      Admissions enquiry
                    </Link>
                  </div>
                </div>

                <div className="relative lg:col-span-6">
                  <img
                    src={publicImages.cultural}
                    srcSet={localSrcSet(publicImages.cultural)}
                    sizes="(max-width: 1023px) 100vw, 42vw"
                    alt="The Gospel Victory Academy community gathered together at school"
                    className="h-full min-h-72 w-full rounded-2xl object-cover"
                    loading="lazy"
                    decoding="async"
                    width={imageDimensions(publicImages.cultural)?.width}
                    height={imageDimensions(publicImages.cultural)?.height}
                  />
                  <div className="mt-5 rounded-2xl bg-white p-6 shadow-lg sm:absolute sm:-bottom-6 sm:left-6 sm:right-auto sm:mt-0 sm:w-80 lg:-left-10">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-forest-700">
                      How each story is prepared
                    </p>
                    <ul className="mt-4 space-y-3">
                      {approvalSteps.map((step) => (
                        <li key={step.text} className="flex items-start gap-3 text-sm font-medium leading-relaxed text-charcoal-700">
                          <step.icon className="mt-0.5 h-5 w-5 shrink-0 text-gold-600" aria-hidden="true" />
                          {step.text}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Stories in preparation — real photography and topics, honestly labelled. */}
      <section className="section bg-white" aria-labelledby="preparing-heading">
        <div className="container-site">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <SectionHeading
              id="preparing-heading"
              eyebrow="In preparation"
              title="The moments our first stories will tell."
              description="We are preparing updates with the academy across everyday school life. Until they are approved and published, here is a glimpse of what they will celebrate."
              className="mb-0 max-w-2xl"
            />
            <Link to="/gallery" className="btn-outline inline-flex items-center gap-2">
              Browse the gallery <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {storyTopics.map((topic, i) => (
              <article key={topic.title} className="news-card group">
                <div className="news-card-image">
                  <img
                    src={topic.image}
                    srcSet={localSrcSet(topic.image)}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    alt={`${topic.title} at Gospel Victory Academy`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                    width={imageDimensions(topic.image)?.width}
                    height={imageDimensions(topic.image)?.height}
                  />
                </div>
                <div className="news-card-content">
                  <p className="news-card-meta">
                    Story in preparation<span className="news-card-date">No. {String(i + 1).padStart(2, '0')}</span>
                  </p>
                  <h3 className="news-card-title">{topic.title}</h3>
                  <p className="news-card-excerpt">{topic.description}</p>
                  <Link to={topic.href} className="news-card-link">
                    {topic.linkLabel} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Stay close — a dark editorial ledger of direct ways to connect. */}
      <section className="section relative overflow-hidden bg-forest-900" aria-labelledby="stay-close-heading">
        <span
          className="pointer-events-none absolute -bottom-10 left-0 select-none font-display text-[12rem] font-semibold italic leading-none text-white/[0.04] sm:text-[15rem]"
          aria-hidden="true"
        >
          Connect
        </span>
        <div className="container-site relative">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <span className="section-eyebrow-on-dark">Stay close</span>
              <h2 id="stay-close-heading" className="font-display text-4xl font-semibold leading-tight text-white sm:text-5xl">
                In the meantime, <span className="italic text-gold-300">come closer.</span>
              </h2>
              <p className="mt-5 leading-relaxed text-white/75">
                Stories take a little while to prepare properly. Visiting, enquiring and asking questions take
                minutes — and they’re the fastest way to know the academy.
              </p>
            </div>
            <div className="lg:col-span-8">
              {stayClose.map((item) => (
                <Link
                  key={item.number}
                  to={item.href}
                  className="group flex items-center gap-5 border-t border-white/15 py-7 first:border-t-0 first:pt-0 sm:gap-8"
                >
                  <span aria-hidden="true" className="font-display text-2xl font-semibold text-gold-400/80">
                    {item.number}
                  </span>
                  <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-gold-400/60 text-gold-300 transition-colors group-hover:bg-gold-500 group-hover:text-forest-950">
                    <item.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-2xl font-semibold text-white">{item.title}</span>
                    <span className="mt-1 block leading-relaxed text-white/70">{item.description}</span>
                  </span>
                  <span className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-gold-300">
                    <span className="hidden sm:inline">{item.linkLabel}</span>
                    <ArrowUpRight className="h-5 w-5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Good to know — verified admissions FAQs, in case your question is here. */}
      <section className="section bg-white" aria-labelledby="news-faq-heading">
        <div className="container-site grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <SectionHeading
              id="news-faq-heading"
              eyebrow="Good to know"
              title="Questions families ask us."
              description="If you came looking for news, your question may already be answered here — and if not, ask the academy directly."
              className="mb-0"
            />
            <Link to="/contact#contact-form" className="btn-primary mt-8 inline-flex items-center gap-2">
              Ask the academy <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          <FAQAccordion items={admissionsFaqs} />
        </div>
      </section>

      <CTASection
        eyebrow="Stay connected"
        title="Curious about life at the academy?"
        description="Send a question to the school team or start an admissions enquiry."
        primary={{ label: 'Contact the School', href: '/contact' }}
        secondary={{ label: 'Admissions', href: '/admissions' }}
        variant="charcoal"
      />
    </>
  );
}

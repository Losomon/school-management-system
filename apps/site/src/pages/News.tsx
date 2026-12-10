import { Link } from 'react-router-dom';
import {
  Calendar,
  Tag,
  ChevronRight,
  Search,
  Filter,
  ArrowLeft,
  ArrowRight,
  Newspaper,
  Megaphone,
  Award,
  Calendar as CalendarIcon,
  Users,
  BookOpen,
  Shield,
} from 'lucide-react';
import { useState, useMemo } from 'react';

const categories = ['All', 'Announcements', 'Events', 'Achievements', 'Academic', 'Community', 'Sports', 'Arts'];

const newsItems = [
  {
    id: 1,
    title: 'HSMS Students Excel at National Science Fair',
    excerpt: 'Our Junior Secondary team secured 1st place in the Kenya National Science & Engineering Fair with their innovative water purification prototype.',
    category: 'Achievements',
    date: '15 Nov 2024',
    author: 'Dr. James Mwangi',
    image: '/images/news/science-fair.jpg',
    featured: true,
    tags: ['STEM', 'Competition', 'Junior Secondary'],
  },
  {
    id: 2,
    title: 'Annual Cultural Festival Celebrates Kenya\'s Diversity',
    excerpt: 'Two days of music, dance, fashion, and cuisine from 15 Kenyan communities. Over 800 attendees joined our vibrant celebration.',
    category: 'Events',
    date: '28 Oct 2024',
    author: 'Mrs. Grace Wanjiku',
    image: '/images/news/cultural-festival.jpg',
    featured: true,
    tags: ['Culture', 'Community', 'Arts'],
  },
  {
    id: 3,
    title: 'New STEM Innovation Lab Officially Opened',
    excerpt: 'State-of-the-art facility equipped with 3D printers, robotics kits, coding stations, and VR headsets to inspire future innovators.',
    category: 'Academic',
    date: '10 Oct 2024',
    author: 'Mr. Peter Ochieng',
    image: '/images/news/stem-lab.jpg',
    featured: false,
    tags: ['Facilities', 'STEM', 'Innovation'],
  },
  {
    id: 4,
    title: 'Term 3 Fee Structure & Payment Schedule Released',
    excerpt: 'Updated fee schedule for Term 3 2024 now available. Early payment discount of 5% applies until 15th September.',
    category: 'Announcements',
    date: '05 Oct 2024',
    author: 'Finance Office',
    image: '/images/news/fees.jpg',
    featured: false,
    tags: ['Fees', 'Parents', 'Administration'],
  },
  {
    id: 5,
    title: 'HSMS Football Teams Dominate Regional Championships',
    excerpt: 'U13 boys and U15 girls teams both clinch titles. Seven players selected for county development squads.',
    category: 'Sports',
    date: '22 Sep 2024',
    author: 'Sports Department',
    image: '/images/news/football-champs.jpg',
    featured: true,
    tags: ['Football', 'Championship', 'County Selection'],
  },
  {
    id: 6,
    title: 'Parent Workshop: Supporting CBC Learning at Home',
    excerpt: 'Interactive session on competency-based assessment, digital portfolios, and practical strategies for home support.',
    category: 'Community',
    date: '18 Sep 2024',
    author: 'Learning Support',
    image: '/images/news/parent-workshop.jpg',
    featured: false,
    tags: ['Parents', 'CBC', 'Workshop'],
  },
  {
    id: 7,
    title: 'Arts Showcase 2024: "Expressions of Tomorrow"',
    excerpt: 'Visual arts exhibition, drama productions, and music concerts featuring over 200 learner performances across three nights.',
    category: 'Arts',
    date: '12 Sep 2024',
    author: 'Arts Department',
    image: '/images/news/arts-showcase.jpg',
    featured: true,
    tags: ['Arts', 'Performance', 'Exhibition'],
  },
  {
    id: 8,
    title: 'New Boarding House Wing Completed',
    excerpt: 'Modern 48-bed extension with en-suite facilities, study lounges, and dedicated house parent accommodation now operational.',
    category: 'Announcements',
    date: '01 Sep 2024',
    author: 'Administration',
    image: '/images/news/boarding-wing.jpg',
    featured: false,
    tags: ['Boarding', 'Facilities', 'Development'],
  },
  {
    id: 9,
    title: 'Grade 9 Career Week: Exploring Future Pathways',
    excerpt: 'Professionals from 20+ fields including medicine, engineering, law, arts, and entrepreneurship shared insights with learners.',
    category: 'Academic',
    date: '25 Aug 2024',
    author: 'Career Guidance',
    image: '/images/news/career-week.jpg',
    featured: false,
    tags: ['Careers', 'Grade 9', 'Guidance'],
  },
  {
    id: 10,
    title: 'Environmental Club Launches Tree Planting Drive',
    excerpt: 'Target: 500 indigenous trees planted this term. Partnership with Kenya Forest Service and community volunteers.',
    category: 'Community',
    date: '15 Aug 2024',
    author: 'Environmental Club',
    image: '/images/news/tree-planting.jpg',
    featured: false,
    tags: ['Environment', 'Service', 'Clubs'],
  },
  {
    id: 11,
    title: 'KPSEA 2024 Results: 98% Meet or Exceed Expectations',
    excerpt: 'Outstanding performance in Kenya Primary School Education Assessment. Top 5% nationally in Mathematics and Science.',
    category: 'Achievements',
    date: '10 Aug 2024',
    author: 'Academic Office',
    image: '/images/news/kpsea-results.jpg',
    featured: true,
    tags: ['KPSEA', 'Results', 'Excellence'],
  },
  {
    id: 12,
    title: 'Admissions Open for 2025/26 Academic Year',
    excerpt: 'Applications now open for PP1 through Grade 9. Early bird discount available until 28th February 2025.',
    category: 'Announcements',
    date: '01 Aug 2024',
    author: 'Admissions Office',
    image: '/images/news/admissions-2025.jpg',
    featured: false,
    tags: ['Admissions', '2025', 'Early Bird'],
  },
];

const events = [
  {
    id: 1,
    title: 'Term 3 Opening Day',
    date: '26 Aug 2024',
    time: '7:30 AM',
    location: 'School Assembly Hall',
    category: 'Academic',
  },
  {
    id: 2,
    title: 'Parent-Teacher Conferences',
    date: '16–17 Sep 2024',
    time: '2:00–6:00 PM',
    location: 'Classrooms',
    category: 'Community',
  },
  {
    id: 3,
    title: 'Inter-House Sports Day',
    date: '05 Oct 2024',
    time: '8:00 AM – 4:00 PM',
    location: 'Sports Complex',
    category: 'Sports',
  },
  {
    id: 4,
    title: 'Cultural Festival',
    date: '26–27 Oct 2024',
    time: '10:00 AM – 6:00 PM',
    location: 'Main Campus',
    category: 'Arts',
  },
  {
    id: 5,
    title: 'Science & Innovation Fair',
    date: '12 Nov 2024',
    time: '9:00 AM – 3:00 PM',
    location: 'STEM Centre',
    category: 'Academic',
  },
  {
    id: 6,
    title: 'Speech & Prize Giving Day',
    date: '07 Dec 2024',
    time: '9:00 AM',
    location: 'Main Hall',
    category: 'Achievements',
  },
  {
    id: 7,
    title: 'Term 3 Closing Ceremony',
    date: '13 Dec 2024',
    time: '10:00 AM',
    location: 'Assembly Hall',
    category: 'Academic',
  },
  {
    id: 8,
    title: 'Admissions Open Day',
    date: '18 Jan 2025',
    time: '9:00 AM – 2:00 PM',
    location: 'Campus',
    category: 'Community',
  },
];

export function News() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'news' | 'events'>('news');

  const filteredNews = useMemo(() => {
    return newsItems.filter((item) => {
      const matchesCategory = activeCategory === 'All' || item.category === activeCategory;
      const matchesSearch = item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.excerpt.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery]);

  const upcomingEvents = useMemo(() => {
    return events.filter((e) => new Date(e.date.split('–')[0].trim()) >= new Date('2024-08-01'));
  }, []);

  const categoryIcons: Record<string, typeof Newspaper> = {
    Announcements: Megaphone,
    Events: CalendarIcon,
    Achievements: Award,
    Academic: BookOpen,
    Community: Users,
    Sports: Shield,
    Arts: Newspaper,
  };

  return (
    <>
      {/* Page Header */}
      <section className="section bg-gradient-to-b from-brand-50 to-white" aria-labelledby="news-heading">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="section-eyebrow">News & Updates</span>
            <h1 id="news-heading" className="section-title">News & Announcements</h1>
            <p className="section-description">
              Stay informed with the latest school news, upcoming events, learner achievements, and important announcements.
            </p>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="section bg-white" aria-labelledby="filters-heading">
        <div className="container-site">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="relative max-w-md flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                placeholder="Search news, events, announcements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-line bg-white text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-600/20"
                aria-label="Search news and events"
              />
            </div>

            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    activeCategory === cat
                      ? 'bg-brand-700 text-white'
                      : 'bg-white text-ink-600 hover:bg-brand-50 hover:text-brand-700 border border-line'
                  }`}
                  aria-pressed={activeCategory === cat}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* View Toggle */}
          <div className="mt-6 flex items-center justify-center gap-2" role="tablist" aria-label="View mode">
            <button
              role="tab"
              aria-selected={viewMode === 'news'}
              onClick={() => setViewMode('news')}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'news' ? 'bg-brand-700 text-white' : 'text-ink-600 hover:bg-brand-50'
              }`}
            >
              <Newspaper className="inline h-4 w-4 mr-2" aria-hidden="true" />
              News & Articles
            </button>
            <button
              role="tab"
              aria-selected={viewMode === 'events'}
              onClick={() => setViewMode('events')}
              className={`px-5 py-2 rounded-lg text-sm font-medium transition-all ${
                viewMode === 'events' ? 'bg-brand-700 text-white' : 'text-ink-600 hover:bg-brand-50'
              }`}
            >
              <CalendarIcon className="inline h-4 w-4 mr-2" aria-hidden="true" />
              Upcoming Events
            </button>
          </div>
        </div>
      </section>

      {/* News Grid */}
      {viewMode === 'news' && (
        <section className="section bg-canvas" aria-labelledby="articles-heading">
          <div className="container-site">
            <div className="grid gap-8 lg:grid-cols-12">
              {/* Featured Article */}
              {filteredNews.filter((n) => n.featured).slice(0, 1).map((article) => (
                <article key={article.id} className="lg:col-span-6 site-card">
                  <Link to={`/news/${article.id}`} className="block">
                    <div className="relative aspect-video overflow-hidden rounded-t-2xl bg-slate-200">
                      <img
                        src={article.image}
                        alt=""
                        className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-4 left-4 badge badge-primary">{article.category}</span>
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-4 text-sm text-ink-500 mb-3">
                        <time dateTime={article.date}>
                          <Calendar className="h-4 w-4" aria-hidden="true" />
                          {article.date}
                        </time>
                        <span>By {article.author}</span>
                      </div>
                      <h2 className="text-2xl font-bold text-ink-900 mb-3 line-clamp-2">{article.title}</h2>
                      <p className="text-ink-600 mb-4">{article.excerpt}</p>
                      <div className="flex flex-wrap gap-2 mb-4">
                        {article.tags.map((tag) => (
                          <span key={tag} className="badge badge-slate text-xs">{tag}</span>
                        ))}
                      </div>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800 transition-colors">
                        Read more
                        <ChevronRight className="h-4 w-4" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </article>
              ))}

              {/* Regular Articles */}
              {filteredNews.filter((n) => !n.featured).map((article) => (
                <article key={article.id} className="lg:col-span-6 site-card">
                  <Link to={`/news/${article.id}`} className="block">
                    <div className="relative aspect-video overflow-hidden rounded-t-2xl bg-slate-200">
                      <img
                        src={article.image}
                        alt=""
                        className="h-full w-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                      <span className="absolute top-3 left-3 badge badge-primary text-xs">{article.category}</span>
                    </div>
                    <div className="p-5">
                      <div className="flex items-center gap-3 text-xs text-ink-500 mb-2">
                        <time dateTime={article.date}>
                          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                          {article.date}
                        </time>
                      </div>
                      <h3 className="text-lg font-semibold text-ink-900 mb-2 line-clamp-2">{article.title}</h3>
                      <p className="text-ink-600 text-sm mb-3 line-clamp-2">{article.excerpt}</p>
                      <span className="inline-flex items-center gap-1 text-sm font-medium text-brand-700 hover:text-brand-800 transition-colors">
                        Read more
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                </article>
              ))}

              {/* No Results */}
              {filteredNews.length === 0 && (
                <div className="lg:col-span-12 text-center py-16">
                  <Newspaper className="h-16 w-16 text-slate-300 mx-auto mb-4" aria-hidden="true" />
                  <h3 className="text-lg font-medium text-ink-900 mb-2">No articles found</h3>
                  <p className="text-ink-500">Try adjusting your search or filter criteria.</p>
                </div>
              )}
            </div>

            {/* Pagination */}
            <div className="mt-10 flex items-center justify-center gap-2">
              <button className="pagination-btn" aria-label="Previous page" disabled>
                <ArrowLeft className="h-5 w-5" aria-hidden="true" />
              </button>
              <span className="px-4 py-2 text-sm font-medium text-brand-700 bg-brand-50 rounded-lg">1</span>
              <button className="pagination-btn" aria-label="Page 2">
                2
              </button>
              <button className="pagination-btn" aria-label="Page 3">
                3
              </button>
              <span className="px-4 py-2 text-sm text-slate-400">…</span>
              <button className="pagination-btn" aria-label="Page 10">
                10
              </button>
              <button className="pagination-btn" aria-label="Next page">
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Events List */}
      {viewMode === 'events' && (
        <section className="section bg-canvas" aria-labelledby="events-heading">
          <div className="container-site">
            <div className="space-y-4 max-w-3xl mx-auto">
              {upcomingEvents.map((event) => (
                <article key={event.id} className="site-card">
                  <Link href="#" className="block p-6 flex flex-col md:flex-row md:items-center gap-6">
                    <div className="flex-shrink-0 w-20 h-20 rounded-xl bg-brand-100 flex flex-col items-center justify-center text-center">
                      <span className="text-2xl font-bold text-brand-700">
                        {new Date(event.date.split('–')[0].trim()).getDate()}
                      </span>
                      <span className="text-xs font-medium text-brand-700 uppercase">
                        {new Date(event.date.split('–')[0].trim()).toLocaleString('en', { month: 'short' })}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <span className="badge badge-primary">{event.category}</span>
                        <h3 className="font-semibold text-ink-900">{event.title}</h3>
                      </div>
                      <div className="flex flex-wrap gap-6 text-sm text-ink-600">
                        <span className="flex items-center gap-1">
                          <Clock className="h-4 w-4" aria-hidden="true" />
                          {event.time}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" aria-hidden="true" />
                          {event.location}
                        </span>
                      </div>
                    </div>
                    <ChevronRight className="h-6 w-6 text-slate-300 flex-shrink-0" aria-hidden="true" />
                  </Link>
                </article>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link to="/events" className="btn-site-outline inline-flex items-center gap-2">
                View Full Calendar
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <p className="mt-4 text-sm text-ink-500">
                <a href="/events.ics" className="text-brand-700 underline hover:text-brand-800">
                  Download calendar (ICS)
                </a>
              </p>
            </div>
          </div>
        </section>
      )}

      {/* Newsletter Signup */}
      <section className="section bg-white" aria-labelledby="newsletter-heading">
        <div className="container-site">
          <div className="max-w-2xl mx-auto text-center">
            <h2 id="newsletter-heading" className="text-2xl sm:text-3xl font-bold text-ink-900 mb-4">
              Stay Updated
            </h2>
            <p className="text-ink-600 mb-6">
              Receive our monthly newsletter with highlights, upcoming events, and important announcements directly in your inbox.
            </p>
            <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
              <input
                type="email"
                placeholder="Enter your email address"
                className="flex-1 form-input"
                required
                aria-label="Email address for newsletter"
              />
              <button type="submit" className="btn-site-primary whitespace-nowrap">
                Subscribe
              </button>
            </form>
            <p className="mt-4 text-xs text-ink-500">
              By subscribing, you agree to our <a href="/policies/privacy" className="underline hover:text-brand-700">Privacy Policy</a>. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
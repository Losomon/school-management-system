import { Link } from 'react-router-dom';
import {
  Trophy,
  Users,
  Music,
  Palette,
  BookOpen,
  Heart,
  Zap,
  Globe,
  Award,
  Shield,
  Star,
  Target,
  ChevronRight,
  Calendar,
  MapPin,
  Clock,
  GraduationCap,
  Flag,
  Mic,
  Camera,
  CheckCircle,
  Briefcase,
} from 'lucide-react';

const sports = [
  { name: 'Football', icon: Zap, description: 'U11, U13, U15 teams. Regular league matches and tournaments.', facilities: 'Full-size pitch, training grounds' },
  { name: 'Basketball', icon: Trophy, description: 'Boys & girls teams. Indoor court with FIBA specifications.', facilities: 'Indoor court, outdoor courts' },
  { name: 'Swimming', icon: Heart, description: 'Learn-to-swim programme, competitive squad, galas.', facilities: '25m heated pool, learner pool' },
  { name: 'Athletics', icon: Award, description: 'Track & field, cross-country. Inter-school championships.', facilities: '400m track, field events area' },
  { name: 'Rugby', icon: Shield, description: 'Touch rugby (primary), contact rugby (secondary).', facilities: 'Rugby pitch, gymnasium' },
  { name: 'Racquet Sports', icon: Target, description: 'Tennis, badminton, table tennis coaching and competitions.', facilities: 'Tennis courts, badminton hall' },
];

const clubs = [
  { name: 'STEM & Robotics', category: 'Academic', icon: Globe, description: 'Coding, robotics, 3D design, science fair projects. Competes in national STEM competitions.', schedule: 'Tue & Thu 3:30–5:00 PM' },
  { name: 'Debate & Public Speaking', category: 'Academic', icon: Mic, description: 'Critical thinking, argumentation, Model UN preparation. Regional and national tournaments.', schedule: 'Mon & Wed 3:30–5:00 PM' },
  { name: 'Environmental Club', category: 'Service', icon: Heart, description: 'Conservation projects, tree planting, waste management, climate action campaigns.', schedule: 'Fri 3:30–5:00 PM' },
  { name: 'Journalism & Media', category: 'Creative', icon: Camera, description: 'School newspaper, podcasting, video production, photography. Digital storytelling.', schedule: 'Tue & Thu 3:30–5:00 PM' },
  { name: 'Chess & Strategy', category: 'Academic', icon: Target, description: 'Chess coaching, tournaments, strategic thinking games. Develops concentration and planning.', schedule: 'Mon & Wed 3:30–5:00 PM' },
  { name: 'Community Service', category: 'Service', icon: Users, description: 'Outreach programmes, peer tutoring, charity drives, elderly home visits.', schedule: 'Sat 9:00–11:00 AM' },
  { name: 'Languages & Culture', category: 'Academic', icon: BookOpen, description: 'French club, Kiswahili debate, cultural exchange, international day preparation.', schedule: 'Wed 3:30–5:00 PM' },
  { name: 'Entrepreneurship', category: 'Vocational', icon: Award, description: 'Business planning, financial literacy, innovation challenges, market days.', schedule: 'Thu 3:30–5:00 PM' },
];

const arts = [
  { name: 'Music Programme', icon: Music, description: 'Instrumental tuition (piano, guitar, violin, drums), choir, orchestra, band. ABRSM exam preparation.', activities: ['Individual lessons', 'School choir', 'Orchestra', 'Rock band', 'Music theory'] },
  { name: 'Visual Arts', icon: Palette, description: 'Drawing, painting, sculpture, digital art, ceramics. Annual art exhibition and competitions.', activities: ['Studio sessions', 'Gallery visits', 'Artist workshops', 'Portfolio development', 'Exhibitions'] },
  { name: 'Drama & Theatre', icon: Mic, description: 'Acting, scriptwriting, stagecraft, musical theatre. Major productions each term.', activities: ['Drama workshops', 'School plays', 'Musical theatre', 'LAMDA exams', 'Festival participation'] },
  { name: 'Dance', icon: Zap, description: 'Contemporary, traditional, hip-hop, ballet. Choreography and performance opportunities.', activities: ['Technique classes', 'Choreography labs', 'Cultural dance', 'Performance troupe', 'Showcases'] },
];

const events = [
  { name: 'Annual Sports Day', date: 'Term 1', description: 'Inter-house athletics championship with track, field, and fun events for all ages.', icon: Trophy },
  { name: 'Cultural Festival', date: 'Term 2', description: 'Celebration of Kenya\'s diverse cultures through music, dance, food, and fashion.', icon: Globe },
  { name: 'Science & Innovation Fair', date: 'Term 2', description: 'Learner-led STEM projects exhibition judged by industry experts and academics.', icon: Award },
  { name: 'Arts Showcase', date: 'Term 3', description: 'Visual arts exhibition, drama productions, music concerts, and dance performances.', icon: Palette },
  { name: 'Speech & Prize Giving', date: 'Term 3', description: 'Annual celebration of academic, co-curricular, and character achievements.', icon: Star },
  { name: 'Family Fun Day', date: 'Term 1', description: 'Community building event with games, food, and activities for the whole family.', icon: Heart },
  { name: 'Career Week', date: 'Term 2', description: 'Professionals from diverse fields share insights. University and career guidance.', icon: Briefcase },
  { name: 'Leadership Camp', date: 'Term 3', description: 'Residential leadership development for prefects and student leaders.', icon: Shield },
];

const leadership = [
  { role: 'Head Boy & Head Girl', description: 'Senior student leaders representing the learner body, chairing student council, and liaising with administration.' },
  { role: 'Prefect Body', description: 'Selected leaders supporting discipline, mentoring younger learners, and organizing school events.' },
  { role: 'Class Representatives', description: 'Elected representatives from each class voicing peer concerns and ideas to student council.' },
  { role: 'Club & Society Leaders', description: 'Student-led management of co-curricular activities developing organizational and leadership skills.' },
  { role: 'Peer Mentors', description: 'Trained senior learners providing academic and social support to younger students.' },
  { role: 'House Captains', description: 'Leading four houses (Kifaru, Nyati, Simba, Twiga) in competitions, spirit, and service.' },
];

const houses = [
  { name: 'Kifaru (Rhino)', color: 'bg-slate-600', symbol: 'Strength & Resilience', motto: 'Endure and Prevail' },
  { name: 'Nyati (Buffalo)', color: 'bg-amber-600', symbol: 'Unity & Determination', motto: 'Together We Stand' },
  { name: 'Simba (Lion)', color: 'bg-red-600', symbol: 'Courage & Leadership', motto: 'Lead with Heart' },
  { name: 'Twiga (Giraffe)', color: 'bg-emerald-600', symbol: 'Vision & Aspiration', motto: 'Reach Higher' },
];

export function StudentLife() {
  return (
    <>
      {/* Page Header */}
      <section className="section bg-gradient-to-b from-brand-50 to-white" aria-labelledby="student-life-heading">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="section-eyebrow">Beyond the Classroom</span>
            <h1 id="student-life-heading" className="section-title">Student Life at HSMS</h1>
            <p className="section-description">
              A vibrant co-curricular programme developing talents, character, and lifelong friendships through sports, arts, clubs, and leadership.
            </p>
          </div>
        </div>
      </section>

      {/* Sports */}
      <section className="section bg-white" aria-labelledby="sports-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="sports-heading" className="section-title">Sports & Games</h2>
            <p className="section-description">Comprehensive sports programme for all abilities — from participation to elite performance.</p>
          </div>
          <div className="feature-grid mt-12">
            {sports.map((sport, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="feature-icon">
                    <sport.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="feature-title">{sport.name}</h3>
                  <p className="feature-text">{sport.description}</p>
                  <p className="mt-3 text-sm text-ink-500"><strong>Facilities:</strong> {sport.facilities}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Clubs & Societies */}
      <section className="section bg-canvas" aria-labelledby="clubs-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="clubs-heading" className="section-title">Clubs & Societies</h2>
            <p className="section-description">Over 15 student-led clubs exploring interests, developing skills, and serving the community.</p>
          </div>
          <div className="grid gap-6 lg:grid-cols-2 mt-12">
            {clubs.map((club, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="flex items-start gap-4">
                    <div className="feature-icon flex-shrink-0">
                      <club.icon className="h-6 w-6" aria-hidden="true" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-semibold text-ink-900">{club.name}</h3>
                        <span className="badge badge-primary text-xs">{club.category}</span>
                      </div>
                      <p className="text-ink-600 text-sm mb-2">{club.description}</p>
                      <p className="text-xs text-ink-500 flex items-center gap-1">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        {club.schedule}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Arts & Creative Activities */}
      <section className="section bg-white" aria-labelledby="arts-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="arts-heading" className="section-title">Arts & Creative Activities</h2>
            <p className="section-description">Specialist tuition and performance opportunities in music, drama, dance, and visual arts.</p>
          </div>
          <div className="grid gap-6 lg:grid-cols-4 mt-12">
            {arts.map((art, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="feature-icon">
                    <art.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="feature-title">{art.name}</h3>
                  <p className="feature-text">{art.description}</p>
                  <h4 className="mt-4 font-medium text-ink-900">Programme Includes</h4>
                  <ul className="mt-2 space-y-1">
                    {art.activities.map((activity, i) => (
                      <li key={i} className="text-sm text-ink-600 flex items-center gap-2">
                        <CheckCircle className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                        {activity}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Events & Celebrations */}
      <section className="section bg-canvas" aria-labelledby="events-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="events-heading" className="section-title">Events & Celebrations</h2>
            <p className="section-description">Signature annual events that bring our community together and showcase learner achievements.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mt-12">
            {events.map((event, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <div className="feature-icon">
                    <event.icon className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <h3 className="feature-title">{event.name}</h3>
                  <p className="text-sm text-brand-700 font-medium mb-2">{event.date}</p>
                  <p className="feature-text">{event.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Student Leadership */}
      <section className="section bg-white" aria-labelledby="leadership-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="leadership-heading" className="section-title">Student Leadership</h2>
            <p className="section-description">Developing confident, responsible leaders through structured opportunities at every level.</p>
          </div>
          <div className="grid gap-6 lg:grid-cols-3 mt-12">
            {leadership.map((item, index) => (
              <article key={index} className="site-card">
                <div className="p-6">
                  <h3 className="font-semibold text-ink-900">{item.role}</h3>
                  <p className="feature-text">{item.description}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* House System */}
      <section className="section bg-canvas" aria-labelledby="houses-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="houses-heading" className="section-title">House System</h2>
            <p className="section-description">Four houses fostering belonging, healthy competition, and cross-age mentoring.</p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mt-12">
            {houses.map((house, index) => (
              <article key={index} className="site-card text-center">
                <div className="p-6">
                  <div className={`${house.color} w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4`}>
                    <Flag className="h-10 w-10 text-white" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-semibold text-ink-900">{house.name}</h3>
                  <p className="text-sm text-ink-500 mb-2">{house.symbol}</p>
                  <p className="text-sm font-medium text-ink-700 italic">"{house.motto}"</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Community Activities */}
      <section className="section bg-white" aria-labelledby="community-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="community-heading" className="section-title">School Community Activities</h2>
            <p className="section-description">Building connections between learners, families, staff, and the wider community.</p>
          </div>
          <div className="feature-grid mt-12">
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <Users className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Parent-Teacher Association</h3>
                <p className="feature-text">Active PTA organizing fundraisers, volunteering, and parent education workshops throughout the year.</p>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <Heart className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Community Service</h3>
                <p className="feature-text">Regular outreach to local schools, children's homes, environmental clean-ups, and charity drives.</p>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <BookOpen className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Alumni Engagement</h3>
                <p className="feature-text">Mentorship programmes, career talks, reunion events, and alumni network supporting current learners.</p>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <GraduationCap className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Family Learning Events</h3>
                <p className="feature-text">Workshops on parenting, digital safety, curriculum understanding, and supporting learning at home.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-canvas" aria-labelledby="student-life-cta-heading">
        <div className="container-site">
          <div className="cta-section bg-brand-700">
            <h2 id="student-life-cta-heading" className="cta-title">Experience Our Community</h2>
            <p className="cta-text">
              Visit during our open days or schedule a tour to see student life in action.
            </p>
            <div className="cta-actions">
              <Link to="/contact" className="btn-site-primary bg-white text-brand-700 hover:bg-brand-50">
                Schedule a Visit
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link to="/admissions" className="btn-site-secondary border-white text-white hover:bg-white/10">
                Apply Now
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
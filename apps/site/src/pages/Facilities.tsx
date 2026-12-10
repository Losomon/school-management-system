import { Link } from 'react-router-dom';
import {
  Building2,
  FlaskConical,
  Library,
  Zap,
  Heart,
  Utensils,
  Wifi,
  Shield,
  Bus,
  TreePine,
  Camera,
  Music,
  Microscope,
  GraduationCap,
  ChevronRight,
  MapPin,
  ChevronLeft,
  ChevronRight as ChevronRightIcon,
  X,
  CheckCircle,
} from 'lucide-react';
import { useState } from 'react';

const facilities = [
  {
    category: 'Academic',
    icon: GraduationCap,
    items: [
      {
        name: 'Modern Classrooms',
        description: 'Spacious, well-lit classrooms with flexible seating, interactive displays, and learning corners for collaborative work.',
        features: ['Interactive smart boards', 'Flexible furniture', 'Reading corners', 'Climate controlled', 'Acoustic treatment'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Science Laboratories',
        description: 'Three fully equipped labs for Physics, Chemistry, and Biology with modern apparatus and safety systems.',
        features: ['Fume cupboards', 'Gas & water points', 'Digital microscopes', 'Data logging equipment', 'Safety showers'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Computer & ICT Suites',
        description: 'Two air-conditioned labs with high-spec computers, high-speed internet, and specialized software for coding and design.',
        features: ['1:1 computer ratio', 'Fiber internet', 'Coding & robotics kits', '3D printers', 'Adobe Creative Cloud'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'School Library',
        description: 'A vibrant learning hub with 15,000+ volumes, digital databases, study carrels, and collaborative zones.',
        features: ['15,000+ books', 'E-library access', 'Quiet study zones', 'Group discussion rooms', 'Librarian support'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
    ],
  },
  {
    category: 'Sports & Recreation',
    icon: Zap,
    items: [
      {
        name: 'Multi-Sport Complex',
        description: 'Indoor sports hall accommodating basketball, badminton, volleyball, and gymnastics with sprung flooring.',
        features: ['Sprung wooden floor', 'Retractable seating', 'Climate controlled', 'Sound system', 'Equipment storage'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Swimming Pool',
        description: '25-meter heated pool with 6 lanes, learner pool, and spectator seating. Lifeguard supervised.',
        features: ['25m x 6 lanes', 'Learner pool (1m)', 'Heated year-round', 'Changing facilities', 'Pool cover'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Athletics Facilities',
        description: '400m all-weather track, long jump pits, shot put circle, and grass field for field events.',
        features: ['400m synthetic track', 'Field event areas', 'Floodlighting', 'Seating pavilion', 'Equipment store'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Outdoor Courts',
        description: 'Tennis courts, basketball courts, netball courts, and multi-use games areas with floodlighting.',
        features: ['3 tennis courts', '2 basketball courts', '2 netball courts', 'Floodlit', 'All-weather surfaces'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
    ],
  },
  {
    category: 'Creative Arts',
    icon: Music,
    items: [
      {
        name: 'Music Centre',
        description: 'Dedicated music facility with practice rooms, recording studio, instrument store, and performance space.',
        features: ['10 practice rooms', 'Recording studio', 'Grand piano', 'Instrument library', 'Recital hall (100 seat)'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Art & Design Studios',
        description: 'Spacious studios for 2D and 3D art with natural light, kiln room, darkroom, and exhibition gallery.',
        features: ['Natural north light', 'Ceramics kiln', 'Printing press', 'Digital design suite', 'Gallery space'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Drama & Dance Studio',
        description: 'Black box theatre with sprung floor, lighting rig, sound system, and mirrored dance studio.',
        features: ['Sprung dance floor', 'Theatre lighting', 'Sound system', 'Mirrored walls', 'Costume/prop storage'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
    ],
  },
  {
    category: 'Residential & Welfare',
    icon: Heart,
    items: [
      {
        name: 'Boarding Houses',
        description: 'Separate boys\' and girls\' houses with dormitories, common rooms, study areas, and house parent accommodation.',
        features: ['4-bed dormitories', 'En-suite bathrooms', 'Common rooms', 'Supervised prep', 'House parents on-site'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Dining Hall',
        description: 'Modern kitchen and dining facility serving nutritious meals with dietary accommodations. Seats 400.',
        features: ['Commercial kitchen', 'Nutritionist-planned menus', 'Special diets catered', 'Family-style seating', 'Outdoor terrace'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Medical Centre',
        description: 'On-site clinic with qualified nurse, consultation room, observation beds, and emergency protocols.',
        features: ['Registered nurse 24/7', 'Consultation room', 'Observation beds (4)', 'Medicine storage', 'Ambulance access'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Counselling & Wellness',
        description: 'Dedicated spaces for school counsellor, learning support, and wellness programmes.',
        features: ['Private counselling rooms', 'Group therapy space', 'Sensory room', 'Career guidance office', 'Peace garden'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
    ],
  },
  {
    category: 'Infrastructure & Support',
    icon: Building2,
    items: [
      {
        name: 'Transport Fleet',
        description: 'Modern buses with GPS tracking, seat belts, and trained drivers covering Nairobi metropolitan area.',
        features: ['GPS tracking', 'Seat belts', 'CCTV cameras', 'Trained drivers', 'Route optimization'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'ICT Infrastructure',
        description: 'Campus-wide fiber network, enterprise WiFi, cloud services, and cybersecurity protection.',
        features: ['Fiber backbone', 'WiFi 6 campus-wide', 'Cloud backup', 'Firewall & filtering', 'IT support desk'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Security Systems',
        description: '24/7 manned gates, CCTV perimeter, biometric access, and visitor management system.',
        features: ['Manned gates 24/7', 'CCTV coverage', 'Biometric access', 'Visitor management', 'Emergency protocols'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
      {
        name: 'Green Campus',
        description: 'Solar power, rainwater harvesting, waste segregation, kitchen garden, and indigenous tree plantation.',
        features: ['Solar PV system', 'Rainwater tanks', 'Waste recycling', 'Kitchen garden', '100+ indigenous trees'],
        image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
      },
    ],
  },
];

const virtualTourImages = [
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=86',
];

export function Facilities() {
  const [activeCategory, setActiveCategory] = useState(facilities[0].category);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const closeLightbox = () => setLightboxOpen(false);

  const nextImage = () => setLightboxIndex((i) => (i + 1) % virtualTourImages.length);
  const prevImage = () => setLightboxIndex((i) => (i - 1 + virtualTourImages.length) % virtualTourImages.length);

  return (
    <>
      {/* Page Header */}
      <section className="section bg-gradient-to-b from-brand-50 to-white" aria-labelledby="facilities-heading">
        <div className="container-site">
          <div className="max-w-3xl">
            <span className="section-eyebrow">Our Campus</span>
            <h1 id="facilities-heading" className="section-title">Facilities & Campus</h1>
            <p className="section-description">
              Purpose-built, modern facilities on a secure, green campus designed to inspire learning, creativity, and wellbeing.
            </p>
          </div>
        </div>
      </section>

      {/* Virtual Tour */}
      <section className="section bg-white" aria-labelledby="tour-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="tour-heading" className="section-title">Virtual Campus Tour</h2>
            <p className="section-description">Explore our campus through a curated photo journey.</p>
          </div>
          <div className="relative mt-10">
            <div className="aspect-video rounded-2xl overflow-hidden bg-slate-200">
              <img
                src={virtualTourImages[0]}
                alt="Aerial view of HSMS campus"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="absolute bottom-6 left-6 right-6 flex justify-center gap-3">
              {virtualTourImages.map((_, index) => (
                <button
                  key={index}
                  onClick={() => openLightbox(index)}
                  className={`w-3 h-3 rounded-full transition-all ${index === 0 ? 'bg-white w-8' : 'bg-white/50 hover:bg-white/75'}`}
                  aria-label={`View image ${index + 1}`}
                />
              ))}
            </div>
            <button
              onClick={() => openLightbox(0)}
              className="absolute bottom-6 right-6 bg-white/90 backdrop-blur-sm rounded-full p-3 shadow-lg hover:bg-white transition-colors"
              aria-label="Open fullscreen tour"
            >
              <Camera className="h-5 w-5 text-ink-900" />
            </button>
          </div>
        </div>
      </section>

      {/* Facilities by Category */}
      <section className="section bg-canvas" aria-labelledby="categories-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="categories-heading" className="section-title">Facilities by Category</h2>
            <p className="section-description">Browse our facilities organized by function and purpose.</p>
          </div>

          {/* Category Tabs */}
          <div className="flex flex-wrap gap-2 mb-10" role="tablist" aria-label="Facility categories">
            {facilities.map((category, index) => (
              <button
                key={category.category}
                role="tab"
                aria-selected={activeCategory === category.category}
                aria-controls={`panel-${category.category}`}
                id={`tab-${category.category}`}
                onClick={() => setActiveCategory(category.category)}
                className={`px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                  activeCategory === category.category
                    ? 'bg-brand-700 text-white shadow-md'
                    : 'bg-white text-ink-600 hover:bg-brand-50 hover:text-brand-700 border border-line'
                }`}
              >
                <category.icon className="inline h-4 w-4 mr-2" aria-hidden="true" />
                {category.category}
              </button>
            ))}
          </div>

          {/* Facility Cards */}
          <div role="tabpanel" id={`panel-${activeCategory}`} aria-labelledby={`tab-${activeCategory}`}>
            <div className="grid gap-8 lg:grid-cols-2">
              {facilities.find((c) => c.category === activeCategory)?.items.map((facility, index) => (
                <article key={index} className="site-card group">
                  <div className="relative aspect-video overflow-hidden rounded-t-2xl bg-slate-200">
                    <img
                      src={facility.image}
                      alt={facility.name}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <button
                      onClick={() => openLightbox(0)}
                      className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-full p-2 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white shadow-lg"
                      aria-label={`View ${facility.name} gallery`}
                    >
                      <Camera className="h-4 w-4 text-ink-900" />
                    </button>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold text-ink-900">{facility.name}</h3>
                    <p className="feature-text">{facility.description}</p>
                    <h4 className="mt-4 font-medium text-ink-900">Key Features</h4>
                    <ul className="mt-2 space-y-1.5">
                      {facility.features.map((feature, i) => (
                        <li key={i} className="text-sm text-ink-600 flex items-center gap-2">
                          <CheckCircle className="h-3.5 w-3.5 text-brand-600" aria-hidden="true" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Campus Map */}
      <section className="section bg-white" aria-labelledby="map-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="map-heading" className="section-title">Campus Layout</h2>
            <p className="section-description">Overview of key buildings and outdoor spaces on our 12-acre campus.</p>
          </div>
          <div className="mt-10">
            <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-200 relative">
              <img
                src="https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1600&q=86"
                alt="HSMS campus map showing building locations"
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              <div className="absolute bottom-6 left-6 right-6 text-white">
                <h3 className="text-xl font-semibold">Interactive Campus Map</h3>
                <p className="mt-1 opacity-90">Click buildings for details. Full interactive map available on desktop.</p>
                <Link to="/contact" className="mt-4 inline-flex items-center gap-2 btn-site-primary bg-white text-brand-700 hover:bg-brand-50">
                  Visit Us
                  <ChevronRightIcon className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Sustainability */}
      <section className="section bg-canvas" aria-labelledby="sustainability-heading">
        <div className="container-site">
          <div className="section-header">
            <h2 id="sustainability-heading" className="section-title">Green Campus Initiatives</h2>
            <p className="section-description">Our commitment to environmental stewardship and sustainability education.</p>
          </div>
          <div className="feature-grid mt-12">
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <TreePine className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Solar Energy</h3>
                <p className="feature-text">150kW solar PV system provides 60% of campus electricity, reducing carbon footprint and energy costs.</p>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <Shield className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Water Conservation</h3>
                <p className="feature-text">Rainwater harvesting (50,000L capacity), greywater recycling for irrigation, and water-efficient fixtures.</p>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <Heart className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Waste Management</h3>
                <p className="feature-text">Comprehensive waste segregation, composting organic waste for the kitchen garden, and recycling partnerships.</p>
              </div>
            </article>
            <article className="site-card">
              <div className="p-6">
                <div className="feature-icon">
                  <GraduationCap className="h-6 w-6" aria-hidden="true" />
                </div>
                <h3 className="feature-title">Sustainability Education</h3>
                <p className="feature-text">Environmental club, curriculum integration, carbon footprint tracking, and student-led green initiatives.</p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-white" aria-labelledby="facilities-cta-heading">
        <div className="container-site">
          <div className="cta-section bg-brand-700">
            <h2 id="facilities-cta-heading" className="cta-title">See It for Yourself</h2>
            <p className="cta-text">
              Schedule a guided campus tour and experience our facilities firsthand.
            </p>
            <div className="cta-actions">
              <Link to="/contact" className="btn-site-primary bg-white text-brand-700 hover:bg-brand-50">
                Book a Tour
                <ChevronRight className="h-5 w-5" aria-hidden="true" />
              </Link>
              <Link to="/admissions" className="btn-site-secondary border-white text-white hover:bg-white/10">
                Apply for Admission
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/95"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label="Campus tour lightbox"
        >
          <button
            onClick={closeLightbox}
            className="absolute top-6 right-6 text-white/70 hover:text-white transition-colors p-2"
            aria-label="Close lightbox"
          >
            <X className="h-8 w-8" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); prevImage(); }}
            className="absolute left-6 text-white/70 hover:text-white transition-colors p-2 md:block hidden"
            aria-label="Previous image"
          >
            <ChevronLeft className="h-10 w-10" />
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); nextImage(); }}
            className="absolute right-6 text-white/70 hover:text-white transition-colors p-2 md:block hidden"
            aria-label="Next image"
          >
            <ChevronRightIcon className="h-10 w-10" />
          </button>
          <div className="relative max-h-[85vh] max-w-[90vw]">
            <img
              src={virtualTourImages[lightboxIndex]}
              alt={`Campus tour image ${lightboxIndex + 1}`}
              className="max-h-[85vh] max-w-[90vw] object-contain"
            />
            <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/70 text-center">
              <p>Image {lightboxIndex + 1} of {virtualTourImages.length}</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
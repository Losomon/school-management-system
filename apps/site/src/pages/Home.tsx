import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  CalendarDays,
  ChevronRight,
  FlaskConical,
  GraduationCap,
  Heart,
  Library,
  Users,
} from 'lucide-react';
import { publicImages } from '../config/images';

const programmes = [
  { number: '01', title: 'Early Years', detail: 'A joyful foundation in literacy, numeracy and discovery.', image: publicImages.classroom },
  { number: '02', title: 'Primary School', detail: 'Inquiry-led learning that builds confidence and character.', image: publicImages.students },
  { number: '03', title: 'Junior Secondary', detail: 'Specialist teaching and pathways for the next generation.', image: publicImages.science },
];

const news = [
  { title: 'Students celebrate a year of achievement', category: 'School News', date: '18 November', image: publicImages.graduation },
  { title: 'Inside our approach to science and discovery', category: 'Academics', date: '02 November', image: publicImages.science },
  { title: 'Community, creativity and the arts', category: 'Student Life', date: '24 October', image: publicImages.arts },
];

export function Home() {
  return (
    <>
      <section className="relative min-h-[calc(100vh-5rem)] overflow-hidden bg-[#183c32]">
        <img src={publicImages.hero} alt="Students learning together on a modern campus" className="absolute inset-0 h-full w-full object-cover opacity-55" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#183c32]/95 via-[#183c32]/60 to-transparent" />
        <div className="container-site relative z-10 flex min-h-[calc(100vh-5rem)] items-center py-20">
          <div className="max-w-3xl text-white">
            <p className="mb-6 text-xs font-bold uppercase tracking-[0.32em] text-[#d7c49a]">HSMS · Nairobi, Kenya</p>
            <h1 className="max-w-3xl font-display text-5xl font-semibold leading-[0.95] text-white sm:text-7xl lg:text-8xl">
              Where potential becomes possibility.
            </h1>
            <p className="mt-8 max-w-xl text-lg leading-8 text-white/80">
              An ambitious learning community where Kenyan foundations meet a global outlook — and every learner is known, challenged and inspired.
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <Link to="/admissions" className="group inline-flex items-center gap-3 bg-[#b99a61] px-7 py-4 text-sm font-bold text-[#183c32] transition hover:bg-[#cbb582]">
                Begin an admission enquiry <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to="/about" className="inline-flex items-center gap-3 border border-white/40 px-7 py-4 text-sm font-bold text-white transition hover:border-white hover:bg-white/10">
                Discover HSMS
              </Link>
            </div>
          </div>
        </div>
        <div className="absolute bottom-0 right-0 hidden w-[28rem] border-l border-t border-white/15 bg-[#183c32]/80 px-8 py-6 text-white backdrop-blur-sm lg:block">
          <p className="text-xs uppercase tracking-[0.22em] text-[#d7c49a]">Admissions 2026</p>
          <p className="mt-2 font-display text-2xl">Applications are now open</p>
        </div>
      </section>

      <section className="border-b border-[#183c32]/10 bg-[#f4f0e6]">
        <div className="container-site grid grid-cols-2 divide-x divide-[#183c32]/10 py-8 md:grid-cols-4">
          {[
            ['1,200+', 'Learners'],
            ['85+', 'Educators'],
            ['98%', 'Pass rate'],
            ['15+', 'Years of excellence'],
          ].map(([value, label]) => (
            <div key={label} className="px-4 text-center md:px-8">
              <p className="font-display text-3xl font-semibold text-[#183c32] md:text-4xl">{value}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.16em] text-[#5d6662]">{label}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-[#fffdf8] py-20 sm:py-28">
        <div className="container-site grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9d7b43]">Our purpose</p>
            <h2 className="mt-5 font-display text-4xl font-semibold leading-tight text-[#183c32] sm:text-6xl">Education for life, not simply for examinations.</h2>
            <p className="mt-7 max-w-xl text-lg leading-8 text-[#606763]">
              We combine rigorous academics with creativity, wellbeing and purposeful service — preparing learners to contribute with confidence in a changing world.
            </p>
            <Link to="/academics" className="mt-8 inline-flex items-center gap-2 border-b border-[#183c32] pb-2 text-sm font-bold text-[#183c32]">
              Explore our academic approach <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="relative">
            <img src={publicImages.campusLife} alt="Learners collaborating in a bright classroom" className="aspect-[4/3] w-full object-cover" />
            <div className="absolute -bottom-8 -left-4 max-w-[18rem] bg-[#183c32] p-7 text-white sm:-left-10">
              <Heart className="h-6 w-6 text-[#b99a61]" />
              <p className="mt-4 font-display text-2xl">Known personally. Challenged thoughtfully.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="bg-[#183c32] py-20 text-white sm:py-28">
        <div className="container-site">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#d7c49a]">Learning journey</p>
              <h2 className="mt-4 font-display text-4xl font-semibold sm:text-6xl">One school. Every stage.</h2>
            </div>
            <Link to="/admissions" className="inline-flex items-center gap-2 text-sm font-bold text-[#d7c49a]">Find the right stage <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-12 grid gap-px bg-white/15 md:grid-cols-3">
            {programmes.map((programme) => (
              <article key={programme.number} className="group bg-[#183c32]">
                <div className="overflow-hidden">
                  <img src={programme.image} alt="" className="aspect-[4/3] w-full object-cover opacity-85 transition duration-700 group-hover:scale-[1.03]" />
                </div>
                <div className="p-7">
                  <p className="text-xs font-bold text-[#b99a61]">{programme.number}</p>
                  <h3 className="mt-3 font-display text-3xl text-white">{programme.title}</h3>
                  <p className="mt-3 leading-7 text-white/65">{programme.detail}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#f4f0e6] py-20 sm:py-28">
        <div className="container-site">
          <div className="grid gap-8 md:grid-cols-3">
            {[
              { icon: GraduationCap, title: 'Aspirational academics', text: 'CBC learning with strong foundations and clear pathways.' },
              { icon: Building2, title: 'Purpose-built campus', text: 'Modern classrooms, laboratories, arts and sport facilities.' },
              { icon: Users, title: 'A caring community', text: 'Pastoral care that understands and supports every learner.' },
            ].map((item) => (
              <div key={item.title} className="border-t border-[#183c32]/25 pt-6">
                <item.icon className="h-7 w-7 text-[#9d7b43]" />
                <h3 className="mt-5 font-display text-2xl font-semibold text-[#183c32]">{item.title}</h3>
                <p className="mt-3 text-[#606763]">{item.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-[#fffdf8] py-20 sm:py-28">
        <div className="container-site">
          <div className="flex items-end justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#9d7b43]">From the school</p>
              <h2 className="mt-4 font-display text-4xl font-semibold text-[#183c32] sm:text-6xl">News & stories</h2>
            </div>
            <Link to="/news" className="hidden items-center gap-2 text-sm font-bold text-[#183c32] sm:inline-flex">View all <ArrowRight className="h-4 w-4" /></Link>
          </div>
          <div className="mt-10 grid gap-8 md:grid-cols-3">
            {news.map((item) => (
              <Link key={item.title} to="/news" className="group">
                <div className="overflow-hidden">
                  <img src={item.image} alt="" className="aspect-[5/4] w-full object-cover transition duration-700 group-hover:scale-[1.03]" />
                </div>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#9d7b43]">{item.category} · {item.date}</p>
                <h3 className="mt-3 font-display text-2xl font-semibold text-[#183c32]">{item.title}</h3>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="relative overflow-hidden bg-[#252a28] py-20 text-white sm:py-24">
        <img src={publicImages.admissions} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="container-site relative text-center">
          <Award className="mx-auto h-8 w-8 text-[#b99a61]" />
          <h2 className="mx-auto mt-5 max-w-3xl font-display text-4xl font-semibold sm:text-6xl">Imagine what your child could become.</h2>
          <p className="mx-auto mt-5 max-w-xl text-white/70">Visit HSMS and experience a community built around learning, character and possibility.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Link to="/admissions" className="bg-[#b99a61] px-7 py-4 text-sm font-bold text-[#183c32]">Plan a campus visit</Link>
            <Link to="/contact" className="border border-white/40 px-7 py-4 text-sm font-bold">Contact the school</Link>
          </div>
        </div>
      </section>
    </>
  );
}

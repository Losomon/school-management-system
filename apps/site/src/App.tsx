import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import { SiteLayout } from './layouts/SiteLayout';
import { Home } from './pages/Home';

/* Route-level code splitting: only Home ships in the initial bundle. */
const About = lazy(() => import('./pages/About').then((m) => ({ default: m.About })));
const Academics = lazy(() => import('./pages/Academics').then((m) => ({ default: m.Academics })));
const Admissions = lazy(() => import('./pages/Admissions').then((m) => ({ default: m.Admissions })));
const StudentLife = lazy(() => import('./pages/StudentLife').then((m) => ({ default: m.StudentLife })));
const Facilities = lazy(() => import('./pages/Facilities').then((m) => ({ default: m.Facilities })));
const News = lazy(() => import('./pages/News').then((m) => ({ default: m.News })));
const NewsArticle = lazy(() => import('./pages/NewsArticle').then((m) => ({ default: m.NewsArticle })));
const Gallery = lazy(() => import('./pages/Gallery').then((m) => ({ default: m.Gallery })));
const Contact = lazy(() => import('./pages/Contact').then((m) => ({ default: m.Contact })));
const Safeguarding = lazy(() => import('./pages/Safeguarding').then((m) => ({ default: m.Safeguarding })));
const Privacy = lazy(() => import('./pages/Privacy').then((m) => ({ default: m.Privacy })));
const Terms = lazy(() => import('./pages/Terms').then((m) => ({ default: m.Terms })));
const NotFound = lazy(() => import('./pages/NotFound').then((m) => ({ default: m.NotFound })));
const Error = lazy(() => import('./pages/Error').then((m) => ({ default: m.Error })));

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<Suspense fallback={null}><About /></Suspense>} />
        <Route path="/academics" element={<Suspense fallback={null}><Academics /></Suspense>} />
        <Route path="/admissions" element={<Suspense fallback={null}><Admissions /></Suspense>} />
        <Route path="/student-life" element={<Suspense fallback={null}><StudentLife /></Suspense>} />
        <Route path="/facilities" element={<Suspense fallback={null}><Facilities /></Suspense>} />
        <Route path="/news" element={<Suspense fallback={null}><News /></Suspense>} />
        <Route path="/news/:slug" element={<Suspense fallback={null}><NewsArticle /></Suspense>} />
        <Route path="/gallery" element={<Suspense fallback={null}><Gallery /></Suspense>} />
        <Route path="/contact" element={<Suspense fallback={null}><Contact /></Suspense>} />
        <Route path="/policies/privacy" element={<Suspense fallback={null}><Privacy /></Suspense>} />
        <Route path="/policies/terms" element={<Suspense fallback={null}><Terms /></Suspense>} />
        <Route path="/policies/safeguarding" element={<Suspense fallback={null}><Safeguarding /></Suspense>} />
        <Route path="/error" element={<Suspense fallback={null}><Error message="Something went wrong while loading this page." /></Suspense>} />
        <Route path="*" element={<Suspense fallback={null}><NotFound /></Suspense>} />
      </Route>
    </Routes>
  );
}

import { Routes, Route } from 'react-router-dom';
import { SiteLayout } from './layouts/SiteLayout';
import { Home } from './pages/Home';
import { About } from './pages/About';
import { Academics } from './pages/Academics';
import { Admissions } from './pages/Admissions';
import { StudentLife } from './pages/StudentLife';
import { Facilities } from './pages/Facilities';
import { News } from './pages/News';
import { NewsArticle } from './pages/NewsArticle';
import { Gallery } from './pages/Gallery';
import { Contact } from './pages/Contact';
import { Safeguarding } from './pages/Safeguarding';
import { Privacy } from './pages/Privacy';
import { Terms } from './pages/Terms';
import { NotFound } from './pages/NotFound';
import { Error } from './pages/Error';

export default function App() {
  return (
    <Routes>
      <Route element={<SiteLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/academics" element={<Academics />} />
        <Route path="/admissions" element={<Admissions />} />
        <Route path="/student-life" element={<StudentLife />} />
        <Route path="/facilities" element={<Facilities />} />
        <Route path="/news" element={<News />} />
        <Route path="/news/:slug" element={<NewsArticle />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/policies/privacy" element={<Privacy />} />
        <Route path="/policies/terms" element={<Terms />} />
        <Route path="/policies/safeguarding" element={<Safeguarding />} />
        <Route path="/error" element={<Error message="Something went wrong while loading this page." />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

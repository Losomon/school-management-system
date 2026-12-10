import { Link } from 'react-router-dom';
import { Home, Search, ChevronRight, ArrowLeft } from 'lucide-react';

export function NotFound() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="mb-8">
          <span className="text-9xl font-bold text-brand-100">404</span>
        </div>
        <h1 className="text-3xl font-bold text-ink-900 mb-4">Page Not Found</h1>
        <p className="text-ink-600 mb-8">
          Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link to="/" className="btn-site-primary inline-flex items-center gap-2">
            <Home className="h-5 w-5" aria-hidden="true" />
            Go Home
          </Link>
          <button
            onClick={() => window.history.back()}
            className="btn-site-secondary inline-flex items-center gap-2"
          >
            <ArrowLeft className="h-5 w-5" aria-hidden="true" />
            Go Back
          </button>
        </div>
        <div className="mt-10 pt-8 border-t border-line">
          <h3 className="font-semibold text-ink-900 mb-4">Popular Pages</h3>
          <nav aria-label="Popular pages">
            <ul className="grid sm:grid-cols-2 gap-3 text-center">
              <li><Link to="/about" className="btn-site-outline w-full">About HSMS</Link></li>
              <li><Link to="/admissions" className="btn-site-outline w-full">Admissions</Link></li>
              <li><Link to="/academics" className="btn-site-outline w-full">Academics</Link></li>
              <li><Link to="/facilities" className="btn-site-outline w-full">Facilities</Link></li>
              <li><Link to="/student-life" className="btn-site-outline w-full">Student Life</Link></li>
              <li><Link to="/contact" className="btn-site-outline w-full">Contact Us</Link></li>
            </ul>
          </nav>
        </div>
      </div>
    </div>
  );
}
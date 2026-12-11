/*
 * Generic Error page — Gospel Victory Academy
 */

import { Link } from 'react-router-dom';
import { ScrollReveal } from '@/components';
import { Head } from '@/components/Head';

const unsplash = (id: string, width = 1600) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=86`;

export function Error({ message }: { message?: string }) {
  return (
    <>
      <Head title="Something Went Wrong" description="Page error." path="/error" noIndex />
      <section className="section py-24 text-center">
        <div className="container-site">
          <div className="relative inline-flex items-center justify-center">
            <img
              src={unsplash('photo-1509062522246-3755977927d7')}
              alt=""
              className="h-64 sm:h-80 w-full sm:w-auto object-cover rounded-3xl opacity-60"
              loading="lazy"
            />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
              <span className="text-6xl sm:text-8xl font-bold">500</span>
            </div>
          </div>
          <ScrollReveal variant="up" once className="mt-12">
            <h2 className="text-3xl sm:text-4xl font-semibold text-charcoal-900 mb-4">Something Went Wrong</h2>
            {message && (
              <p className="text-sm text-charcoal-600 max-w-xl mx-auto mb-8 leading-relaxed">{message}</p>
            )}
            <p className="text-lg text-charcoal-600 max-w-xl mx-auto mb-8 leading-relaxed">
              We're sorry, something went wrong while loading this page. Please try again or contact the school.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/" className="btn-primary">Return to Home</Link>
              <Link to="/contact" className="btn-outline">Contact the School</Link>
            </div>
          </ScrollReveal>
        </div>
      </section>
    </>
  );
}

export default Error;

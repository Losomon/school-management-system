/*
 * Accessible FAQ accordion using native details/summary.
 */

import { Plus } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQAccordionProps {
  items: FAQItem[];
  className?: string;
}

export function FAQAccordion({ items, className }: FAQAccordionProps) {
  return (
    <div className={`space-y-3 ${className ?? ''}`}>
      {items.map((item, index) => (
        <details key={index} className="site-card group open:bg-forest-50/40">
          <summary className="list-none p-6 sm:p-7 cursor-pointer select-none rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest-600 focus-visible:ring-offset-2">
            <div className="flex items-center justify-between gap-4">
              <h3 className="font-semibold text-charcoal-900 group-open:text-forest-700 transition-colors">
                {item.question}
              </h3>
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-forest-50 text-forest-700 transition-transform duration-300 group-open:rotate-45" aria-hidden="true">
                <Plus className="h-5 w-5" />
              </span>
            </div>
          </summary>
          <div className="px-6 sm:px-7 pb-6 text-charcoal-600 leading-relaxed border-t border-charcoal-100 pt-5">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}

export default FAQAccordion;

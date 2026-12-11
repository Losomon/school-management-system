/*
 * Accessible FAQ accordion using native details/summary.
 */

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
          <summary
            className="list-none p-6 sm:p-7 cursor-pointer select-none"
            style={{ outline: 'none' }}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-charcoal-900 group-open:text-forest-700 transition-colors">
                {item.question}
              </h3>
              <span className="w-5 h-5 shrink-0 transition-transform duration-300 group-open:rotate-180 text-charcoal-400 group-open:text-forest-700">
                +
              </span>
            </div>
          </summary>
          <div className="px-6 sm:px-7 pb-6 text-charcoal-600 leading-relaxed border-t border-charcoal-100">
            {item.answer}
          </div>
        </details>
      ))}
    </div>
  );
}

export default FAQAccordion;

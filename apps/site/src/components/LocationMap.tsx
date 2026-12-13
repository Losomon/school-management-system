/*
 * Embedded Google Map of the Mathare area (no API key needed for the
 * `output=embed` form). The academy's exact pin is not yet confirmed,
 * so this shows the neighbourhood only — pages using it must say so.
 */

export function LocationMap({ className, title }: { className?: string; title?: string }) {
  return (
    <iframe
      title={title ?? 'Map of Mathare, Nairobi — Gospel Victory Academy area'}
      src="https://www.google.com/maps?q=Mathare%2C+Nairobi%2C+Kenya&z=14&output=embed"
      className={className}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      allowFullScreen
    />
  );
}

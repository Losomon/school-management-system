const fmt = new Intl.NumberFormat('en-KE', { maximumFractionDigits: 2, minimumFractionDigits: 0 });

/** Integer cents → "KSh 15,000" (the API always stores money as integer cents). */
export function formatKsh(cents: number): string {
  if (!Number.isFinite(cents)) return 'KSh —';
  const sign = cents < 0 ? '−' : '';
  return `${sign}KSh ${fmt.format(Math.abs(cents) / 100)}`;
}

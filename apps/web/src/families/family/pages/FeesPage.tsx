import { MoneyText } from '../../../design-system/components/MoneyText';
import { Alert } from '../../../design-system/primitives/ui';
import { FEE_STATEMENT } from '../../../mock/data';

export default function FeesPage() {
  const balance = FEE_STATEMENT.reduce((a, r) => a + r.debitCents - r.creditCents, 0);
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Fees</h1>
      <Alert kind="info">Sample statement.</Alert>
      <section
        aria-label="Balance"
        className="rounded-card border border-line bg-surface p-4 shadow-card"
      >
        <div className="text-sm text-ink-600">Balance due</div>
        <MoneyText cents={balance} className="text-3xl font-semibold" />
        <p className="mt-1 text-xs text-ink-600">
          Pay by M-Pesa paybill using the admission number as the account.
        </p>
      </section>
      <ul
        className="divide-y divide-line rounded-card border border-line bg-surface text-sm"
        aria-label="Statement"
      >
        {FEE_STATEMENT.map((r) => (
          <li key={r.id} className="flex items-center justify-between gap-3 p-3">
            <div>
              <div>{r.description}</div>
              <div className="text-xs text-ink-600">{r.date}</div>
            </div>
            <div className="text-right">
              {r.debitCents > 0 ? (
                <MoneyText cents={r.debitCents} />
              ) : (
                <span className="text-green-800">
                  Paid <MoneyText cents={r.creditCents} />
                </span>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

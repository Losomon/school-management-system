import { useState, type FormEvent } from 'react';
import { DataTable, type Column } from '../../../design-system/components/DataTable';
import { MoneyText } from '../../../design-system/components/MoneyText';
import { useToast } from '../../../design-system/components/Toast';
import { Alert, Button, Field, Modal, inputCls } from '../../../design-system/primitives/ui';
import { useAuth } from '../../../lib/auth';
import { BALANCES, LEARNERS, PAYMENTS } from '../../../mock/data';

type Payment = (typeof PAYMENTS)[number];
const METHODS = ['M-Pesa', 'Bank', 'Cash', 'Cheque'];

/** Ledger-style desk: record fast, prevent duplicates, show the balance before and after, print the receipt. */
export default function FinancePage() {
  const { can } = useAuth();
  const toast = useToast();
  const [payments, setPayments] = useState<Payment[]>(PAYMENTS);
  const [balances, setBalances] = useState<Record<string, number>>(BALANCES);
  const [adm, setAdm] = useState(LEARNERS[0]!.adm);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('M-Pesa');
  const [ref, setRef] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Payment | null>(null);

  const learner = LEARNERS.find((l) => l.adm === adm)!;
  const balance = balances[adm] ?? 0;

  function record(e: FormEvent) {
    e.preventDefault();
    const shillings = Number(amount);
    const cents = Math.round(shillings * 100);
    if (!Number.isFinite(shillings) || cents <= 0)
      return setError('Enter an amount greater than zero.');
    if (!ref.trim()) return setError('Enter the payment reference (e.g. the M-Pesa code).');
    if (
      payments.some((p) => p.method === method && p.ref.toLowerCase() === ref.trim().toLowerCase())
    ) {
      return setError(
        `The ${method} reference ${ref.trim()} has already been recorded. Check before recording again.`,
      );
    }
    setError(null);
    const p: Payment = {
      id: `p${payments.length + 1}`,
      receipt: `RCT-2026-${String(1246 + payments.length - PAYMENTS.length).padStart(6, '0')}`,
      learner: learner.name,
      adm,
      amountCents: cents,
      method,
      ref: ref.trim(),
      date: new Date().toISOString().slice(0, 10),
    };
    setPayments([p, ...payments]);
    setBalances({ ...balances, [adm]: balance - cents }); // a negative balance is a credit
    setReceipt(p);
    setAmount('');
    setRef('');
    toast.success(`Recorded ${p.receipt}`);
  }

  const cols: Column<Payment>[] = [
    { key: 'receipt', header: 'Receipt', cell: (p) => p.receipt },
    { key: 'learner', header: 'Learner', cell: (p) => `${p.learner} (${p.adm})` },
    { key: 'method', header: 'Method', cell: (p) => `${p.method} · ${p.ref}` },
    {
      key: 'amount',
      header: 'Amount',
      align: 'right',
      cell: (p) => <MoneyText cents={p.amountCents} />,
      sort: (a, b) => a.amountCents - b.amountCents,
    },
    {
      key: 'date',
      header: 'Date',
      cell: (p) => p.date,
      sort: (a, b) => a.date.localeCompare(b.date),
    },
  ];

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Finance</h1>
      <Alert kind="info">
        Sample ledger. Real payments will be stored as append-only entries; mistakes are reversed,
        never edited.
      </Alert>
      <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
        {can('payments.create') ? (
          <form
            onSubmit={record}
            className="space-y-3 rounded-card border border-line bg-surface p-4 shadow-card"
            aria-label="Record payment"
          >
            <h2 className="font-semibold">Record payment</h2>
            <Field label="Learner">
              <select className={inputCls} value={adm} onChange={(e) => setAdm(e.target.value)}>
                {LEARNERS.slice(0, 8).map((l) => (
                  <option key={l.id} value={l.adm}>
                    {l.name} · {l.adm}
                  </option>
                ))}
              </select>
            </Field>
            <p className="text-sm" aria-live="polite">
              Balance: <MoneyText cents={balance} className="font-semibold" />
              {balance < 0 && <span className="ml-1 text-green-800">(credit)</span>}
            </p>
            <Field label="Amount (KSh)">
              <input
                className={`${inputCls} tabular-nums`}
                inputMode="decimal"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
            </Field>
            <Field label="Method">
              <select
                className={inputCls}
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              >
                {METHODS.map((m) => (
                  <option key={m}>{m}</option>
                ))}
              </select>
            </Field>
            <Field label="Reference" hint="M-Pesa code, bank slip number, or cash book number">
              <input className={inputCls} value={ref} onChange={(e) => setRef(e.target.value)} />
            </Field>
            {error && <Alert>{error}</Alert>}
            <Button className="w-full">Record and show receipt</Button>
          </form>
        ) : (
          <Alert kind="info">You can view the ledger but not record payments.</Alert>
        )}
        <DataTable
          caption="Recent payments"
          columns={cols}
          rows={payments}
          rowKey={(p) => p.id}
          initialSort={{ key: 'date', dir: 'desc' }}
        />
      </div>
      {receipt && (
        <Modal title="Receipt" onClose={() => setReceipt(null)}>
          <div className="space-y-1 text-sm">
            <div className="text-lg font-bold">Sample Academy</div>
            <div>
              Receipt no: <b>{receipt.receipt}</b>
            </div>
            <div>
              Received from the guardian of <b>{receipt.learner}</b> (Adm {receipt.adm})
            </div>
            <div>
              Amount: <MoneyText cents={receipt.amountCents} className="font-semibold" /> via{' '}
              {receipt.method} ({receipt.ref})
            </div>
            <div>
              Balance after payment: <MoneyText cents={balances[receipt.adm] ?? 0} />
            </div>
            <div className="text-xs text-ink-600">Date: {receipt.date}</div>
          </div>
          <div className="mt-4 flex justify-end gap-2">
            <Button variant="secondary" onClick={() => window.print()}>
              Print
            </Button>
            <Button onClick={() => setReceipt(null)}>Done</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

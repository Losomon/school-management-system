import { useState } from 'react';

const CHILDREN = [
  { id: 'c1', name: 'Amina Otieno', grade: 'Grade 6', stream: 'Blue', admissionNo: 'HS-2020-014', photo: 'AO' },
  { id: 'c2', name: 'Kamau Wanjala', grade: 'Grade 4', stream: 'Green', admissionNo: 'HS-2022-031', photo: 'KW' },
];

const REPORTS = [
  { term: 'Term 2 2026', class: 'Grade 6', level: 'Exceeding Expectations', avg: 82, published: true, url: '/family/reports/c1/t2-2026' },
  { term: 'Term 1 2026', class: 'Grade 6', level: 'Meeting Expectations', avg: 74, published: true, url: '/family/reports/c1/t1-2026' },
];

const FEES = [
  { item: 'Tuition', amount: 45000, paid: 45000, status: 'paid' },
  { item: 'Transport', amount: 12000, paid: 6000, status: 'part-paid' },
  { item: 'Meals', amount: 9000, paid: 9000, status: 'paid' },
];

const ANNOUNCEMENTS = [
  { title: 'Sports Day rescheduled', body: 'Sports day moved to Friday 14 Nov due to weather.', date: '2 days ago' },
  { title: 'Term 2 fees due', body: 'Please clear all outstanding balances by 30 Nov.', date: '1 week ago' },
];

export default function ParentHome() {
  const [selectedChildId, setSelectedChildId] = useState(CHILDREN[0]?.id ?? '');
  const child = CHILDREN.find((c) => c.id === selectedChildId)!;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold">Hello, {selectedChildId === 'c1' ? 'Parent' : 'Guardian'}</h1>
          <p className="text-xs text-slate-500">Viewing {child.name} &mdash; {child.grade} {child.stream}</p>
        </div>
        <div className="flex gap-2">
          {CHILDREN.map((c) => (
            <button
              key={c.id}
              onClick={() => setSelectedChildId(c.id)}
              className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs transition-colors ${
                selectedChildId === c.id
                  ? 'bg-primary text-white border-primary'
                  : 'bg-white text-slate-600 border-slate-200 hover:border-primary'
              }`}
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-[10px] font-bold">
                {c.photo}
              </span>
              <span className={selectedChildId === c.id ? 'font-medium' : ''}>{c.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Stats row */}
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card p-4">
          <p className="text-xs text-slate-500">Published reports</p>
          <p className="text-2xl font-bold">{REPORTS.filter((r) => r.published).length}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs text-slate-500">Outstanding balance</p>
          <p className="text-2xl font-bold text-red-600">KSh 6,000</p>
        </div>
      </div>

      {/* Reports */}
      <section className="border-t border-border pt-4">
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></svg>
          Report forms
        </h2>
        <div className="space-y-3">
          {REPORTS.map((r) => (
            <a
              key={r.url}
              href={r.url}
              className="card p-3 flex items-center justify-between hover:bg-slate-50 transition-colors"
            >
              <div>
                <p className="text-sm font-medium">{r.term}</p>
                <p className="text-xs text-slate-500">{r.class}</p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold">{r.level}</p>
                <p className="text-xs text-slate-500">Avg: {r.avg}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      {/* Fees */}
      <section className="border-t border-border pt-4">
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="1" y="4" width="22" height="16" rx="2" ry="2" /><line x1="1" y1="10" x2="7" y2="10" /><line x1="23" y1="10" x2="17" y2="10" /></svg>
          Fees
        </h2>
        <div className="space-y-2">
          {FEES.map((f) => (
            <div key={f.item} className="flex items-center justify-between p-2 rounded-lg border border-slate-100 bg-white">
              <span className="text-sm">{f.item}</span>
              <div className="text-right">
                <p className="text-sm font-medium">KSh {f.amount.toLocaleString()}</p>
                <p className={`text-xs font-medium ${f.status === 'paid' ? 'text-green-600' : 'text-amber-600'}`}>
                  {f.status === 'paid' ? 'Paid' : f.status === 'part-paid' ? 'Part paid' : 'Unpaid'}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Announcements */}
      <section className="border-t border-border pt-4">
        <h2 className="text-sm font-semibold mb-3 flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
          Announcements
        </h2>
        <div className="space-y-3">
          {ANNOUNCEMENTS.map((a) => (
            <div key={a.title} className="card p-3">
              <p className="text-sm font-medium">{a.title}</p>
              <p className="text-xs text-slate-500 mt-1">{a.body}</p>
              <p className="text-xs text-slate-400 mt-1">{a.date}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

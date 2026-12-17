import { useState, type FormEvent } from 'react';
import { useToast } from '../../design-system/components/Toast';
import { Alert, Badge, Button, Field, inputCls } from '../../design-system/primitives/ui';
import { useAuth } from '../../lib/auth';
import { ANNOUNCEMENTS } from '../../mock/data';

const AUDIENCES = ['All parents', 'Grade 8', 'Boarders', 'Staff'];

export default function CommunicationPage() {
  const { can } = useAuth();
  const toast = useToast();
  const [list, setList] = useState(ANNOUNCEMENTS);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [audience, setAudience] = useState(AUDIENCES[0]!);

  function post(e: FormEvent) {
    e.preventDefault();
    setList([
      {
        id: `a${list.length + 1}`,
        title,
        body,
        audience,
        date: new Date().toISOString().slice(0, 10),
      },
      ...list,
    ]);
    setTitle('');
    setBody('');
    toast.success(`Announcement sent to ${audience}`);
  }
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Communication</h1>
      <Alert kind="info">Sample announcements. Delivery by SMS and email is connected later.</Alert>
      <div className="grid gap-4 lg:grid-cols-[380px_1fr]">
        {can('announcements.create') && (
          <form
            onSubmit={post}
            className="space-y-3 rounded-card border border-line bg-surface p-4 shadow-card"
            aria-label="New announcement"
          >
            <h2 className="font-semibold">New announcement</h2>
            <Field label="Audience">
              <select
                className={inputCls}
                value={audience}
                onChange={(e) => setAudience(e.target.value)}
              >
                {AUDIENCES.map((a) => (
                  <option key={a}>{a}</option>
                ))}
              </select>
            </Field>
            <Field label="Title">
              <input
                required
                className={inputCls}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </Field>
            <Field label="Message">
              <textarea
                required
                rows={4}
                className={inputCls}
                value={body}
                onChange={(e) => setBody(e.target.value)}
              />
            </Field>
            <Button className="w-full">
              {can('announcements.publish') ? 'Publish' : 'Submit for approval'}
            </Button>
          </form>
        )}
        <ul className="space-y-3">
          {list.map((a) => (
            <li key={a.id} className="rounded-card border border-line bg-surface p-4 shadow-card">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-semibold">{a.title}</h2>
                <Badge tone="blue">{a.audience}</Badge>
              </div>
              <p className="mt-1 text-sm text-ink-700">{a.body}</p>
              <p className="mt-1 text-xs text-ink-500">{a.date}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

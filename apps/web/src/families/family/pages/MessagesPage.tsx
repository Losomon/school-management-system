import { useState, type FormEvent } from 'react';
import { useToast } from '../../../design-system/components/Toast';
import { Button, Field, inputCls } from '../../../design-system/primitives/ui';
import { ANNOUNCEMENTS, MESSAGES } from '../../../mock/data';

export default function MessagesPage() {
  const toast = useToast();
  const [text, setText] = useState('');
  const send = (e: FormEvent) => {
    e.preventDefault();
    setText('');
    toast.success('Message sent to the class teacher');
  };
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Messages</h1>
      <form
        onSubmit={send}
        className="space-y-2 rounded-card border border-line bg-surface p-3 shadow-card"
        aria-label="Contact the school"
      >
        <Field label="Message the class teacher or school office">
          <textarea
            required
            rows={3}
            className={inputCls}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
        </Field>
        <Button className="w-full">Send</Button>
      </form>
      <h2 className="font-semibold">Inbox</h2>
      <ul className="space-y-2">
        {MESSAGES.map((m) => (
          <li
            key={m.id}
            className="rounded-card border border-line bg-surface p-3 text-sm shadow-card"
          >
            <div className="font-medium">{m.from}</div>
            <p>{m.text}</p>
            <div className="text-xs text-ink-500">{m.date}</div>
          </li>
        ))}
      </ul>
      <h2 className="font-semibold">School announcements</h2>
      <ul className="space-y-2">
        {ANNOUNCEMENTS.map((a) => (
          <li
            key={a.id}
            className="rounded-card border border-line bg-surface p-3 text-sm shadow-card"
          >
            <div className="font-medium">{a.title}</div>
            <p className="text-ink-700">{a.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

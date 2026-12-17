import { useState, type FormEvent } from 'react';
import { DataTable, type Column } from '../../../design-system/components/DataTable';
import { StatusBadge } from '../../../design-system/components/StatusBadge';
import { Tabs } from '../../../design-system/components/Tabs';
import { useToast } from '../../../design-system/components/Toast';
import { Alert, Button, Field, inputCls } from '../../../design-system/primitives/ui';
import { useAuth } from '../../../lib/auth';
import { CONTACT_MESSAGES, SITE_POSTS } from '../../../mock/data';

type Post = (typeof SITE_POSTS)[number];

/** Editor on the left, live preview on the right. Images need alt text; photos need consent. */
export default function WebsitePage() {
  const { can } = useAuth();
  const toast = useToast();
  const [posts, setPosts] = useState<Post[]>(SITE_POSTS);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [alt, setAlt] = useState('');
  const [consent, setConsent] = useState(false);
  const [hasImage, setHasImage] = useState(false);

  const blocked = hasImage && (!alt.trim() || !consent);
  function save(status: 'draft' | 'published') {
    if (status === 'published' && blocked)
      return toast.error('Add alt text and confirm photo consent before publishing.');
    setPosts([
      {
        id: `n${posts.length + 1}`,
        title: title || 'Untitled',
        status,
        date: new Date().toISOString().slice(0, 10),
      },
      ...posts,
    ]);
    toast.success(status === 'published' ? 'Published' : 'Draft saved');
  }
  const cols: Column<Post>[] = [
    { key: 't', header: 'Title', cell: (p) => p.title },
    { key: 's', header: 'Status', cell: (p) => <StatusBadge status={p.status} /> },
    { key: 'd', header: 'Date', cell: (p) => p.date },
  ];

  const editor = (
    <div className="grid gap-4 lg:grid-cols-2">
      <form
        onSubmit={(e: FormEvent) => e.preventDefault()}
        className="space-y-3 rounded-card border border-line bg-surface p-4 shadow-card"
        aria-label="Post editor"
      >
        <Field label="Title">
          <input className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
        </Field>
        <Field label="Body">
          <textarea
            rows={8}
            className={inputCls}
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
        </Field>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={hasImage}
            onChange={(e) => setHasImage(e.target.checked)}
          />{' '}
          Include a photo
        </label>
        {hasImage && (
          <>
            <Field label="Alt text (describe the photo)" hint="Required for accessibility">
              <input className={inputCls} value={alt} onChange={(e) => setAlt(e.target.value)} />
            </Field>
            <label className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-1"
                checked={consent}
                onChange={(e) => setConsent(e.target.checked)}
              />{' '}
              Guardian consent for every learner in this photo is recorded
            </label>
          </>
        )}
        <div className="flex gap-2">
          <Button type="button" variant="secondary" onClick={() => save('draft')}>
            Save draft
          </Button>
          <Button
            type="button"
            disabled={!can('website.publish') || !title}
            onClick={() => save('published')}
          >
            Publish
          </Button>
        </div>
        {!can('website.publish') && (
          <p className="text-xs text-ink-600">Publishing needs the publish permission.</p>
        )}
      </form>
      <article
        aria-label="Preview"
        className="rounded-card border border-line bg-white p-5 shadow-card"
      >
        <p className="text-xs uppercase tracking-wide text-ink-500">Preview</p>
        <h2 className="mt-1 text-2xl font-bold text-brand-800">
          {title || 'Your headline appears here'}
        </h2>
        {hasImage && (
          <div
            role="img"
            aria-label={alt || 'Photo (alt text missing)'}
            className="my-3 h-36 rounded bg-slate-200"
          />
        )}
        <p className="whitespace-pre-wrap text-ink-700">
          {body || 'Start writing to see how the post will look on the website.'}
        </p>
      </article>
    </div>
  );
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Website</h1>
      <Alert kind="info">
        Sample content. Publishing will update the public site once connected.
      </Alert>
      <Tabs
        tabs={[
          { id: 'editor', label: 'Write', panel: editor },
          {
            id: 'posts',
            label: 'Posts',
            panel: (
              <DataTable caption="Website posts" columns={cols} rows={posts} rowKey={(p) => p.id} />
            ),
          },
          {
            id: 'inbox',
            label: 'Contact inbox',
            badge: CONTACT_MESSAGES.length,
            panel: (
              <ul className="divide-y divide-line rounded-card border border-line bg-surface">
                {CONTACT_MESSAGES.map((m) => (
                  <li key={m.id} className="p-3 text-sm">
                    <div className="font-medium">{m.subject}</div>
                    <div className="text-xs text-ink-600">
                      {m.from} · {m.date}
                    </div>
                  </li>
                ))}
              </ul>
            ),
          },
        ]}
      />
    </div>
  );
}

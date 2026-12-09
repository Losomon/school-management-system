import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { RoleSummary, UserSummary } from '@hsms/shared';
import {
  Alert,
  Badge,
  Button,
  Field,
  Modal,
  Pager,
  errMsg,
  inputCls,
} from '../../../design-system/primitives/ui';
import { Can } from '../../../design-system/patterns/Can';
import { api, apiPage, jsonBody, send } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';

function TempPassword({ value, onDone }: { value: string; onDone: () => void }) {
  return (
    <div className="space-y-3">
      <Alert kind="info">
        Give this temporary password to the user. It is shown <b>only once</b> and they must change
        it at first sign-in.
      </Alert>
      <code className="block select-all rounded-md bg-slate-100 p-3 text-center text-lg tracking-wide">
        {value}
      </code>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={() => void navigator.clipboard?.writeText(value)}>
          Copy
        </Button>
        <Button onClick={onDone}>Done</Button>
      </div>
    </div>
  );
}

function RoleChecklist({
  all,
  value,
  onChange,
}: {
  all: RoleSummary[];
  value: string[];
  onChange: (v: string[]) => void;
}) {
  const toggle = (name: string) =>
    onChange(value.includes(name) ? value.filter((n) => n !== name) : [...value, name]);
  return (
    <div className="grid max-h-56 grid-cols-1 gap-1 overflow-auto rounded-md border border-slate-200 p-2 sm:grid-cols-2">
      {all.map((r) => (
        <label key={r.id} className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={value.includes(r.name)} onChange={() => toggle(r.name)} />
          {r.name}
        </label>
      ))}
    </div>
  );
}

export default function UsersPage() {
  const { user: me } = useAuth();
  const [rows, setRows] = useState<UserSummary[]>([]);
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [modal, setModal] = useState<
    null | { kind: 'create' } | { kind: 'roles'; u: UserSummary } | { kind: 'temp'; pw: string }
  >(null);

  const load = useCallback(async () => {
    try {
      const res = await apiPage<UserSummary>(
        `/users?page=${page}&page_size=15${q ? `&q=${encodeURIComponent(q)}` : ''}`,
      );
      setRows(res.data);
      setPages(res.meta.total_pages || 1);
      setError(null);
    } catch (e) {
      setError(errMsg(e));
    }
  }, [page, q]);

  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    api<RoleSummary[]>('/roles')
      .then(setRoles)
      .catch(() => undefined);
  }, []);

  async function act(fn: () => Promise<unknown>, ok: string) {
    try {
      setError(null);
      await fn();
      setNotice(ok);
      await load();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  const [form, setForm] = useState({ full_name: '', email: '', phone: '', roles: [] as string[] });
  async function create(e: FormEvent) {
    e.preventDefault();
    try {
      setError(null);
      const body = {
        full_name: form.full_name,
        roles: form.roles,
        ...(form.email ? { email: form.email } : {}),
        ...(form.phone ? { phone: form.phone } : {}),
      };
      const res = await api<{ temporary_password: string }>('/users', jsonBody(body));
      setForm({ full_name: '', email: '', phone: '', roles: [] });
      setModal({ kind: 'temp', pw: res.temporary_password });
      await load();
    } catch (e2) {
      setError(errMsg(e2));
    }
  }

  const [editRoles, setEditRoles] = useState<string[]>([]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Users</h1>
        <Can permission="users.create">
          <Button onClick={() => setModal({ kind: 'create' })}>Add user</Button>
        </Can>
      </div>
      <input
        className={`${inputCls} max-w-sm`}
        placeholder="Search name, email or phone"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setPage(1);
        }}
        aria-label="Search users"
      />
      {error && <Alert>{error}</Alert>}
      {notice && <Alert kind="success">{notice}</Alert>}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-600">
            <tr>
              <th className="p-3">Name</th>
              <th className="p-3">Contact</th>
              <th className="p-3">Roles</th>
              <th className="p-3">Status</th>
              <th className="p-3">Last sign-in</th>
              <th className="p-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className="border-t border-slate-100 align-top">
                <td className="p-3 font-medium">
                  {u.full_name}
                  {u.must_change_password && (
                    <div className="text-xs text-amber-700">Must change password</div>
                  )}
                </td>
                <td className="p-3 text-slate-600">{u.email ?? u.phone}</td>
                <td className="space-x-1 p-3">
                  {u.roles.map((r) => (
                    <Badge key={r} tone="blue">
                      {r}
                    </Badge>
                  ))}
                </td>
                <td className="p-3">
                  <Badge tone={u.status === 'active' ? 'green' : 'red'}>{u.status}</Badge>
                </td>
                <td className="p-3 text-slate-600">
                  {u.last_login_at ? new Date(u.last_login_at).toLocaleString() : 'Never'}
                </td>
                <td className="space-x-1 p-3 text-right whitespace-nowrap">
                  <Can permission="roles.update">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setEditRoles(u.roles);
                        setModal({ kind: 'roles', u });
                      }}
                    >
                      Roles
                    </Button>
                  </Can>
                  <Can permission="users.update">
                    <Button
                      variant="secondary"
                      onClick={() => {
                        if (
                          confirm(
                            `Reset the password for ${u.full_name}? They will be signed out everywhere.`,
                          )
                        )
                          void act(async () => {
                            const r = await api<{ temporary_password: string }>(
                              `/users/${u.id}/reset-password`,
                              send('POST'),
                            );
                            setModal({ kind: 'temp', pw: r.temporary_password });
                          }, 'Password reset.');
                      }}
                    >
                      Reset password
                    </Button>
                    {u.id !== me?.id &&
                      (u.status === 'active' ? (
                        <Button
                          variant="danger"
                          onClick={() =>
                            confirm(`Deactivate ${u.full_name}?`) &&
                            void act(
                              () => api(`/users/${u.id}/deactivate`, send('POST')),
                              'User deactivated.',
                            )
                          }
                        >
                          Deactivate
                        </Button>
                      ) : (
                        <Button
                          variant="secondary"
                          onClick={() =>
                            void act(
                              () => api(`/users/${u.id}/activate`, send('POST')),
                              'User activated.',
                            )
                          }
                        >
                          Activate
                        </Button>
                      ))}
                  </Can>
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-500">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <Pager page={page} totalPages={pages} onPage={setPage} />

      {modal?.kind === 'create' && (
        <Modal title="Add user" onClose={() => setModal(null)}>
          <form onSubmit={create} className="space-y-3">
            <Field label="Full name">
              <input
                className={inputCls}
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                required
              />
            </Field>
            <Field label="Email">
              <input
                type="email"
                className={inputCls}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label="Phone" hint="Email or phone is required. Example: +254712345678">
              <input
                className={inputCls}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Field>
            <Field label="Roles">
              <RoleChecklist
                all={roles}
                value={form.roles}
                onChange={(v) => setForm({ ...form, roles: v })}
              />
            </Field>
            {error && <Alert>{error}</Alert>}
            <div className="flex justify-end gap-2">
              <Button type="button" variant="secondary" onClick={() => setModal(null)}>
                Cancel
              </Button>
              <Button disabled={form.roles.length === 0}>Create user</Button>
            </div>
          </form>
        </Modal>
      )}
      {modal?.kind === 'roles' && (
        <Modal title={`Roles for ${modal.u.full_name}`} onClose={() => setModal(null)}>
          <div className="space-y-3">
            <RoleChecklist all={roles} value={editRoles} onChange={setEditRoles} />
            {error && <Alert>{error}</Alert>}
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setModal(null)}>
                Cancel
              </Button>
              <Button
                disabled={editRoles.length === 0}
                onClick={() =>
                  void act(async () => {
                    await api(`/users/${modal.u.id}/roles`, send('PUT', { roles: editRoles }));
                    setModal(null);
                  }, 'Roles updated.')
                }
              >
                Save roles
              </Button>
            </div>
          </div>
        </Modal>
      )}
      {modal?.kind === 'temp' && (
        <Modal title="Temporary password" onClose={() => setModal(null)}>
          <TempPassword value={modal.pw} onDone={() => setModal(null)} />
        </Modal>
      )}
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { SCOPES, type RoleSummary, type Scope } from '@hsms/shared';
import {
  Alert,
  Badge,
  Button,
  Field,
  errMsg,
  inputCls,
} from '../../../design-system/primitives/ui';
import { Can } from '../../../design-system/patterns/Can';
import { api, jsonBody, send } from '../../../lib/api';
import { useAuth } from '../../../lib/auth';

interface RoleDetail extends Omit<RoleSummary, 'permission_count' | 'user_count'> {
  grants: { permission: string; scope: Scope }[];
}
interface Catalogue {
  permissions: string[];
  scopes: string[];
}

export default function RolesPage() {
  const { can, reloadUser } = useAuth();
  const [roles, setRoles] = useState<RoleSummary[]>([]);
  const [cat, setCat] = useState<Catalogue | null>(null);
  const [selected, setSelected] = useState<RoleDetail | null>(null);
  // permission -> scope (one scope per permission in this editor; the API supports several)
  const [draft, setDraft] = useState<Record<string, Scope>>({});
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [newName, setNewName] = useState('');
  const [filter, setFilter] = useState('');

  const loadRoles = () =>
    api<RoleSummary[]>('/roles')
      .then(setRoles)
      .catch((e) => setError(errMsg(e)));
  useEffect(() => {
    void loadRoles();
    api<Catalogue>('/permissions')
      .then(setCat)
      .catch((e) => setError(errMsg(e)));
  }, []);

  async function open(id: string) {
    try {
      setError(null);
      setNotice(null);
      const d = await api<RoleDetail>(`/roles/${id}`);
      setSelected(d);
      setDraft(Object.fromEntries(d.grants.map((g) => [g.permission, g.scope])));
    } catch (e) {
      setError(errMsg(e));
    }
  }

  const grouped = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const p of cat?.permissions ?? []) {
      const [r] = p.split('.');
      if (filter && !p.includes(filter.toLowerCase())) continue;
      m.set(r!, [...(m.get(r!) ?? []), p]);
    }
    return [...m.entries()];
  }, [cat, filter]);

  const readOnly = !can('roles.update') || selected?.name === 'SUPER_ADMIN';
  const multiScope = selected
    ? new Set(selected.grants.map((g) => g.permission)).size !== selected.grants.length
    : false;

  async function save() {
    if (!selected) return;
    try {
      setError(null);
      const grants = Object.entries(draft).map(([permission, scope]) => ({ permission, scope }));
      const d = await api<RoleDetail>(`/roles/${selected.id}/permissions`, send('PUT', { grants }));
      setSelected(d);
      setNotice('Permissions saved. They apply to users on their next request.');
      await loadRoles();
      await reloadUser();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  async function createRole() {
    try {
      setError(null);
      await api('/roles', jsonBody({ name: newName }));
      setNewName('');
      await loadRoles();
    } catch (e) {
      setError(errMsg(e));
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Roles & permissions</h1>
      {error && <Alert>{error}</Alert>}
      {notice && <Alert kind="success">{notice}</Alert>}
      <div className="grid gap-4 md:grid-cols-[260px_1fr]">
        <aside className="space-y-2">
          <ul className="max-h-[60vh] overflow-auto rounded-lg border border-slate-200 bg-white">
            {roles.map((r) => (
              <li key={r.id}>
                <button
                  onClick={() => void open(r.id)}
                  className={`flex w-full items-center justify-between px-3 py-2 text-left text-sm hover:bg-slate-50 ${selected?.id === r.id ? 'bg-blue-50 font-medium' : ''}`}
                >
                  <span>{r.name}</span>
                  <span className="text-xs text-slate-500">
                    {r.permission_count} perms · {r.user_count} users
                  </span>
                </button>
              </li>
            ))}
          </ul>
          <Can permission="roles.create">
            <div className="flex gap-2">
              <input
                className={inputCls}
                placeholder="NEW_ROLE_NAME"
                value={newName}
                onChange={(e) => setNewName(e.target.value.toUpperCase())}
                aria-label="New role name"
              />
              <Button onClick={() => void createRole()} disabled={!newName}>
                Add
              </Button>
            </div>
          </Can>
        </aside>

        <section className="rounded-lg border border-slate-200 bg-white p-4">
          {!selected ? (
            <p className="text-slate-500">Select a role to view or edit its permissions.</p>
          ) : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-semibold">
                  {selected.name} {selected.is_system && <Badge>system</Badge>}
                </h2>
                {!readOnly && <Button onClick={() => void save()}>Save changes</Button>}
              </div>
              {selected.name === 'SUPER_ADMIN' && (
                <Alert kind="info">
                  Super Administrator permissions are managed in code to prevent lock-out.
                </Alert>
              )}
              {multiScope && (
                <Alert kind="info">
                  This role holds some permissions at more than one scope. Saving here keeps one
                  scope per permission.
                </Alert>
              )}
              <Field label="Filter permissions">
                <input
                  className={`${inputCls} max-w-xs`}
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  placeholder="e.g. students"
                />
              </Field>
              <div className="space-y-3">
                {grouped.map(([resource, perms]) => (
                  <fieldset key={resource} className="rounded-md border border-slate-200 p-3">
                    <legend className="px-1 text-sm font-semibold">{resource}</legend>
                    <div className="grid gap-1 sm:grid-cols-2">
                      {perms.map((p) => (
                        <div key={p} className="flex items-center gap-2 text-sm">
                          <input
                            id={p}
                            type="checkbox"
                            disabled={readOnly}
                            checked={p in draft}
                            onChange={(e) => {
                              const next = { ...draft };
                              if (e.target.checked) next[p] = next[p] ?? 'SCHOOL';
                              else delete next[p];
                              setDraft(next);
                            }}
                          />
                          <label htmlFor={p} className="min-w-0 flex-1 truncate">
                            {p.split('.')[1]}
                          </label>
                          {p in draft && (
                            <select
                              aria-label={`Scope for ${p}`}
                              disabled={readOnly}
                              value={draft[p]}
                              onChange={(e) => setDraft({ ...draft, [p]: e.target.value as Scope })}
                              className="rounded border border-slate-300 px-1 py-0.5 text-xs"
                            >
                              {SCOPES.map((s) => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          )}
                        </div>
                      ))}
                    </div>
                  </fieldset>
                ))}
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

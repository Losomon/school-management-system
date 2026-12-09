import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { checkPassword } from '@hsms/shared';
import { Alert, Button, Field, errMsg, inputCls } from '../../design-system/primitives/ui';
import { api, jsonBody, setAccessToken } from '../../lib/api';
import { useAuth } from '../../lib/auth';

export default function ChangePassword() {
  const { user, reloadUser, logout } = useAuth();
  const nav = useNavigate();
  const forced = user?.must_change_password ?? false;
  const [current, setCurrent] = useState('');
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const policy = checkPassword(pw, user?.email);
    if (policy) return setError(policy);
    if (pw !== confirm) return setError('Passwords do not match');
    setBusy(true);
    setError(null);
    try {
      const res = await api<{ access_token: string }>(
        '/auth/change-password',
        jsonBody({ current_password: current, new_password: pw }),
      );
      setAccessToken(res.access_token);
      await reloadUser();
      nav('/', { replace: true });
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <form
        onSubmit={submit}
        className="w-full max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h1 className="text-xl font-semibold">
          {forced ? 'Choose a new password' : 'Change password'}
        </h1>
        {forced && (
          <Alert kind="info">
            Your password was set by an administrator. Choose your own before continuing.
          </Alert>
        )}
        <Field label={forced ? 'Temporary password' : 'Current password'}>
          <input
            type="password"
            className={inputCls}
            value={current}
            onChange={(e) => setCurrent(e.target.value)}
            autoComplete="current-password"
            required
          />
        </Field>
        <Field
          label="New password"
          hint="At least 10 characters. Avoid common passwords and your email."
        >
          <input
            type="password"
            className={inputCls}
            value={pw}
            onChange={(e) => setPw(e.target.value)}
            autoComplete="new-password"
            required
          />
        </Field>
        <Field label="Confirm new password">
          <input
            type="password"
            className={inputCls}
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            required
          />
        </Field>
        {error && <Alert>{error}</Alert>}
        <Button disabled={busy} className="w-full">
          {busy ? 'Saving…' : 'Update password'}
        </Button>
        <p className="text-xs text-slate-500">You will be signed out of other devices.</p>
        {forced ? (
          <button
            type="button"
            onClick={() => void logout()}
            className="text-sm text-blue-700 hover:underline"
          >
            Sign out
          </button>
        ) : (
          <Link to="/" className="text-sm text-blue-700 hover:underline">
            Cancel
          </Link>
        )}
      </form>
    </div>
  );
}

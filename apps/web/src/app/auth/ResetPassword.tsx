import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { checkPassword } from '@hsms/shared';
import { Alert, Button, Field, errMsg, inputCls } from '../../design-system/primitives/ui';
import { publicPost } from '../../lib/api';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const policy = checkPassword(pw);
    if (policy) return setError(policy);
    if (pw !== confirm) return setError('Passwords do not match');
    setBusy(true);
    setError(null);
    try {
      await publicPost('/auth/reset-password', { token, new_password: pw });
      setDone(true);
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
        <h1 className="text-xl font-semibold">Set a new password</h1>
        {!token ? (
          <Alert>This reset link is missing its token. Request a new one.</Alert>
        ) : done ? (
          <Alert kind="success">Password updated. You can now sign in.</Alert>
        ) : (
          <>
            <Field label="New password" hint="At least 10 characters. Avoid common passwords.">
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
          </>
        )}
        <Link
          to={done ? '/login' : '/forgot-password'}
          className="block text-sm text-blue-700 hover:underline"
        >
          {done ? 'Go to sign in' : 'Request a new link'}
        </Link>
      </form>
    </div>
  );
}

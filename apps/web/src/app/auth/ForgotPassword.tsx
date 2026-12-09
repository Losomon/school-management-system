import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Button, Field, errMsg, inputCls } from '../../design-system/primitives/ui';
import { publicPost } from '../../lib/api';

export default function ForgotPassword() {
  const [identifier, setIdentifier] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await publicPost('/auth/forgot-password', { identifier });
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
        <h1 className="text-xl font-semibold">Forgot password</h1>
        {done ? (
          <Alert kind="success">
            If an account with that email exists, a reset link has been sent. Check your inbox.
          </Alert>
        ) : (
          <>
            <Field label="Email or phone">
              <input
                className={inputCls}
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
                autoComplete="username"
              />
            </Field>
            {error && <Alert>{error}</Alert>}
            <Button disabled={busy} className="w-full">
              {busy ? 'Sending…' : 'Send reset link'}
            </Button>
            <p className="text-xs text-slate-500">
              Accounts without an email address: ask the school administrator to reset your
              password.
            </p>
          </>
        )}
        <Link to="/login" className="block text-sm text-blue-700 hover:underline">
          Back to sign in
        </Link>
      </form>
    </div>
  );
}

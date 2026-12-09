import { useState, type FormEvent } from 'react';
import { Link, Navigate, useSearchParams } from 'react-router-dom';
import { Shield, Lock, Eye, EyeOff, CheckCircle, AlertCircle, RotateCcw, Mail } from 'lucide-react';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { publicPost } from '../lib/api';
import { Button, Input, Card, Alert } from '../components/ui';

export default function ForgotPassword() {
  const { user } = useAuth();
  const [identifier, setIdentifier] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await publicPost('/auth/forgot-password', { identifier });
      setSubmitted(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not send reset link. Try again.');
    } finally {
      setBusy(false);
    }
  }

  if (submitted) {
    return (
      <div className="flex min-h-screen items-center justify-center p-4 bg-background">
        <div className="w-full max-w-md text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
            <CheckCircle size={32} className="text-green-600" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-slate-900">Check your inbox</h1>
          <p className="mt-2 text-slate-600">
            If an account exists for <strong>{identifier}</strong>, you'll receive a password reset link shortly.
          </p>
          <div className="mt-6 space-y-3">
            <Link to="/login" className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-white hover:bg-primary-hover transition-colors">
              Back to Sign In
            </Link>
            <button onClick={() => setSubmitted(false)} className="text-sm font-medium text-primary hover:text-primary-hover">
              Use a different email or phone
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Shield size={24} className="text-white" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-slate-900">Forgot password?</h1>
          <p className="mt-2 text-slate-600">Enter your email or phone and we'll send you a reset link.</p>
        </div>

        <Card>
          <form onSubmit={submit} className="space-y-5">
            {error && <Alert>{error}</Alert>}

            <Input
              label="Email or phone"
              type="text"
              autoComplete="username"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              placeholder="Enter your email or phone"
              required
              leftIcon={<Mail size={18} className="text-slate-400" />}
            />

            <Button type="submit" fullWidth loading={busy}>
              Send reset link
            </Button>
          </form>
        </Card>

        <p className="mt-6 text-center text-sm text-slate-500">
          <Link to="/login" className="font-medium text-primary hover:text-primary-hover">
            ← Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
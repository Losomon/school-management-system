import { useState, type FormEvent } from 'react';
import { Shield, Lock, Eye, EyeOff, CheckCircle, AlertCircle, RotateCcw } from 'lucide-react';
import { ApiError } from '../lib/api';
import { useAuth } from '../lib/auth';
import { api } from '../lib/api';
import { Button, Input, Card, Alert } from '../components/ui';

export default function ChangePassword() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (newPassword.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ current_password: currentPassword, new_password: newPassword }),
      });
      // Reload user to clear must_change_password flag
      window.location.href = '/';
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not change password. Try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-background">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
            <Shield size={24} className="text-white" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-semibold text-slate-900">{user?.must_change_password ? 'Set your password' : 'Change password'}</h1>
          <p className="mt-2 text-slate-600">
            {user?.must_change_password
              ? 'Your administrator requires you to set a new password before continuing.'
              : 'Enter your current password and a new password.'}
          </p>
        </div>

        <Card>
          <form onSubmit={submit} className="space-y-5">
            {error && <Alert>{error}</Alert>}

            <div className="relative">
              <Input
                label="Current password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Enter current password"
                required
                leftIcon={<Lock size={18} className="text-slate-400" />}
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                }
              />
            </div>

            <div className="relative">
              <Input
                label="New password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password"
                required
                minLength={8}
                leftIcon={<Lock size={18} className="text-slate-400" />}
              />
            </div>

            <Input
              label="Confirm new password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              required
              leftIcon={<Lock size={18} className="text-slate-400" />}
            />

            <Button type="submit" fullWidth loading={busy}>
              {user?.must_change_password ? 'Set password' : 'Change password'}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
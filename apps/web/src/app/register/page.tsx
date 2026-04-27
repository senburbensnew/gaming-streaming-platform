'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { useAuthStore } from '@/store/auth.store';
import api from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function update(field: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.post('/api/auth/register', form);
      setAuth(res.data.user, res.data.accessToken, res.data.refreshToken);
      router.push('/dashboard');
    } catch (err: unknown) {
      const message = (err as { response?: { data?: { error?: string } } }).response?.data?.error;
      setError(message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-full flex items-center justify-center py-20 px-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-twitch-purple mb-1">StreamHub</h1>
          <p className="text-stream-muted text-sm">Create your account</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-stream-surface rounded-lg p-6 border border-stream-border space-y-4">
          {error && (
            <div className="bg-red-900/30 border border-red-700 text-red-300 text-sm px-3 py-2 rounded">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-stream-text mb-1">Username</label>
            <input
              type="text"
              value={form.username}
              onChange={update('username')}
              required
              minLength={3}
              maxLength={25}
              pattern="[a-zA-Z0-9_]+"
              autoComplete="username"
              placeholder="Letters, numbers, underscores"
              className="w-full bg-stream-surface2 border border-stream-border rounded px-3 py-2 text-sm text-stream-text placeholder:text-stream-muted focus:outline-none focus:border-twitch-purple transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stream-text mb-1">Email</label>
            <input
              type="email"
              value={form.email}
              onChange={update('email')}
              required
              autoComplete="email"
              className="w-full bg-stream-surface2 border border-stream-border rounded px-3 py-2 text-sm text-stream-text placeholder:text-stream-muted focus:outline-none focus:border-twitch-purple transition-colors"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-stream-text mb-1">Password</label>
            <input
              type="password"
              value={form.password}
              onChange={update('password')}
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="At least 8 characters"
              className="w-full bg-stream-surface2 border border-stream-border rounded px-3 py-2 text-sm text-stream-text placeholder:text-stream-muted focus:outline-none focus:border-twitch-purple transition-colors"
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Creating account...' : 'Create account'}
          </Button>

          <p className="text-center text-sm text-stream-muted">
            Already have an account?{' '}
            <Link href="/login" className="text-twitch-purple hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

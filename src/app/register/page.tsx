'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, UserPlus } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { VoltLabMark } from '@/components/BrandLogo';

export default function RegisterPage() {
  const router = useRouter();
  const { setUser, notify } = useApp();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });

      const data = (await res.json()) as {
        user?: { id: number; name: string; email: string; role: 'USER' | 'ADMIN' };
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? 'Registration failed');
        return;
      }

      setUser({
        userId: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
      });
      notify('Student account created', 'success');
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network error while creating account');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <div
        className="rounded-lg border p-6 sm:p-8"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div className="flex items-center gap-3">
          <VoltLabMark className="h-9 w-9 shrink-0" />
          <div>
            <h1 className="text-xl font-bold tracking-tight">Create Student Account</h1>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Order lab hardware and track 3D study components.
            </p>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-md border px-3 py-2 text-xs font-medium"
            style={{
              borderColor: 'var(--accent-danger)',
              backgroundColor: 'rgba(185, 28, 28, 0.1)',
              color: 'var(--accent-danger)',
            }}
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label htmlFor="reg-name" className="mb-1 block text-xs font-medium">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              required
              minLength={2}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Priya Nair"
              className="h-10 w-full rounded-md border px-3 text-sm"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="mb-1 block text-xs font-medium">
              University or Personal Email
            </label>
            <input
              id="reg-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="priya@ece.edu"
              className="h-10 w-full rounded-md border px-3 text-sm"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="mb-1 block text-xs font-medium">
              Password (min 6 characters)
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="h-10 w-full rounded-md border px-3 text-sm"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="precision-cta inline-flex h-10 w-full items-center justify-center gap-2 rounded-md text-sm font-semibold transition-opacity disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <UserPlus className="h-4 w-4" />
            )}
            <span>{submitting ? 'Creating account...' : 'Create Account'}</span>
          </button>
        </form>

        <p className="mt-5 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold underline underline-offset-4"
            style={{ color: 'var(--accent-emerald)' }}
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

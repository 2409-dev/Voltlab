'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, LogIn } from 'lucide-react';
import { useApp } from '@/components/Providers';
import { VoltLabMark } from '@/components/BrandLogo';
import type { SessionPayload } from '@/lib/auth';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next');
  const { setUser, notify } = useApp();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        user?: { id: number; name: string; email: string; role: 'USER' | 'ADMIN' };
        error?: string;
      };

      if (!res.ok || !data.user) {
        setError(data.error ?? 'Sign in failed');
        return;
      }

      const sessionUser: SessionPayload = {
        userId: data.user.id,
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
      };
      setUser(sessionUser);
      notify(`Signed in as ${data.user.name}`, 'success');

      if (nextPath && nextPath.startsWith('/')) {
        router.push(nextPath);
      } else if (data.user.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
      router.refresh();
    } catch {
      setError('Network error while signing in');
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
            <h1 className="text-xl font-bold tracking-tight">Sign in to VoltLab</h1>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
              Access your ECE orders, 3D labs, or admin bench.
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
            <label htmlFor="login-email" className="mb-1 block text-xs font-medium">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@voltlab.dev"
              className="h-10 w-full rounded-md border px-3 text-sm"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <div>
            <label htmlFor="login-password" className="mb-1 block text-xs font-medium">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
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
              <LogIn className="h-4 w-4" />
            )}
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
          </button>
        </form>

        {/* Demo Account Quick-Fill for Verification */}
        <div
          className="mt-6 rounded-md border p-3.5 text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-canvas)',
          }}
        >
          <p className="font-mono text-[11px] uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Seeded Demo Accounts
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setEmail('student@voltlab.dev');
                setPassword('Student@123');
              }}
              className="rounded border px-2.5 py-1.5 text-left hover:opacity-85"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
            >
              <div className="font-semibold">Student</div>
              <div className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                student@voltlab.dev
              </div>
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('admin@voltlab.dev');
                setPassword('Admin@123');
              }}
              className="rounded border px-2.5 py-1.5 text-left hover:opacity-85"
              style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-surface)' }}
            >
              <div className="font-semibold">Admin</div>
              <div className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                admin@voltlab.dev
              </div>
            </button>
          </div>
        </div>

        <p className="mt-5 text-center text-xs" style={{ color: 'var(--text-muted)' }}>
          New to VoltLab?{' '}
          <Link
            href="/register"
            className="font-semibold underline underline-offset-4"
            style={{ color: 'var(--accent-emerald)' }}
          >
            Create a student account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-xs font-mono">Loading sign-in...</div>}>
      <LoginForm />
    </Suspense>
  );
}

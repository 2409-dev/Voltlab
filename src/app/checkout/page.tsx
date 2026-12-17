'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, Loader2, Lock, ShoppingBag } from 'lucide-react';
import { useApp } from '@/components/Providers';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, cart, cartTotalCents, clearCart, notify } = useApp();

  const [form, setForm] = useState({
    fullName: user?.name ?? '',
    email: user?.email ?? '',
    phone: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    country: 'India',
    institution: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const updateField = (field: keyof typeof form, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((c) => ({ productId: c.productId, quantity: c.quantity })),
          shippingAddress: form,
        }),
      });

      const data = (await res.json()) as { order?: { id: number }; error?: string };
      if (!res.ok || !data.order) {
        setError(data.error ?? 'Could not place order');
        return;
      }

      clearCart();
      notify(`Order #${data.order.id} placed successfully`, 'success');
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Network error while submitting order');
    } finally {
      setSubmitting(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
        <ShoppingBag className="mx-auto h-10 w-10" style={{ color: 'var(--text-muted)' }} />
        <h1 className="mt-4 text-2xl font-bold">Your bench cart is empty</h1>
        <p className="mt-2 text-sm" style={{ color: 'var(--text-muted)' }}>
          Add components from the catalog before checking out.
        </p>
        <Link
          href="/catalog"
          className="precision-cta mt-6 inline-flex h-10 items-center rounded-md px-5 text-sm font-semibold"
        >
          Browse Components
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        href="/catalog"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-mono hover:underline"
        style={{ color: 'var(--text-muted)' }}
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to Catalog</span>
      </Link>

      <h1 className="text-2xl font-bold tracking-tight">Lab Hardware Checkout</h1>
      <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
        Stock is reserved and decremented atomically when you submit your order.
      </p>

      {!user ? (
        <div
          className="mt-6 rounded-lg border p-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--accent-amber)',
          }}
        >
          <div className="flex items-start gap-3">
            <Lock className="mt-0.5 h-5 w-5 shrink-0" style={{ color: 'var(--accent-amber)' }} />
            <div>
              <h2 className="text-sm font-semibold">Sign in to complete your order</h2>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-secondary)' }}>
                Your {cart.length} cart item(s) remain saved locally. Sign in with your
                student or admin account to track order status and access 3D study guides.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link
                  href="/login?next=/checkout"
                  className="precision-cta inline-flex h-9 items-center rounded-md px-4 text-xs font-semibold"
                >
                  Sign In to Continue
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-9 items-center rounded-md border px-4 text-xs font-semibold"
                  style={{ borderColor: 'var(--border-strong)' }}
                >
                  Create Student Account
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* Shipping Form */}
          <form
            onSubmit={handlePlaceOrder}
            className="lg:col-span-7 rounded-lg border p-6 space-y-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h2 className="text-base font-semibold">Lab / Student Shipping Details</h2>

            {error && (
              <div
                role="alert"
                className="rounded-md border px-3 py-2 text-xs font-medium"
                style={{
                  borderColor: 'var(--accent-danger)',
                  backgroundColor: 'rgba(185, 28, 28, 0.1)',
                  color: 'var(--accent-danger)',
                }}
              >
                {error}
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-name" className="mb-1 block text-xs font-medium">
                  Full Name
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => updateField('fullName', e.target.value)}
                  className="h-10 w-full rounded-md border px-3 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label htmlFor="co-email" className="mb-1 block text-xs font-medium">
                  Email
                </label>
                <input
                  id="co-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => updateField('email', e.target.value)}
                  className="h-10 w-full rounded-md border px-3 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="co-phone" className="mb-1 block text-xs font-medium">
                  Phone Number
                </label>
                <input
                  id="co-phone"
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => updateField('phone', e.target.value)}
                  placeholder="+91 98765 43210"
                  className="h-10 w-full rounded-md border px-3 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label htmlFor="co-inst" className="mb-1 block text-xs font-medium">
                  Department / College (optional)
                </label>
                <input
                  id="co-inst"
                  type="text"
                  value={form.institution}
                  onChange={(e) => updateField('institution', e.target.value)}
                  placeholder="ECE Embedded Systems Lab"
                  className="h-10 w-full rounded-md border px-3 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>

            <div>
              <label htmlFor="co-addr1" className="mb-1 block text-xs font-medium">
                Street / Hostel / Lab Address
              </label>
              <input
                id="co-addr1"
                type="text"
                required
                value={form.addressLine1}
                onChange={(e) => updateField('addressLine1', e.target.value)}
                placeholder="Building 4, Electronics Block"
                className="h-10 w-full rounded-md border px-3 text-sm"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="co-city" className="mb-1 block text-xs font-medium">
                  City
                </label>
                <input
                  id="co-city"
                  type="text"
                  required
                  value={form.city}
                  onChange={(e) => updateField('city', e.target.value)}
                  className="h-10 w-full rounded-md border px-3 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label htmlFor="co-state" className="mb-1 block text-xs font-medium">
                  State
                </label>
                <input
                  id="co-state"
                  type="text"
                  required
                  value={form.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className="h-10 w-full rounded-md border px-3 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
              <div>
                <label htmlFor="co-zip" className="mb-1 block text-xs font-medium">
                  Postal Code
                </label>
                <input
                  id="co-zip"
                  type="text"
                  required
                  value={form.postalCode}
                  onChange={(e) => updateField('postalCode', e.target.value)}
                  className="h-10 w-full rounded-md border px-3 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="precision-cta mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md text-sm font-semibold transition-opacity disabled:opacity-50"
            >
              {submitting ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle2 className="h-4 w-4" />
              )}
              <span>
                {submitting
                  ? 'Confirming Stock & Order...'
                  : `Place Order · $${(cartTotalCents / 100).toFixed(2)}`}
              </span>
            </button>
          </form>

          {/* Order Summary */}
          <div className="lg:col-span-5">
            <div
              className="rounded-lg border p-6"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <h2 className="text-base font-semibold">Order Summary</h2>
              <ul className="mt-4 divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {cart.map((item) => (
                  <li key={item.productId} className="flex items-center justify-between gap-3 py-3 text-xs">
                    <div className="min-w-0">
                      <div className="truncate font-semibold">{item.name}</div>
                      <div className="font-mono" style={{ color: 'var(--text-muted)' }}>
                        {item.sku} × {item.quantity}
                      </div>
                    </div>
                    <span className="font-mono font-semibold">
                      ${((item.priceCents * item.quantity) / 100).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
              <div
                className="mt-4 flex items-center justify-between border-t pt-4 text-sm font-semibold"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <span>Total (Lab Pickup / Standard Dispatch)</span>
                <span className="font-mono text-lg">
                  ${(cartTotalCents / 100).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useApp } from './Providers';

export function CartDrawer() {
  const {
    cart,
    isCartOpen,
    setCartOpen,
    updateCartQty,
    removeFromCart,
    cartTotalCents,
    cartCount,
  } = useApp();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isCartOpen) setCartOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isCartOpen, setCartOpen]);

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Bench Cart">
      <div
        className="fixed inset-0 bg-black/55"
        onClick={() => setCartOpen(false)}
      />
      <aside
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" style={{ color: 'var(--accent-emerald)' }} />
            <h2 className="text-sm font-semibold">
              Bench Cart <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>({cartCount})</span>
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            aria-label="Close cart"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-sm font-medium">Your bench cart is empty</p>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                Add microcontrollers, sensors, or prototyping gear from the catalog.
              </p>
              <Link
                href="/catalog"
                onClick={() => setCartOpen(false)}
                className="precision-cta mt-4 rounded-md px-4 py-2 text-xs font-semibold"
              >
                Browse Catalog
              </Link>
            </div>
          ) : (
            <ul className="space-y-3">
              {cart.map((item) => (
                <li
                  key={item.productId}
                  className="flex gap-3 rounded-md border p-3"
                  style={{
                    borderColor: 'var(--border-subtle)',
                    backgroundColor: 'var(--bg-canvas)',
                  }}
                >
                  <img
                    src={item.thumbnailUrl}
                    alt={item.name}
                    width={64}
                    height={44}
                    className="h-12 w-16 shrink-0 rounded border object-cover"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  />
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={() => setCartOpen(false)}
                      className="block truncate text-xs font-semibold hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="mt-0.5 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      {item.sku} · ${(item.priceCents / 100).toFixed(2)}
                    </p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center rounded border" style={{ borderColor: 'var(--border-subtle)' }}>
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${item.name}`}
                          onClick={() => updateCartQty(item.productId, item.quantity - 1)}
                          className="flex h-7 w-7 items-center justify-center hover:opacity-80"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2 font-mono text-xs">{item.quantity}</span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${item.name}`}
                          onClick={() => updateCartQty(item.productId, item.quantity + 1)}
                          className="flex h-7 w-7 items-center justify-center hover:opacity-80"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                      <button
                        type="button"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => removeFromCart(item.productId)}
                        className="p-1 text-xs hover:opacity-80"
                        style={{ color: 'var(--accent-danger)' }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div
            className="border-t p-5 space-y-3"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <div className="flex items-center justify-between text-sm">
              <span style={{ color: 'var(--text-secondary)' }}>Subtotal</span>
              <span className="font-mono font-semibold">
                ${(cartTotalCents / 100).toFixed(2)}
              </span>
            </div>
            <Link
              href="/checkout"
              onClick={() => setCartOpen(false)}
              className="precision-cta block w-full rounded-md py-2.5 text-center text-sm font-semibold transition-opacity"
            >
              Proceed to Checkout
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}

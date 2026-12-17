'use client';

import React from 'react';
import Link from 'next/link';
import { Box, ShoppingCart } from 'lucide-react';
import type { ProductWithCategory } from '@/lib/catalog';
import { useApp } from './Providers';

export function ProductCard({ product }: { product: ProductWithCategory }) {
  const { addToCart, setCartOpen } = useApp();
  const inStock = product.stock > 0;
  const lowStock = product.stock > 0 && product.stock < 15;

  const specPairs = Object.entries(product.specs).slice(0, 2);

  return (
    <article
      className="group flex flex-col overflow-hidden rounded-lg border transition-colors"
      style={{
        backgroundColor: 'var(--card)',
        borderColor: 'var(--border)',
      }}
    >
      <Link
        href={`/products/${product.slug}`}
        className="aspect-[16/11] w-full overflow-hidden border-b relative block"
        style={{
          borderColor: 'var(--border)',
          backgroundColor: '#111216',
        }}
      >
        <img
          src={product.thumbnailUrl}
          alt={`${product.name} technical diagram`}
          width={320}
          height={220}
          loading="lazy"
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
        />
        {product.modelUrl && (
          <span
            className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded border px-2 py-0.5 font-mono text-[10px] font-semibold"
            style={{
              backgroundColor: 'rgba(17, 18, 22, 0.9)',
              borderColor: 'var(--accent)',
              color: '#F59E0B',
            }}
          >
            <Box className="h-3 w-3" />
            <span>3D LAB</span>
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
          <span style={{ color: 'var(--text-muted)' }}>{product.sku}</span>
          <span
            className="rounded px-1.5 py-0.5 font-medium"
            style={{
              backgroundColor:
                !inStock || lowStock ? 'var(--status-alert-soft)' : 'var(--status-ok-soft)',
              color: !inStock || lowStock ? 'var(--status-alert)' : 'var(--status-ok)',
            }}
          >
            {!inStock
              ? 'Out of stock'
              : lowStock
                ? `Low stock (${product.stock})`
                : `In stock (${product.stock})`}
          </span>
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-2 text-sm font-semibold leading-snug hover:underline"
          style={{ color: 'var(--text-primary)' }}
        >
          {product.name}
        </Link>

        <p
          className="mt-1 line-clamp-2 text-xs leading-relaxed"
          style={{ color: 'var(--text-muted)' }}
        >
          {product.shortDescription}
        </p>

        {specPairs.length > 0 && (
          <dl
            className="mt-3 space-y-1 rounded border p-2 text-[11px] font-mono"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--bg)',
            }}
          >
            {specPairs.map(([k, v]) => (
              <div key={k} className="flex items-center justify-between gap-2">
                <dt className="truncate" style={{ color: 'var(--text-muted)' }}>
                  {k}
                </dt>
                <dd className="truncate font-medium" style={{ color: 'var(--text-secondary)' }}>
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 pt-4">
          <span className="font-mono text-base font-bold" style={{ color: 'var(--text-primary)' }}>
            ${(product.priceCents / 100).toFixed(2)}
          </span>
          <div className="flex items-center gap-1.5">
            <Link
              href={`/products/${product.slug}`}
              className="inline-flex h-8 items-center rounded-md border px-2.5 text-xs font-medium transition-colors hover:opacity-85"
              style={{
                borderColor: 'var(--border)',
                color: 'var(--text-secondary)',
              }}
            >
              Inspect
            </Link>
            <button
              type="button"
              disabled={!inStock}
              onClick={() => {
                addToCart({
                  productId: product.id,
                  slug: product.slug,
                  name: product.name,
                  sku: product.sku,
                  priceCents: product.priceCents,
                  thumbnailUrl: product.thumbnailUrl,
                  stock: product.stock,
                });
                setCartOpen(true);
              }}
              className="precision-cta inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-opacity disabled:opacity-40"
            >
              <ShoppingCart className="h-3.5 w-3.5" />
              <span>Add</span>
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

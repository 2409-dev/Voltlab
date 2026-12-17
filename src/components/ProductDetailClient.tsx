'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  Bot,
  ChevronRight,
  Cpu,
  Minus,
  Plus,
  ShoppingCart,
  Sliders,
} from 'lucide-react';
import type { ProductWithCategory } from '@/lib/catalog';
import { useApp } from './Providers';
import { Product3DStudio } from './Product3DStudio';
import { MarkdownView } from './MarkdownView';
import { AiTutorPanel } from './AiTutorPanel';

type TabKey = 'guide' | 'specs' | 'tutor';

export function ProductDetailClient({
  product,
}: {
  product: ProductWithCategory;
}) {
  const { addToCart, setCartOpen, openTutor } = useApp();
  const [qty, setQty] = useState(1);
  const [activeTab, setActiveTab] = useState<TabKey>('guide');

  const inStock = product.stock > 0;
  const lowStock = product.stock > 0 && product.stock < 15;
  const specEntries = Object.entries(product.specs);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center gap-1.5 text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
        <Link href="/catalog" className="hover:underline">
          Catalog
        </Link>
        {product.parentCategoryName && product.parentCategorySlug && (
          <>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link
              href={`/catalog?parent=${encodeURIComponent(product.parentCategorySlug)}`}
              className="hover:underline"
            >
              {product.parentCategoryName}
            </Link>
          </>
        )}
        <ChevronRight className="h-3.5 w-3.5" />
        <Link
          href={`/catalog?categories=${encodeURIComponent(product.categorySlug)}`}
          className="hover:underline"
        >
          {product.categoryName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span style={{ color: 'var(--text-primary)' }}>{product.sku}</span>
      </nav>

      {/* Main 2-Panel Workbench */}
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Panel: 3D Learning Studio */}
        <div className="lg:col-span-7">
          <Product3DStudio
            modelUrl={product.modelUrl}
            posterUrl={product.posterUrl}
            thumbnailUrl={product.thumbnailUrl}
            productName={product.name}
            hotspots={product.hotspots}
            specs={product.specs}
          />
        </div>

        {/* Right Panel: E-Commerce & Quick Specs */}
        <div className="lg:col-span-5">
          <div
            className="rounded-lg border p-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span style={{ color: 'var(--text-muted)' }}>SKU: {product.sku}</span>
              <span
                className="rounded px-2 py-0.5 font-medium"
                style={{
                  backgroundColor:
                    !inStock || lowStock ? 'var(--status-alert-soft)' : 'var(--status-ok-soft)',
                  color: !inStock || lowStock ? 'var(--status-alert)' : 'var(--status-ok)',
                }}
              >
                {!inStock
                  ? 'Out of Stock'
                  : lowStock
                    ? `Low Stock · ${product.stock} left`
                    : `In Stock · ${product.stock} units`}
              </span>
            </div>

            <h1 className="mt-3 text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>
              {product.name}
            </h1>

            <p className="mt-2.5 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              {product.shortDescription}
            </p>

            <div className="mt-5 flex items-baseline gap-3">
              <span className="font-mono text-3xl font-bold" style={{ color: 'var(--text-primary)' }}>
                ${(product.priceCents / 100).toFixed(2)}
              </span>
              <span className="text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                per unit / pack
              </span>
            </div>

            {/* Quantity + Cart Controls */}
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div
                className="inline-flex h-11 items-center rounded-md border"
                style={{
                  borderColor: 'var(--border-subtle)',
                  backgroundColor: 'var(--bg-canvas)',
                }}
              >
                <button
                  type="button"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="flex h-full w-10 items-center justify-center hover:opacity-80"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center font-mono text-sm font-semibold">{qty}</span>
                <button
                  type="button"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                  className="flex h-full w-10 items-center justify-center hover:opacity-80"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                disabled={!inStock}
                onClick={() => {
                  addToCart(
                    {
                      productId: product.id,
                      slug: product.slug,
                      name: product.name,
                      sku: product.sku,
                      priceCents: product.priceCents,
                      thumbnailUrl: product.thumbnailUrl,
                      stock: product.stock,
                    },
                    qty
                  );
                  setCartOpen(true);
                }}
                className="precision-cta inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-md px-5 text-sm font-semibold transition-opacity disabled:opacity-40"
              >
                <ShoppingCart className="h-4 w-4" />
                <span>Add to Bench Cart</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                openTutor({
                  slug: product.slug,
                  name: product.name,
                  sku: product.sku,
                })
              }
              className="mt-3 inline-flex h-10 w-full items-center justify-center gap-2 rounded-md border text-xs font-semibold transition-colors hover:opacity-90"
              style={{
                borderColor: 'var(--border-strong)',
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text-primary)',
              }}
            >
              <Bot className="h-4 w-4" style={{ color: 'var(--accent-emerald)' }} />
              <span>Ask AI Lab Tutor About This Component</span>
            </button>

            {/* Quick Electrical Specs Table */}
            <div className="mt-6 border-t pt-5" style={{ borderColor: 'var(--border-subtle)' }}>
              <div className="mb-2.5 flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                <Cpu className="h-3.5 w-3.5" />
                <span>Quick Electrical Specs</span>
              </div>
              <dl className="divide-y rounded-md border text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                {specEntries.slice(0, 5).map(([key, val]) => (
                  <div
                    key={key}
                    className="grid grid-cols-5 gap-2 px-3 py-2"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <dt className="col-span-2 font-medium" style={{ color: 'var(--text-muted)' }}>
                      {key}
                    </dt>
                    <dd className="col-span-3 text-right font-mono" style={{ color: 'var(--text-primary)' }}>
                      {val}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Learning Tabs */}
      <section className="mt-10">
        <div
          role="tablist"
          aria-label="Component learning resources"
          className="flex flex-wrap gap-2 border-b pb-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'guide'}
            onClick={() => setActiveTab('guide')}
            className="inline-flex h-10 items-center gap-2 rounded-md border px-4 text-xs font-semibold transition-colors"
            style={{
              borderColor:
                activeTab === 'guide' ? 'var(--accent-emerald)' : 'var(--border-subtle)',
              backgroundColor:
                activeTab === 'guide' ? 'var(--accent-emerald-soft)' : 'var(--bg-surface)',
              color:
                activeTab === 'guide' ? 'var(--accent-emerald)' : 'var(--text-secondary)',
            }}
          >
            <BookOpen className="h-4 w-4" />
            <span>Working Principle & Guide</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'specs'}
            onClick={() => setActiveTab('specs')}
            className="inline-flex h-10 items-center gap-2 rounded-md border px-4 text-xs font-semibold transition-colors"
            style={{
              borderColor:
                activeTab === 'specs' ? 'var(--accent-emerald)' : 'var(--border-subtle)',
              backgroundColor:
                activeTab === 'specs' ? 'var(--accent-emerald-soft)' : 'var(--bg-surface)',
              color:
                activeTab === 'specs' ? 'var(--accent-emerald)' : 'var(--text-secondary)',
            }}
          >
            <Sliders className="h-4 w-4" />
            <span>Full Specifications</span>
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'tutor'}
            onClick={() => setActiveTab('tutor')}
            className="inline-flex h-10 items-center gap-2 rounded-md border px-4 text-xs font-semibold transition-colors"
            style={{
              borderColor:
                activeTab === 'tutor' ? 'var(--accent-emerald)' : 'var(--border-subtle)',
              backgroundColor:
                activeTab === 'tutor' ? 'var(--accent-emerald-soft)' : 'var(--bg-surface)',
              color:
                activeTab === 'tutor' ? 'var(--accent-emerald)' : 'var(--text-secondary)',
            }}
          >
            <Bot className="h-4 w-4" />
            <span>AI Lab Tutor</span>
          </button>
        </div>

        <div
          className="mt-4 rounded-lg border p-6"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          {activeTab === 'guide' && (
            <div className="max-w-3xl">
              <MarkdownView content={product.learningGuideMarkdown} />
            </div>
          )}

          {activeTab === 'specs' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b" style={{ borderColor: 'var(--border-subtle)' }}>
                    <th className="py-2.5 pr-4 font-mono text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                      Parameter
                    </th>
                    <th className="py-2.5 font-mono text-xs uppercase" style={{ color: 'var(--text-muted)' }}>
                      Specification
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                  {specEntries.map(([key, val]) => (
                    <tr key={key}>
                      <td className="py-3 pr-4 font-medium" style={{ color: 'var(--text-secondary)' }}>
                        {key}
                      </td>
                      <td className="py-3 font-mono text-xs sm:text-sm" style={{ color: 'var(--text-primary)' }}>
                        {val}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {activeTab === 'tutor' && (
            <AiTutorPanel productSlug={product.slug} productName={product.name} />
          )}
        </div>
      </section>
    </div>
  );
}

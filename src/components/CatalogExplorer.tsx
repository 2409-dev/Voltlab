'use client';

import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Filter, Search, X } from 'lucide-react';
import type { ParentCategoryNode, ProductWithCategory } from '@/lib/catalog';
import { ProductCard } from './ProductCard';

type SortMode = 'featured' | 'price-asc' | 'price-desc' | 'stock-desc' | 'newest';

export function CatalogExplorer({
  categories,
  initialProducts,
  initialQuery = '',
  initialSelectedCategories = [],
  initialParentSlug = '',
}: {
  categories: ParentCategoryNode[];
  initialProducts: ProductWithCategory[];
  initialQuery?: string;
  initialSelectedCategories?: string[];
  initialParentSlug?: string;
}) {
  const [search, setSearch] = useState(initialQuery);
  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(() => {
    if (initialSelectedCategories.length > 0) return initialSelectedCategories;
    if (initialParentSlug) {
      const parent = categories.find((c) => c.slug === initialParentSlug);
      if (parent) return parent.subcategories.map((s) => s.slug);
    }
    return [];
  });
  const [sort, setSort] = useState<SortMode>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [expandedParents, setExpandedParents] = useState<Record<number, boolean>>(() => {
    const initial: Record<number, boolean> = {};
    for (const p of categories) {
      initial[p.id] =
        !initialParentSlug ||
        p.slug === initialParentSlug ||
        p.subcategories.some((s) => initialSelectedCategories.includes(s.slug));
    }
    return initial;
  });

  const toggleParentExpand = (id: number) => {
    setExpandedParents((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSubcategory = (slug: string) => {
    setSelectedSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug]
    );
  };

  const toggleWholeParent = (parent: ParentCategoryNode) => {
    const subSlugs = parent.subcategories.map((s) => s.slug);
    const allSelected = subSlugs.every((s) => selectedSlugs.includes(s));
    if (allSelected) {
      setSelectedSlugs((prev) => prev.filter((s) => !subSlugs.includes(s)));
    } else {
      setSelectedSlugs((prev) => Array.from(new Set([...prev, ...subSlugs])));
    }
  };

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    const selectedSet = new Set(selectedSlugs);

    const result = initialProducts.filter((p) => {
      if (inStockOnly && p.stock <= 0) return false;
      if (selectedSet.size > 0 && !selectedSet.has(p.categorySlug)) return false;
      if (q) {
        const hay = `${p.name} ${p.sku} ${p.shortDescription} ${p.categoryName} ${p.parentCategoryName ?? ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => a.priceCents - b.priceCents);
        break;
      case 'price-desc':
        result.sort((a, b) => b.priceCents - a.priceCents);
        break;
      case 'stock-desc':
        result.sort((a, b) => b.stock - a.stock);
        break;
      case 'newest':
        result.sort((a, b) => b.id - a.id);
        break;
      default:
        result.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
    }

    return result;
  }, [initialProducts, search, selectedSlugs, sort, inStockOnly]);

  const clearFilters = () => {
    setSearch('');
    setSelectedSlugs([]);
    setInStockOnly(false);
    setSort('featured');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <h1 className="text-2xl font-bold tracking-tight">ECE Component Catalog</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
            Filter across 6 parent groups and 40 engineering subcategories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
              style={{ color: 'var(--text-muted)' }}
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search part, SKU, IC..."
              aria-label="Filter catalog by keyword"
              className="h-10 w-60 rounded-md border pl-9 pr-3 text-xs font-mono"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
          </div>

          <select
            aria-label="Sort products"
            value={sort}
            onChange={(e) => setSort(e.target.value as SortMode)}
            className="h-10 rounded-md border px-3 text-xs font-medium"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="stock-desc">Stock: High to Low</option>
            <option value="newest">Newest Added</option>
          </select>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Sidebar Category Tree */}
        <aside className="lg:col-span-3">
          <div
            className="rounded-lg border p-4"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-mono font-semibold uppercase tracking-wider">
                <Filter className="h-3.5 w-3.5" style={{ color: 'var(--accent-emerald)' }} />
                <span>Category Tree</span>
              </div>
              {(selectedSlugs.length > 0 || search || inStockOnly) && (
                <button
                  type="button"
                  onClick={clearFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                  style={{ color: 'var(--accent-amber)' }}
                >
                  <X className="h-3 w-3" />
                  <span>Reset</span>
                </button>
              )}
            </div>

            <label className="mb-4 flex cursor-pointer items-center gap-2 rounded border px-3 py-2 text-xs font-medium" style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}>
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-amber-600"
              />
              <span>In-stock parts only</span>
            </label>

            <div className="space-y-3">
              {categories.map((parent) => {
                const expanded = !!expandedParents[parent.id];
                const allSubSlugs = parent.subcategories.map((s) => s.slug);
                const selectedCount = allSubSlugs.filter((s) =>
                  selectedSlugs.includes(s)
                ).length;

                return (
                  <div
                    key={parent.id}
                    className="border-b pb-2.5 last:border-b-0 last:pb-0"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => toggleParentExpand(parent.id)}
                        className="flex flex-1 items-center gap-1.5 py-1 text-left text-xs font-mono font-semibold tracking-tight"
                        style={{ color: 'var(--text-primary)' }}
                      >
                        {expanded ? (
                          <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                        )}
                        <span className="truncate">{parent.name}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWholeParent(parent)}
                        className="rounded px-1.5 py-0.5 font-mono text-[10px]"
                        style={{
                          color:
                            selectedCount > 0
                              ? 'var(--accent-emerald)'
                              : 'var(--text-muted)',
                        }}
                        title="Toggle all subcategories in this group"
                      >
                        {selectedCount > 0 ? `${selectedCount}/` : ''}
                        {parent.subcategories.length}
                      </button>
                    </div>

                    {expanded && (
                      <ul className="mt-1.5 space-y-1 pl-4">
                        {parent.subcategories.map((sub) => {
                          const checked = selectedSlugs.includes(sub.slug);
                          return (
                            <li key={sub.id}>
                              <label className="flex cursor-pointer items-center justify-between gap-2 rounded px-1.5 py-1 text-xs hover:bg-black/5 dark:hover:bg-white/5">
                                <span className="flex items-center gap-2 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleSubcategory(sub.slug)}
                                    className="accent-amber-600 shrink-0"
                                  />
                                  <span
                                    className="truncate"
                                    style={{
                                      color: checked
                                        ? 'var(--text-primary)'
                                        : 'var(--text-secondary)',
                                    }}
                                  >
                                    {sub.name}
                                  </span>
                                </span>
                                <span
                                  className="font-mono text-[10px]"
                                  style={{ color: 'var(--text-muted)' }}
                                >
                                  {sub.productCount}
                                </span>
                              </label>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          <div className="mb-4 flex items-center justify-between text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
            <span>
              Showing {filteredProducts.length} of {initialProducts.length} components
            </span>
            {selectedSlugs.length > 0 && (
              <span>{selectedSlugs.length} subcategory filter(s) active</span>
            )}
          </div>

          {filteredProducts.length === 0 ? (
            <div
              className="rounded-lg border p-10 text-center"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              <p className="text-sm font-semibold">No matching components in this filter</p>
              <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                Clear active category checkboxes or try another SKU/keyword.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                className="precision-cta mt-4 rounded-md px-4 py-2 text-xs font-semibold"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

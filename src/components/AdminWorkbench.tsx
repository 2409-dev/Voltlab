'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  Box,
  DollarSign,
  FolderTree,
  Inbox,
  Loader2,
  Package,
  Plus,
  ShoppingCart,
  Trash2,
  Upload,
} from 'lucide-react';
import type { ParentCategoryNode, ProductWithCategory } from '@/lib/catalog';
import { useApp } from './Providers';

type AdminTab = 'overview' | 'products' | 'categories' | 'orders' | 'messages';

interface OverviewData {
  kpis: {
    totalRevenueCents: number;
    totalOrders: number;
    lowStockCount: number;
    unreadMessages: number;
    activeMessages: number;
    totalProducts: number;
    totalCategories: number;
  };
  lowStockProducts: Array<{
    id: number;
    name: string;
    sku: string;
    stock: number;
    slug: string;
  }>;
  recentOrders: Array<{
    id: number;
    totalCents: number;
    status: 'PENDING' | 'PAID' | 'SHIPPED';
    createdAt: string;
    customerName: string;
    customerEmail: string;
  }>;
}

interface AdminOrderRow {
  id: number;
  totalCents: number;
  status: 'PENDING' | 'PAID' | 'SHIPPED';
  createdAt: string;
  customerName: string;
  customerEmail: string;
  items: Array<{
    id: number;
    productName: string;
    productSku: string;
    quantity: number;
    unitPriceCents: number;
  }>;
}

interface ContactRow {
  id: number;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'NEW' | 'READ' | 'RESOLVED';
  createdAt: string;
}

const EMPTY_PRODUCT_FORM = {
  id: 0,
  name: '',
  slug: '',
  categoryId: 0,
  sku: '',
  priceCents: 999,
  stock: 25,
  thumbnailUrl: '/thumbnails/arduino-uno-r3.svg',
  modelUrl: '',
  posterUrl: '',
  hotspotsJson: '[]',
  shortDescription: '',
  learningGuideMarkdown: '### Working Principle\nDescribe operation, pinout, and formulas.',
  specsJson: '{"Operating Voltage":"5 V"}',
  featured: false,
};

export function AdminWorkbench({
  initialCategories,
  initialProducts,
}: {
  initialCategories: ParentCategoryNode[];
  initialProducts: ProductWithCategory[];
}) {
  const { notify } = useApp();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<OverviewData | null>(null);
  const [products, setProducts] = useState<ProductWithCategory[]>(initialProducts);
  const [categories, setCategories] = useState<ParentCategoryNode[]>(initialCategories);
  const [orders, setOrders] = useState<AdminOrderRow[]>([]);
  const [messages, setMessages] = useState<ContactRow[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  // Product Form State
  const [showProductForm, setShowProductForm] = useState(false);
  const [prodForm, setProdForm] = useState(EMPTY_PRODUCT_FORM);
  const [uploadingGlb, setUploadingGlb] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);

  // Category Form State
  const [catForm, setCatForm] = useState({
    id: 0,
    name: '',
    slug: '',
    parentId: '' as string,
    displayOrder: 1,
    description: '',
  });
  const [savingCat, setSavingCat] = useState(false);

  const allSubcategories = categories.flatMap((p) =>
    p.subcategories.map((s) => ({ ...s, parentName: p.name }))
  );

  const refreshAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [ovRes, prodRes, catRes, ordRes, msgRes] = await Promise.all([
        fetch('/api/admin/overview', { cache: 'no-store' }),
        fetch('/api/admin/products', { cache: 'no-store' }),
        fetch('/api/admin/categories', { cache: 'no-store' }),
        fetch('/api/admin/orders', { cache: 'no-store' }),
        fetch('/api/admin/messages', { cache: 'no-store' }),
      ]);
      if (ovRes.ok) setOverview((await ovRes.json()) as OverviewData);
      if (prodRes.ok) {
        const d = (await prodRes.json()) as { products: ProductWithCategory[] };
        setProducts(d.products);
      }
      if (catRes.ok) {
        const d = (await catRes.json()) as { categories: ParentCategoryNode[] };
        setCategories(d.categories);
      }
      if (ordRes.ok) {
        const d = (await ordRes.json()) as { orders: AdminOrderRow[] };
        setOrders(d.orders);
      }
      if (msgRes.ok) {
        const d = (await msgRes.json()) as { messages: ContactRow[] };
        setMessages(d.messages);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const openNewProduct = () => {
    setProdForm({
      ...EMPTY_PRODUCT_FORM,
      categoryId: allSubcategories[0]?.id ?? 0,
    });
    setShowProductForm(true);
  };

  const openEditProduct = (p: ProductWithCategory) => {
    setProdForm({
      id: p.id,
      name: p.name,
      slug: p.slug,
      categoryId: p.categoryId,
      sku: p.sku,
      priceCents: p.priceCents,
      stock: p.stock,
      thumbnailUrl: p.thumbnailUrl,
      modelUrl: p.modelUrl ?? '',
      posterUrl: p.posterUrl ?? '',
      hotspotsJson: p.hotspotsJson,
      shortDescription: p.shortDescription,
      learningGuideMarkdown: p.learningGuideMarkdown,
      specsJson: p.specsJson,
      featured: p.featured,
    });
    setShowProductForm(true);
  };

  const handleGlbUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingGlb(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await fetch('/api/admin/upload-model', {
        method: 'POST',
        body: fd,
      });
      const data = (await res.json()) as { modelUrl?: string; error?: string };
      if (!res.ok || !data.modelUrl) {
        notify(data.error ?? 'Failed to upload .glb', 'error');
        return;
      }
      setProdForm((prev) => ({ ...prev, modelUrl: data.modelUrl ?? '' }));
      notify(`Uploaded ${file.name}`, 'success');
    } catch {
      notify('Upload failed', 'error');
    } finally {
      setUploadingGlb(false);
    }
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const isEdit = prodForm.id > 0;
      const url = isEdit
        ? `/api/admin/products/${prodForm.id}`
        : '/api/admin/products';
      const method = isEdit ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...prodForm,
          modelUrl: prodForm.modelUrl.trim() || null,
          posterUrl: prodForm.posterUrl.trim() || null,
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify(data.error ?? 'Could not save product', 'error');
        return;
      }

      notify(isEdit ? 'Product updated' : 'Product created', 'success');
      setShowProductForm(false);
      await refreshAll();
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id: number, name: string) => {
    if (!confirm(`Delete product "${name}"?`)) return;
    const res = await fetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify(data.error ?? 'Could not delete product', 'error');
      return;
    }
    notify('Product deleted', 'info');
    await refreshAll();
  };

  const handleAdjustStock = async (id: number, delta: number) => {
    const res = await fetch(`/api/admin/products/${id}/stock`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ delta }),
    });
    const data = (await res.json()) as { product?: { id: number; stock: number; name: string }; error?: string };
    if (!res.ok || !data.product) {
      notify(data.error ?? 'Could not update stock', 'error');
      return;
    }
    const updatedStock = data.product.stock;
    setProducts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, stock: updatedStock } : p))
    );
    notify(`${data.product.name} stock → ${updatedStock}`, 'success');
    const ovRes = await fetch('/api/admin/overview', { cache: 'no-store' });
    if (ovRes.ok) setOverview((await ovRes.json()) as OverviewData);
  };

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCat(true);
    try {
      const isEdit = catForm.id > 0;
      const res = await fetch(
        isEdit ? `/api/admin/categories/${catForm.id}` : '/api/admin/categories',
        {
          method: isEdit ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: catForm.name,
            slug: catForm.slug,
            parentId: catForm.parentId ? Number(catForm.parentId) : null,
            displayOrder: catForm.displayOrder,
            description: catForm.description,
          }),
        }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        notify(data.error ?? 'Failed to save category', 'error');
        return;
      }
      notify(isEdit ? 'Category updated' : 'Category created', 'success');
      setCatForm({ id: 0, name: '', slug: '', parentId: '', displayOrder: 1, description: '' });
      await refreshAll();
    } finally {
      setSavingCat(false);
    }
  };

  const handleDeleteCategory = async (id: number, name: string) => {
    if (!confirm(`Delete category "${name}"?`)) return;
    const res = await fetch(`/api/admin/categories/${id}`, { method: 'DELETE' });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      notify(data.error ?? 'Cannot delete category', 'error');
      return;
    }
    notify('Category deleted', 'info');
    await refreshAll();
  };

  const handleOrderStatus = async (orderId: number, status: 'PENDING' | 'PAID' | 'SHIPPED') => {
    const res = await fetch(`/api/admin/orders/${orderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Order #${orderId} marked ${status}`, 'success');
      await refreshAll();
    } else {
      notify('Unable to update order status', 'error');
    }
  };

  const handleMessageStatus = async (msgId: number, status: 'NEW' | 'READ' | 'RESOLVED') => {
    const res = await fetch(`/api/admin/messages/${msgId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      notify(`Message #${msgId} marked ${status}`, 'success');
      await refreshAll();
    }
  };

  const tabs: Array<{ key: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }> = [
    { key: 'overview', label: 'Overview KPIs', icon: DollarSign },
    { key: 'products', label: `Products (${products.length})`, icon: Box },
    { key: 'categories', label: 'Categories', icon: FolderTree },
    { key: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
    {
      key: 'messages',
      label: `Contact Inbox (${overview?.kpis.unreadMessages ?? 0} new)`,
      icon: Inbox,
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <span className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--accent-amber)' }}>
            Admin Workbench
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">VoltLab Operations Console</h1>
        </div>
        {loadingData && (
          <span className="inline-flex items-center gap-1.5 font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            <span>Syncing SQLite...</span>
          </span>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="mt-5 flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border px-3.5 text-xs font-semibold transition-colors"
              style={{
                borderColor: active ? 'var(--accent-emerald)' : 'var(--border-subtle)',
                backgroundColor: active ? 'var(--accent-emerald-soft)' : 'var(--bg-surface)',
                color: active ? 'var(--accent-emerald)' : 'var(--text-secondary)',
              }}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-lg border p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                <span>TOTAL REVENUE</span>
                <DollarSign className="h-4 w-4" style={{ color: 'var(--accent-emerald)' }} />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold">
                ${((overview?.kpis.totalRevenueCents ?? 0) / 100).toFixed(2)}
              </div>
            </div>

            <div className="rounded-lg border p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                <span>TOTAL ORDERS</span>
                <Package className="h-4 w-4" style={{ color: 'var(--accent-emerald)' }} />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold">
                {overview?.kpis.totalOrders ?? 0}
              </div>
            </div>

            <div className="rounded-lg border p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                <span>LOW STOCK (&lt;15)</span>
                <AlertTriangle className="h-4 w-4" style={{ color: 'var(--accent-amber)' }} />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold">
                {overview?.kpis.lowStockCount ?? 0}
              </div>
            </div>

            <div className="rounded-lg border p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <div className="flex items-center justify-between text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
                <span>UNREAD MESSAGES</span>
                <Inbox className="h-4 w-4" style={{ color: 'var(--accent-amber)' }} />
              </div>
              <div className="mt-2 font-mono text-2xl font-bold">
                {overview?.kpis.unreadMessages ?? 0}
              </div>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Low Stock Table */}
            <div className="rounded-lg border p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <h2 className="text-sm font-semibold">Low Stock Alerts</h2>
              {overview && overview.lowStockProducts.length > 0 ? (
                <ul className="mt-3 divide-y text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                  {overview.lowStockProducts.map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-2 py-2">
                      <span className="truncate">{p.name}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono font-semibold" style={{ color: 'var(--status-alert)' }}>
                          {p.stock} left
                        </span>
                        <button
                          type="button"
                          onClick={() => handleAdjustStock(p.id, 10)}
                          className="rounded border px-2 py-0.5 font-mono text-[10px] font-semibold hover:opacity-80"
                          style={{ borderColor: 'var(--border-strong)', color: 'var(--accent)' }}
                        >
                          +10
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-xs" style={{ color: 'var(--text-muted)' }}>
                  All SKUs currently hold 15+ units in stock.
                </p>
              )}
            </div>

            {/* Recent Orders */}
            <div className="rounded-lg border p-5" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
              <h2 className="text-sm font-semibold">Recent Orders</h2>
              <ul className="mt-3 divide-y text-xs" style={{ borderColor: 'var(--border-subtle)' }}>
                {(overview?.recentOrders ?? []).map((o) => (
                  <li key={o.id} className="flex items-center justify-between py-2">
                    <div>
                      <span className="font-mono font-semibold">#{o.id}</span> · {o.customerName}
                    </div>
                    <div className="flex items-center gap-2 font-mono">
                      <span>${(o.totalCents / 100).toFixed(2)}</span>
                      <span className="rounded px-1.5 py-0.5 text-[10px]" style={{ backgroundColor: 'var(--bg-elevated)' }}>
                        {o.status}
                      </span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB: PRODUCTS */}
      {tab === 'products' && (
        <div className="mt-6 space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold">Catalog Products & 3D Models</h2>
            <button
              type="button"
              onClick={openNewProduct}
              className="precision-cta inline-flex h-9 items-center gap-1.5 rounded-md px-3.5 text-xs font-semibold"
            >
              <Plus className="h-4 w-4" />
              <span>Add Component</span>
            </button>
          </div>

          {showProductForm && (
            <form
              onSubmit={handleSaveProduct}
              className="rounded-lg border p-5 space-y-4"
              style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--accent-emerald)' }}
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold">
                  {prodForm.id > 0 ? `Edit Product #${prodForm.id}` : 'Create New Component'}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowProductForm(false)}
                  className="text-xs underline"
                >
                  Cancel
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1 block text-xs font-medium">Name</label>
                  <input
                    required
                    value={prodForm.name}
                    onChange={(e) => {
                      const name = e.target.value;
                      setProdForm((f) => ({
                        ...f,
                        name,
                        slug:
                          f.id === 0
                            ? name
                                .toLowerCase()
                                .replace(/[^a-z0-9]+/g, '-')
                                .replace(/^-|-$/g, '')
                            : f.slug,
                      }));
                    }}
                    className="h-9 w-full rounded-md border px-2.5 text-xs"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Slug</label>
                  <input
                    required
                    pattern="^[a-z0-9-]+$"
                    value={prodForm.slug}
                    onChange={(e) => setProdForm((f) => ({ ...f, slug: e.target.value }))}
                    className="h-9 w-full rounded-md border px-2.5 text-xs font-mono"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">SKU</label>
                  <input
                    required
                    value={prodForm.sku}
                    onChange={(e) => setProdForm((f) => ({ ...f, sku: e.target.value }))}
                    className="h-9 w-full rounded-md border px-2.5 text-xs font-mono"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-4">
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium">Subcategory</label>
                  <select
                    required
                    value={prodForm.categoryId}
                    onChange={(e) =>
                      setProdForm((f) => ({ ...f, categoryId: Number(e.target.value) }))
                    }
                    className="h-9 w-full rounded-md border px-2.5 text-xs"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  >
                    {allSubcategories.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.parentName} → {sub.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Price (cents)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={prodForm.priceCents}
                    onChange={(e) =>
                      setProdForm((f) => ({ ...f, priceCents: Number(e.target.value) }))
                    }
                    className="h-9 w-full rounded-md border px-2.5 text-xs font-mono"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Stock</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={prodForm.stock}
                    onChange={(e) =>
                      setProdForm((f) => ({ ...f, stock: Number(e.target.value) }))
                    }
                    className="h-9 w-full rounded-md border px-2.5 text-xs font-mono"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
              </div>

              {/* 3D Model URL OR .glb File Upload */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">
                    3D Model (.glb URL or upload file)
                  </label>
                  <div className="flex gap-2">
                    <input
                      value={prodForm.modelUrl}
                      onChange={(e) => setProdForm((f) => ({ ...f, modelUrl: e.target.value }))}
                      placeholder="/models/arduino-uno-r3.glb or https://..."
                      className="h-9 flex-1 rounded-md border px-2.5 text-xs font-mono"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    />
                    <label
                      className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-md border px-3 text-xs font-semibold"
                      style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--bg-elevated)' }}
                    >
                      {uploadingGlb ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5" />
                      )}
                      <span>Upload .glb</span>
                      <input
                        type="file"
                        accept=".glb"
                        className="sr-only"
                        onChange={handleGlbUpload}
                      />
                    </label>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">Thumbnail URL</label>
                  <input
                    required
                    value={prodForm.thumbnailUrl}
                    onChange={(e) => setProdForm((f) => ({ ...f, thumbnailUrl: e.target.value }))}
                    className="h-9 w-full rounded-md border px-2.5 text-xs font-mono"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Short Description</label>
                <input
                  required
                  value={prodForm.shortDescription}
                  onChange={(e) => setProdForm((f) => ({ ...f, shortDescription: e.target.value }))}
                  className="h-9 w-full rounded-md border px-2.5 text-xs"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium">Specs JSON</label>
                  <textarea
                    rows={4}
                    value={prodForm.specsJson}
                    onChange={(e) => setProdForm((f) => ({ ...f, specsJson: e.target.value }))}
                    className="w-full rounded-md border p-2.5 text-xs font-mono"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium">3D Hotspots JSON</label>
                  <textarea
                    rows={4}
                    value={prodForm.hotspotsJson}
                    onChange={(e) => setProdForm((f) => ({ ...f, hotspotsJson: e.target.value }))}
                    className="w-full rounded-md border p-2.5 text-xs font-mono"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium">Learning Guide (Markdown)</label>
                <textarea
                  rows={4}
                  required
                  value={prodForm.learningGuideMarkdown}
                  onChange={(e) =>
                    setProdForm((f) => ({ ...f, learningGuideMarkdown: e.target.value }))
                  }
                  className="w-full rounded-md border p-2.5 text-xs font-mono"
                  style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                />
              </div>

              <div className="flex items-center justify-between">
                <label className="inline-flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={prodForm.featured}
                    onChange={(e) => setProdForm((f) => ({ ...f, featured: e.target.checked }))}
                    className="accent-amber-600"
                  />
                  <span>Featured on Storefront Home</span>
                </label>

                <button
                  type="submit"
                  disabled={savingProduct}
                  className="precision-cta inline-flex h-9 items-center gap-1.5 rounded-md px-4 text-xs font-semibold"
                >
                  {savingProduct && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Save Product</span>
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto rounded-lg border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}>
            <table className="w-full text-left text-xs">
              <thead style={{ backgroundColor: 'var(--bg-elevated)' }}>
                <tr>
                  <th className="px-4 py-3 font-mono">SKU</th>
                  <th className="px-4 py-3">Component</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 font-mono">Price</th>
                  <th className="px-4 py-3 font-mono">Stock</th>
                  <th className="px-4 py-3 font-mono">3D GLB</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td className="px-4 py-2.5 font-mono">{p.sku}</td>
                    <td className="px-4 py-2.5 font-medium">
                      <Link href={`/products/${p.slug}`} className="hover:underline">
                        {p.name}
                      </Link>
                    </td>
                    <td className="px-4 py-2.5" style={{ color: 'var(--text-muted)' }}>
                      {p.categoryName}
                    </td>
                    <td className="px-4 py-2.5 font-mono">${(p.priceCents / 100).toFixed(2)}</td>
                    <td className="px-4 py-2.5 font-mono">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          aria-label={`Decrease stock of ${p.name} by 5`}
                          onClick={() => handleAdjustStock(p.id, -5)}
                          disabled={p.stock === 0}
                          className="h-6 rounded border px-1.5 text-[10px] hover:opacity-80 disabled:opacity-35"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          -5
                        </button>
                        <button
                          type="button"
                          aria-label={`Decrease stock of ${p.name} by 1`}
                          onClick={() => handleAdjustStock(p.id, -1)}
                          disabled={p.stock === 0}
                          className="h-6 w-6 rounded border text-xs font-bold hover:opacity-80 disabled:opacity-35"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          -
                        </button>
                        <span
                          className="min-w-9 text-center font-semibold"
                          style={{
                            color: p.stock < 15 ? 'var(--status-alert)' : 'var(--text-primary)',
                          }}
                        >
                          {p.stock}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase stock of ${p.name} by 1`}
                          onClick={() => handleAdjustStock(p.id, 1)}
                          className="h-6 w-6 rounded border text-xs font-bold hover:opacity-80"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          +
                        </button>
                        <button
                          type="button"
                          aria-label={`Increase stock of ${p.name} by 5`}
                          onClick={() => handleAdjustStock(p.id, 5)}
                          className="h-6 rounded border px-1.5 text-[10px] hover:opacity-80"
                          style={{ borderColor: 'var(--border-subtle)' }}
                        >
                          +5
                        </button>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 font-mono">
                      {p.modelUrl ? (
                        <span style={{ color: 'var(--status-ok)' }}>Attached</span>
                      ) : (
                        <span style={{ color: 'var(--text-muted)' }}>None</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => openEditProduct(p)}
                        className="rounded border px-2 py-1 text-[11px] font-medium hover:opacity-80"
                        style={{ borderColor: 'var(--border-subtle)' }}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteProduct(p.id, p.name)}
                        aria-label={`Delete ${p.name}`}
                        className="rounded border px-2 py-1 text-[11px]"
                        style={{ borderColor: 'var(--border-subtle)', color: 'var(--accent-danger)' }}
                      >
                        <Trash2 className="inline h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB: CATEGORIES */}
      {tab === 'categories' && (
        <div className="mt-6 grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={handleSaveCategory}
            className="lg:col-span-4 h-fit rounded-lg border p-5 space-y-3"
            style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
          >
            <h2 className="text-sm font-semibold">
              {catForm.id > 0 ? 'Edit Category' : 'Add Parent or Subcategory'}
            </h2>
            <div>
              <label className="mb-1 block text-xs font-medium">Name</label>
              <input
                required
                value={catForm.name}
                onChange={(e) => {
                  const name = e.target.value;
                  setCatForm((c) => ({
                    ...c,
                    name,
                    slug:
                      c.id === 0
                        ? name
                            .toLowerCase()
                            .replace(/[^a-z0-9]+/g, '-')
                            .replace(/^-|-$/g, '')
                        : c.slug,
                  }));
                }}
                className="h-9 w-full rounded-md border px-2.5 text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Slug</label>
              <input
                required
                pattern="^[a-z0-9-]+$"
                value={catForm.slug}
                onChange={(e) => setCatForm((c) => ({ ...c, slug: e.target.value }))}
                className="h-9 w-full rounded-md border px-2.5 text-xs font-mono"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Parent Category (optional)</label>
              <select
                value={catForm.parentId}
                onChange={(e) => setCatForm((c) => ({ ...c, parentId: e.target.value }))}
                className="h-9 w-full rounded-md border px-2.5 text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              >
                <option value="">None (Top-Level Parent)</option>
                {categories.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Description</label>
              <input
                value={catForm.description}
                onChange={(e) => setCatForm((c) => ({ ...c, description: e.target.value }))}
                className="h-9 w-full rounded-md border px-2.5 text-xs"
                style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={savingCat}
                className="precision-cta h-9 flex-1 rounded-md text-xs font-semibold"
              >
                {catForm.id > 0 ? 'Update' : 'Create Category'}
              </button>
              {catForm.id > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setCatForm({ id: 0, name: '', slug: '', parentId: '', displayOrder: 1, description: '' })
                  }
                  className="h-9 rounded-md border px-3 text-xs"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  Reset
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-8 space-y-4">
            {categories.map((parent) => (
              <div
                key={parent.id}
                className="rounded-lg border p-4"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex items-center justify-between border-b pb-2" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <span className="font-mono text-xs font-bold">{parent.name}</span>
                    <span className="ml-2 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                      ({parent.subcategories.length} subcategories)
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setCatForm({
                          id: parent.id,
                          name: parent.name,
                          slug: parent.slug,
                          parentId: '',
                          displayOrder: parent.displayOrder,
                          description: parent.description,
                        })
                      }
                      className="text-xs underline"
                    >
                      Edit
                    </button>
                  </div>
                </div>
                <ul className="mt-2 grid gap-1.5 sm:grid-cols-2 text-xs">
                  {parent.subcategories.map((sub) => (
                    <li
                      key={sub.id}
                      className="flex items-center justify-between rounded border px-2.5 py-1.5"
                      style={{ borderColor: 'var(--border-subtle)', backgroundColor: 'var(--bg-canvas)' }}
                    >
                      <span className="truncate">{sub.name}</span>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
                          {sub.productCount}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(sub.id, sub.name)}
                          aria-label={`Delete ${sub.name}`}
                          style={{ color: 'var(--accent-danger)' }}
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: ORDERS */}
      {tab === 'orders' && (
        <div className="mt-6 space-y-4">
          {orders.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              No orders recorded yet.
            </p>
          ) : (
            orders.map((order) => (
              <div
                key={order.id}
                className="rounded-lg border p-5"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <span className="font-mono text-sm font-bold">Order #{order.id}</span>
                    <span className="ml-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                      {order.customerName} ({order.customerEmail})
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm font-bold">
                      ${(order.totalCents / 100).toFixed(2)}
                    </span>
                    <select
                      aria-label={`Update status for order ${order.id}`}
                      value={order.status}
                      onChange={(e) =>
                        handleOrderStatus(
                          order.id,
                          e.target.value as 'PENDING' | 'PAID' | 'SHIPPED'
                        )
                      }
                      className="h-8 rounded border px-2 text-xs font-mono"
                      style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                    >
                      <option value="PENDING">PENDING</option>
                      <option value="PAID">PAID</option>
                      <option value="SHIPPED">SHIPPED</option>
                    </select>
                  </div>
                </div>
                <ul className="mt-3 space-y-1 text-xs font-mono" style={{ color: 'var(--text-secondary)' }}>
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.productSku} · {item.productName} × {item.quantity} ($
                      {(item.unitPriceCents / 100).toFixed(2)})
                    </li>
                  ))}
                </ul>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB: CONTACT MESSAGES */}
      {tab === 'messages' && (
        <div className="mt-6 space-y-4">
          {messages.length === 0 ? (
            <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
              Contact inbox is empty.
            </p>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className="rounded-lg border p-5"
                style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-subtle)' }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                  <div>
                    <div className="text-sm font-semibold">{msg.subject}</div>
                    <div className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                      {msg.name} &lt;{msg.email}&gt; · {msg.createdAt}
                    </div>
                  </div>
                  <select
                    aria-label={`Status for message ${msg.id}`}
                    value={msg.status}
                    onChange={(e) =>
                      handleMessageStatus(
                        msg.id,
                        e.target.value as 'NEW' | 'READ' | 'RESOLVED'
                      )
                    }
                    className="h-8 rounded border px-2 text-xs font-mono"
                    style={{ backgroundColor: 'var(--bg-canvas)', borderColor: 'var(--border-subtle)' }}
                  >
                    <option value="NEW">NEW</option>
                    <option value="READ">READ</option>
                    <option value="RESOLVED">RESOLVED</option>
                  </select>
                </div>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                  {msg.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

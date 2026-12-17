'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Bot,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Search,
  Shield,
  ShoppingCart,
  Sun,
  User,
  X,
} from 'lucide-react';
import type { ParentCategoryNode } from '@/lib/catalog';
import { useApp } from './Providers';
import { VoltLabMark } from './BrandLogo';

export function Navbar({ categories }: { categories: ParentCategoryNode[] }) {
  const router = useRouter();
  const {
    theme,
    toggleTheme,
    user,
    setUser,
    cartCount,
    setCartOpen,
    openTutor,
    notify,
  } = useApp();

  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const megaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    router.push(q ? `/catalog?q=${encodeURIComponent(q)}` : '/catalog');
    setMobileOpen(false);
  };

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    notify('Signed out of VoltLab', 'info');
    router.push('/');
    router.refresh();
  };

  return (
    <header
      className="sticky top-0 z-40 border-b"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-semibold tracking-tight"
            style={{ color: 'var(--text-primary)' }}
          >
            <VoltLabMark className="h-8 w-8" />
            <span className="text-lg tracking-tight">VoltLab</span>
          </Link>

          {/* Desktop Nav + Mega Menu */}
          <nav aria-label="Primary" className="hidden lg:flex items-center gap-1">
            <div
              ref={megaRef}
              className="relative"
              onMouseEnter={() => setMegaOpen(true)}
              onMouseLeave={() => setMegaOpen(false)}
            >
              <button
                type="button"
                aria-expanded={megaOpen}
                onClick={() => setMegaOpen((o) => !o)}
                className="inline-flex h-10 items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors hover:opacity-90"
                style={{
                  color: megaOpen ? 'var(--accent-emerald)' : 'var(--text-primary)',
                  backgroundColor: megaOpen ? 'var(--accent-emerald-soft)' : 'transparent',
                }}
              >
                <span>Components</span>
                <ChevronDown className="h-4 w-4" />
              </button>

              {megaOpen && (
                <div
                  className="absolute left-0 top-full w-[880px] max-w-[92vw] rounded-md border p-5 shadow-xl"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-strong)',
                  }}
                >
                  <div className="mb-3 flex items-center justify-between border-b pb-2.5" style={{ borderColor: 'var(--border-subtle)' }}>
                    <span className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                      ECE Hardware Taxonomy · 6 Parent Groups / 40 Subcategories
                    </span>
                    <Link
                      href="/catalog"
                      onClick={() => setMegaOpen(false)}
                      className="text-xs font-medium underline underline-offset-4"
                      style={{ color: 'var(--accent-emerald)' }}
                    >
                      Browse all parts
                    </Link>
                  </div>

                  <div className="grid grid-cols-3 gap-x-6 gap-y-5">
                    {categories.map((parent) => (
                      <div key={parent.id}>
                        <Link
                          href={`/catalog?parent=${encodeURIComponent(parent.slug)}`}
                          onClick={() => setMegaOpen(false)}
                          className="mb-1.5 block text-xs font-mono font-semibold tracking-wide hover:underline"
                          style={{ color: 'var(--accent-emerald)' }}
                        >
                          {parent.name}
                        </Link>
                        <ul className="space-y-1">
                          {parent.subcategories.map((sub) => (
                            <li key={sub.id}>
                              <Link
                                href={`/catalog?categories=${encodeURIComponent(sub.slug)}`}
                                onClick={() => setMegaOpen(false)}
                                className="flex items-center justify-between rounded px-1.5 py-0.5 text-xs transition-colors hover:bg-black/5 dark:hover:bg-white/5"
                                style={{ color: 'var(--text-secondary)' }}
                              >
                                <span className="truncate">{sub.name}</span>
                                {sub.productCount > 0 && (
                                  <span
                                    className="ml-2 font-mono text-[10px]"
                                    style={{ color: 'var(--text-muted)' }}
                                  >
                                    {sub.productCount}
                                  </span>
                                )}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <Link
              href="/catalog"
              className="inline-flex h-10 items-center rounded-md px-3 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{ color: 'var(--text-secondary)' }}
            >
              Catalog
            </Link>
            <Link
              href="/products/arduino-uno-r3"
              className="inline-flex h-10 items-center rounded-md px-3 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{ color: 'var(--text-secondary)' }}
            >
              3D Lab Studio
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-10 items-center rounded-md px-3 text-sm font-medium transition-colors hover:bg-black/5 dark:hover:bg-white/5"
              style={{ color: 'var(--text-secondary)' }}
            >
              Contact
            </Link>
          </nav>
        </div>

        {/* Search + Actions */}
        <div className="flex items-center gap-2">
          <form onSubmit={handleSearch} className="hidden md:flex items-center">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2"
                style={{ color: 'var(--text-muted)' }}
              />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search SKU or part..."
                aria-label="Search components"
                className="h-9 w-40 xl:w-56 rounded-md border pl-8 pr-3 text-xs font-mono focus:w-60 transition-all"
                style={{
                  backgroundColor: 'var(--bg-canvas)',
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-primary)',
                }}
              />
            </div>
          </form>

          <button
            type="button"
            onClick={() => openTutor(null)}
            className="hidden sm:inline-flex h-9 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors hover:opacity-90"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
            aria-label="Open AI ECE Lab Tutor"
          >
            <Bot className="h-4 w-4" style={{ color: 'var(--accent-emerald)' }} />
            <span>AI Tutor</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border transition-colors hover:opacity-80"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-secondary)',
            }}
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            aria-label={`Open cart (${cartCount} items)`}
            className="relative inline-flex h-9 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors hover:opacity-85"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-primary)',
            }}
          >
            <ShoppingCart className="h-4 w-4" />
            <span className="font-mono">{cartCount}</span>
          </button>

          {user ? (
            <div className="hidden sm:flex items-center gap-1.5">
              <Link
                href={user.role === 'ADMIN' ? '/admin' : '/dashboard'}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors"
                style={{
                  borderColor: 'var(--accent-emerald)',
                  backgroundColor: 'var(--accent-emerald-soft)',
                  color: 'var(--accent-emerald)',
                }}
              >
                {user.role === 'ADMIN' ? (
                  <Shield className="h-3.5 w-3.5" />
                ) : (
                  <User className="h-3.5 w-3.5" />
                )}
                <span>{user.role === 'ADMIN' ? 'Admin' : 'Dashboard'}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border"
                style={{
                  borderColor: 'var(--border-subtle)',
                  color: 'var(--text-muted)',
                }}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="precision-cta hidden sm:inline-flex h-9 items-center rounded-md px-3 text-xs font-semibold transition-opacity"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border lg:hidden"
            style={{
              borderColor: 'var(--border-subtle)',
              color: 'var(--text-primary)',
            }}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="border-t p-4 lg:hidden"
          style={{
            backgroundColor: 'var(--bg-surface)',
            borderColor: 'var(--border-subtle)',
          }}
        >
          <form onSubmit={handleSearch} className="mb-4 flex gap-2">
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search SKU or part..."
              className="h-10 flex-1 rounded-md border px-3 text-sm font-mono"
              style={{
                backgroundColor: 'var(--bg-canvas)',
                borderColor: 'var(--border-subtle)',
                color: 'var(--text-primary)',
              }}
            />
            <button
              type="submit"
              className="precision-cta h-10 rounded-md px-4 text-xs font-semibold"
            >
              Search
            </button>
          </form>

          <div className="space-y-1 text-sm">
            <Link
              href="/catalog"
              onClick={() => setMobileOpen(false)}
              className="block rounded-md px-3 py-2 font-medium"
            >
              Browse All Components
            </Link>
            <Link
              href="/products/arduino-uno-r3"
              onClick={() => setMobileOpen(false)}
              className="block rounded-md px-3 py-2 font-medium"
            >
              3D Learning Studio
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileOpen(false)}
              className="block rounded-md px-3 py-2 font-medium"
            >
              Contact & Lab Support
            </Link>
            <button
              type="button"
              onClick={() => {
                setMobileOpen(false);
                openTutor(null);
              }}
              className="block w-full text-left rounded-md px-3 py-2 font-medium"
            >
              Open AI Lab Tutor
            </button>

            <div className="pt-2 border-t" style={{ borderColor: 'var(--border-subtle)' }}>
              {user ? (
                <div className="flex items-center justify-between px-3 py-2">
                  <Link
                    href={user.role === 'ADMIN' ? '/admin' : '/dashboard'}
                    onClick={() => setMobileOpen(false)}
                    className="font-semibold"
                    style={{ color: 'var(--accent-emerald)' }}
                  >
                    {user.role === 'ADMIN' ? 'Admin Workbench' : 'Student Dashboard'}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="text-xs underline"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2 font-semibold"
                  style={{ color: 'var(--accent-emerald)' }}
                >
                  Sign In / Register
                </Link>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

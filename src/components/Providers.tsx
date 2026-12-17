'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { CartItem } from '@/types/voltlab';
import type { SessionPayload } from '@/lib/auth';

export interface TutorTarget {
  slug: string;
  name: string;
  sku: string;
}

interface ToastMessage {
  id: number;
  title: string;
  tone: 'success' | 'error' | 'info';
}

interface AppContextValue {
  theme: 'dark' | 'light';
  toggleTheme: () => void;
  user: SessionPayload | null;
  setUser: (user: SessionPayload | null) => void;
  refreshUser: () => Promise<void>;
  cart: CartItem[];
  addToCart: (item: Omit<CartItem, 'quantity'>, quantity?: number) => void;
  updateCartQty: (productId: number, quantity: number) => void;
  removeFromCart: (productId: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotalCents: number;
  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isTutorOpen: boolean;
  tutorTarget: TutorTarget | null;
  openTutor: (target?: TutorTarget | null) => void;
  closeTutor: () => void;
  notify: (title: string, tone?: 'success' | 'error' | 'info') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const CART_STORAGE_KEY = 'voltlab_cart_v1';
const THEME_STORAGE_KEY = 'voltlab_theme_v1';

export function Providers({
  children,
  initialUser,
}: {
  children: React.ReactNode;
  initialUser: SessionPayload | null;
}) {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [user, setUser] = useState<SessionPayload | null>(initialUser);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);
  const [isCartOpen, setCartOpen] = useState(false);
  const [isTutorOpen, setTutorOpen] = useState(false);
  const [tutorTarget, setTutorTarget] = useState<TutorTarget | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      const preferred =
        savedTheme === 'light' || savedTheme === 'dark'
          ? savedTheme
          : window.matchMedia('(prefers-color-scheme: light)').matches
            ? 'light'
            : 'dark';
      setTheme(preferred);
      document.documentElement.classList.toggle('dark', preferred === 'dark');
    } catch {
      // Ignore storage access errors
    }

    try {
      const rawCart = localStorage.getItem(CART_STORAGE_KEY);
      if (rawCart) {
        const parsed = JSON.parse(rawCart) as CartItem[];
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      }
    } catch {
      // Ignore invalid stored cart
    } finally {
      setCartHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage access errors
    }
  }, [cart, cartHydrated]);

  const notify = useCallback(
    (title: string, tone: 'success' | 'error' | 'info' = 'success') => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, title, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      document.documentElement.classList.toggle('dark', next === 'dark');
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore
      }
      return next;
    });
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/me', { cache: 'no-store' });
      if (res.ok) {
        const data = (await res.json()) as { user: SessionPayload | null };
        setUser(data.user ?? null);
      }
    } catch {
      // Ignore transient errors
    }
  }, []);

  const addToCart = useCallback(
    (item: Omit<CartItem, 'quantity'>, quantity = 1) => {
      if (item.stock <= 0) {
        notify(`${item.name} is currently out of stock`, 'error');
        return;
      }
      setCart((prev) => {
        const existing = prev.find((c) => c.productId === item.productId);
        if (existing) {
          const nextQty = Math.min(item.stock, existing.quantity + quantity);
          return prev.map((c) =>
            c.productId === item.productId ? { ...c, quantity: nextQty, stock: item.stock } : c
          );
        }
        return [
          ...prev,
          { ...item, quantity: Math.min(item.stock, Math.max(1, quantity)) },
        ];
      });
      notify(`Added ${item.name} to bench cart`, 'success');
    },
    [notify]
  );

  const updateCartQty = useCallback((productId: number, quantity: number) => {
    setCart((prev) =>
      prev
        .map((c) =>
          c.productId === productId
            ? { ...c, quantity: Math.min(c.stock, Math.max(0, quantity)) }
            : c
        )
        .filter((c) => c.quantity > 0)
    );
  }, []);

  const removeFromCart = useCallback((productId: number) => {
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const openTutor = useCallback((target?: TutorTarget | null) => {
    if (target !== undefined) {
      setTutorTarget(target);
    }
    setTutorOpen(true);
  }, []);

  const closeTutor = useCallback(() => {
    setTutorOpen(false);
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );
  const cartTotalCents = useMemo(
    () => cart.reduce((sum, item) => sum + item.priceCents * item.quantity, 0),
    [cart]
  );

  const value = useMemo<AppContextValue>(
    () => ({
      theme,
      toggleTheme,
      user,
      setUser,
      refreshUser,
      cart,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      cartCount,
      cartTotalCents,
      isCartOpen,
      setCartOpen,
      isTutorOpen,
      tutorTarget,
      openTutor,
      closeTutor,
      notify,
    }),
    [
      theme,
      toggleTheme,
      user,
      refreshUser,
      cart,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      cartCount,
      cartTotalCents,
      isCartOpen,
      isTutorOpen,
      tutorTarget,
      openTutor,
      closeTutor,
      notify,
    ]
  );

  return (
    <AppContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 left-4 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className="pointer-events-auto rounded-md border px-3.5 py-2.5 text-sm font-medium shadow-md transition-all"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor:
                toast.tone === 'error'
                  ? 'var(--status-alert)'
                  : toast.tone === 'info'
                    ? 'var(--accent)'
                    : 'var(--status-ok)',
              color: 'var(--text-primary)',
            }}
          >
            {toast.title}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside <Providers>');
  }
  return ctx;
}

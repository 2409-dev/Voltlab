import Link from 'next/link';
import { redirect } from 'next/navigation';
import { desc, eq, inArray } from 'drizzle-orm';
import { Box, Package, Shield } from 'lucide-react';
import { db } from '@/db';
import { orderItems, orders, products } from '@/db/schema';
import { getCurrentUser } from '@/lib/auth';

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/dashboard');
  }

  const userOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, user.userId))
    .orderBy(desc(orders.id));

  const orderIds = userOrders.map((o) => o.id);
  const items =
    orderIds.length > 0
      ? await db
          .select({
            id: orderItems.id,
            orderId: orderItems.orderId,
            quantity: orderItems.quantity,
            unitPriceCents: orderItems.unitPriceCents,
            productName: products.name,
            productSlug: products.slug,
            productSku: products.sku,
            thumbnailUrl: products.thumbnailUrl,
          })
          .from(orderItems)
          .innerJoin(products, eq(orderItems.productId, products.id))
          .where(inArray(orderItems.orderId, orderIds))
      : [];

  const itemsByOrder = new Map<number, typeof items>();
  for (const item of items) {
    const list = itemsByOrder.get(item.orderId) ?? [];
    list.push(item);
    itemsByOrder.set(item.orderId, list);
  }

  const statusColor = (status: string) => {
    if (status === 'SHIPPED') return { bg: 'var(--status-ok-soft)', fg: 'var(--status-ok)' };
    if (status === 'PAID') return { bg: 'var(--accent-soft)', fg: 'var(--accent)' };
    return { bg: 'var(--status-alert-soft)', fg: 'var(--status-alert)' };
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b pb-6" style={{ borderColor: 'var(--border-subtle)' }}>
        <div>
          <span className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--accent-emerald)' }}>
            Student Lab Portal
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight">
            Welcome back, {user.name}
          </h1>
          <p className="mt-1 text-xs font-mono" style={{ color: 'var(--text-muted)' }}>
            {user.email} · Role: {user.role}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {user.role === 'ADMIN' && (
            <Link
              href="/admin"
              className="inline-flex h-9 items-center gap-1.5 rounded-md border px-3.5 text-xs font-semibold"
              style={{
                borderColor: 'var(--accent-amber)',
                color: 'var(--accent-amber)',
              }}
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Admin Workbench</span>
            </Link>
          )}
          <Link
            href="/catalog"
            className="precision-cta inline-flex h-9 items-center rounded-md px-4 text-xs font-semibold"
          >
            Browse Components
          </Link>
        </div>
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold">Order History & 3D Lab Links</h2>
        <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
          Jump directly back into the 3D Learning Studio for any component you ordered.
        </p>

        {userOrders.length === 0 ? (
          <div
            className="mt-4 rounded-lg border p-10 text-center"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <Package className="mx-auto h-8 w-8" style={{ color: 'var(--text-muted)' }} />
            <p className="mt-3 text-sm font-semibold">No hardware orders yet</p>
            <p className="mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
              Explore the catalog to add microcontrollers, sensors, or breadboards to your cart.
            </p>
          </div>
        ) : (
          <div className="mt-4 space-y-4">
            {userOrders.map((order) => {
              const orderLines = itemsByOrder.get(order.id) ?? [];
              const badge = statusColor(order.status);

              return (
                <article
                  key={order.id}
                  className="rounded-lg border p-5"
                  style={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-subtle)',
                  }}
                >
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-3" style={{ borderColor: 'var(--border-subtle)' }}>
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="font-mono text-sm font-bold">Order #{order.id}</span>
                      <span
                        className="rounded px-2 py-0.5 font-mono text-[11px] font-semibold"
                        style={{ backgroundColor: badge.bg, color: badge.fg }}
                      >
                        {order.status}
                      </span>
                      <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                        {order.createdAt}
                      </span>
                    </div>
                    <span className="font-mono text-base font-bold">
                      ${(order.totalCents / 100).toFixed(2)}
                    </span>
                  </div>

                  <ul className="mt-3 divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
                    {orderLines.map((line) => (
                      <li
                        key={line.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                      >
                        <div className="flex items-center gap-3">
                          <img
                            src={line.thumbnailUrl}
                            alt={line.productName}
                            width={56}
                            height={38}
                            className="h-10 w-14 rounded border object-cover"
                            style={{ borderColor: 'var(--border-subtle)' }}
                          />
                          <div>
                            <div className="text-sm font-medium">{line.productName}</div>
                            <div className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
                              {line.productSku} · Qty {line.quantity} × $
                              {(line.unitPriceCents / 100).toFixed(2)}
                            </div>
                          </div>
                        </div>
                        <Link
                          href={`/products/${line.productSlug}`}
                          className="inline-flex h-8 items-center gap-1.5 rounded-md border px-3 text-xs font-semibold transition-colors hover:opacity-85"
                          style={{
                            borderColor: 'var(--accent-emerald)',
                            color: 'var(--accent-emerald)',
                          }}
                        >
                          <Box className="h-3.5 w-3.5" />
                          <span>Open 3D Lab</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

import { NextResponse } from 'next/server';
import { desc, eq, lt, ne, sql } from 'drizzle-orm';
import { db } from '@/db';
import {
  categories,
  contactMessages,
  orders,
  products,
  users,
} from '@/db/schema';
import { requireAdmin } from '@/lib/auth';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const [{ totalRevenueCents }] = await db
    .select({
      totalRevenueCents: sql<number>`coalesce(sum(${orders.totalCents}), 0)`,
    })
    .from(orders);

  const [{ totalOrders }] = await db
    .select({ totalOrders: sql<number>`count(*)` })
    .from(orders);

  const lowStockProducts = await db
    .select({
      id: products.id,
      name: products.name,
      sku: products.sku,
      stock: products.stock,
      slug: products.slug,
    })
    .from(products)
    .where(lt(products.stock, 15));

  const [{ unreadMessages }] = await db
    .select({ unreadMessages: sql<number>`count(*)` })
    .from(contactMessages)
    .where(eq(contactMessages.status, 'NEW'));

  const [{ activeMessages }] = await db
    .select({ activeMessages: sql<number>`count(*)` })
    .from(contactMessages)
    .where(ne(contactMessages.status, 'RESOLVED'));

  const [{ totalProducts }] = await db
    .select({ totalProducts: sql<number>`count(*)` })
    .from(products);

  const [{ totalCategories }] = await db
    .select({ totalCategories: sql<number>`count(*)` })
    .from(categories);

  const recentOrders = await db
    .select({
      id: orders.id,
      totalCents: orders.totalCents,
      status: orders.status,
      createdAt: orders.createdAt,
      customerName: users.name,
      customerEmail: users.email,
    })
    .from(orders)
    .innerJoin(users, eq(orders.userId, users.id))
    .orderBy(desc(orders.id))
    .limit(8);

  return NextResponse.json({
    kpis: {
      totalRevenueCents: Number(totalRevenueCents ?? 0),
      totalOrders: Number(totalOrders ?? 0),
      lowStockCount: lowStockProducts.length,
      unreadMessages: Number(unreadMessages ?? 0),
      activeMessages: Number(activeMessages ?? 0),
      totalProducts: Number(totalProducts ?? 0),
      totalCategories: Number(totalCategories ?? 0),
    },
    lowStockProducts,
    recentOrders,
  });
}

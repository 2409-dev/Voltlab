import { NextResponse } from 'next/server';
import { and, desc, eq, gte, inArray, sql } from 'drizzle-orm';
import { db } from '@/db';
import { orderItems, orders, products } from '@/db/schema';
import { requireAuth } from '@/lib/auth';
import { createOrderSchema } from '@/lib/validators';

export async function GET() {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  const userOrders = await db
    .select()
    .from(orders)
    .where(eq(orders.userId, auth.user.userId))
    .orderBy(desc(orders.id));

  if (userOrders.length === 0) {
    return NextResponse.json({ orders: [] });
  }

  const orderIds = userOrders.map((o) => o.id);
  const items = await db
    .select({
      id: orderItems.id,
      orderId: orderItems.orderId,
      productId: orderItems.productId,
      quantity: orderItems.quantity,
      unitPriceCents: orderItems.unitPriceCents,
      productName: products.name,
      productSlug: products.slug,
      productSku: products.sku,
      thumbnailUrl: products.thumbnailUrl,
    })
    .from(orderItems)
    .innerJoin(products, eq(orderItems.productId, products.id))
    .where(inArray(orderItems.orderId, orderIds));

  const itemsByOrder = new Map<number, typeof items>();
  for (const item of items) {
    const list = itemsByOrder.get(item.orderId) ?? [];
    list.push(item);
    itemsByOrder.set(item.orderId, list);
  }

  const enriched = userOrders.map((o) => ({
    ...o,
    items: itemsByOrder.get(o.id) ?? [],
  }));

  return NextResponse.json({ orders: enriched });
}

export async function POST(request: Request) {
  const auth = await requireAuth();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = createOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid checkout details' },
        { status: 400 }
      );
    }

    // Aggregate quantities per productId in case duplicate lines were submitted
    const qtyByProduct = new Map<number, number>();
    for (const item of parsed.data.items) {
      qtyByProduct.set(
        item.productId,
        (qtyByProduct.get(item.productId) ?? 0) + item.quantity
      );
    }

    const orderResult = db.transaction((tx) => {
      let totalCents = 0;
      const resolvedLines: Array<{
        productId: number;
        quantity: number;
        unitPriceCents: number;
      }> = [];

      for (const [productId, quantity] of qtyByProduct.entries()) {
        const product = tx
          .select()
          .from(products)
          .where(eq(products.id, productId))
          .get();

        if (!product) {
          throw new Error(`Product #${productId} was not found`);
        }

        const updateResult = tx
          .update(products)
          .set({ stock: sql`${products.stock} - ${quantity}` })
          .where(and(eq(products.id, productId), gte(products.stock, quantity)))
          .run();

        if (updateResult.changes === 0) {
          throw new Error(
            `Insufficient stock for ${product.name} (available: ${product.stock})`
          );
        }

        totalCents += product.priceCents * quantity;
        resolvedLines.push({
          productId,
          quantity,
          unitPriceCents: product.priceCents,
        });
      }

      const createdOrder = tx
        .insert(orders)
        .values({
          userId: auth.user.userId,
          totalCents,
          status: 'PAID',
          shippingAddressJson: JSON.stringify(parsed.data.shippingAddress),
        })
        .returning()
        .get();

      for (const line of resolvedLines) {
        tx.insert(orderItems)
          .values({
            orderId: createdOrder.id,
            productId: line.productId,
            quantity: line.quantity,
            unitPriceCents: line.unitPriceCents,
          })
          .run();
      }

      return createdOrder;
    });

    return NextResponse.json({ order: orderResult }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to place order';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

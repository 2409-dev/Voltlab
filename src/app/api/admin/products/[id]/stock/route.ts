import { NextResponse } from 'next/server';
import { eq, sql } from 'drizzle-orm';
import { z } from 'zod';
import { db } from '@/db';
import { products } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';

const stockPatchSchema = z.object({
  delta: z.number().int().min(-1000).max(1000).optional(),
  stock: z.number().int().min(0).max(100000).optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const { id } = await params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ error: 'Invalid product ID' }, { status: 400 });
  }

  try {
    const body = await request.json();
    const parsed = stockPatchSchema.safeParse(body);
    if (!parsed.success || (parsed.data.delta === undefined && parsed.data.stock === undefined)) {
      return NextResponse.json(
        { error: 'Provide either delta or stock integer value' },
        { status: 400 }
      );
    }

    const [updated] =
      parsed.data.stock !== undefined
        ? await db
            .update(products)
            .set({ stock: parsed.data.stock })
            .where(eq(products.id, productId))
            .returning()
        : await db
            .update(products)
            .set({
              stock: sql`max(0, ${products.stock} + ${parsed.data.delta ?? 0})`,
            })
            .where(eq(products.id, productId))
            .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ product: updated });
  } catch {
    return NextResponse.json(
      { error: 'Unable to update stock' },
      { status: 500 }
    );
  }
}

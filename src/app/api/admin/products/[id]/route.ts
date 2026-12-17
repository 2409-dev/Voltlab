import { NextResponse } from 'next/server';
import { eq } from 'drizzle-orm';
import { db } from '@/db';
import { products } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { adminProductSchema } from '@/lib/validators';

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
    const parsed = adminProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid product payload' },
        { status: 400 }
      );
    }

    try {
      JSON.parse(parsed.data.hotspotsJson);
      JSON.parse(parsed.data.specsJson);
    } catch {
      return NextResponse.json(
        { error: 'hotspotsJson and specsJson must be valid JSON' },
        { status: 400 }
      );
    }

    const [updated] = await db
      .update(products)
      .set({
        name: parsed.data.name,
        slug: parsed.data.slug,
        categoryId: parsed.data.categoryId,
        sku: parsed.data.sku,
        priceCents: parsed.data.priceCents,
        stock: parsed.data.stock,
        thumbnailUrl: parsed.data.thumbnailUrl,
        modelUrl: parsed.data.modelUrl || null,
        posterUrl: parsed.data.posterUrl || parsed.data.thumbnailUrl,
        hotspotsJson: parsed.data.hotspotsJson,
        shortDescription: parsed.data.shortDescription,
        learningGuideMarkdown: parsed.data.learningGuideMarkdown,
        specsJson: parsed.data.specsJson,
        featured: parsed.data.featured,
      })
      .where(eq(products.id, productId))
      .returning();

    if (!updated) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }

    return NextResponse.json({ product: updated });
  } catch (err) {
    const msg =
      err instanceof Error && err.message.includes('UNIQUE')
        ? 'A product with that slug or SKU already exists'
        : 'Unable to update product';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

export async function DELETE(
  _request: Request,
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
    const [deleted] = await db
      .delete(products)
      .where(eq(products.id, productId))
      .returning();

    if (!deleted) {
      return NextResponse.json({ error: 'Product not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: 'Cannot delete product referenced by existing orders' },
      { status: 409 }
    );
  }
}

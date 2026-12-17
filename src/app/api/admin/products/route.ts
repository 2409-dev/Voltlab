import { NextResponse } from 'next/server';
import { db } from '@/db';
import { products } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { getProducts } from '@/lib/catalog';
import { adminProductSchema } from '@/lib/validators';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const list = await getProducts({ sort: 'newest' });
  return NextResponse.json({ products: list });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = adminProductSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid product payload' },
        { status: 400 }
      );
    }

    // Validate JSON string fields
    try {
      JSON.parse(parsed.data.hotspotsJson);
      JSON.parse(parsed.data.specsJson);
    } catch {
      return NextResponse.json(
        { error: 'hotspotsJson and specsJson must be valid JSON' },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(products)
      .values({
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
      .returning();

    return NextResponse.json({ product: created }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error && err.message.includes('UNIQUE')
        ? 'A product with that slug or SKU already exists'
        : 'Unable to create product';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

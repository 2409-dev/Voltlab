import { NextResponse } from 'next/server';
import { db } from '@/db';
import { categories } from '@/db/schema';
import { requireAdmin } from '@/lib/auth';
import { getCategoryTree } from '@/lib/catalog';
import { adminCategorySchema } from '@/lib/validators';

export async function GET() {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  const tree = await getCategoryTree();
  return NextResponse.json({ categories: tree });
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if (auth.error) return auth.error;

  try {
    const body = await request.json();
    const parsed = adminCategorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? 'Invalid category data' },
        { status: 400 }
      );
    }

    const [created] = await db
      .insert(categories)
      .values({
        name: parsed.data.name,
        slug: parsed.data.slug,
        parentId: parsed.data.parentId ?? null,
        displayOrder: parsed.data.displayOrder,
        description: parsed.data.description,
      })
      .returning();

    return NextResponse.json({ category: created }, { status: 201 });
  } catch (err) {
    const msg =
      err instanceof Error && err.message.includes('UNIQUE')
        ? 'Category slug already exists'
        : 'Unable to create category';
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}

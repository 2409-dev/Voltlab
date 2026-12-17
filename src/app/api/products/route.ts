import { NextResponse } from 'next/server';
import { getProducts, type ProductQueryFilters } from '@/lib/catalog';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const search = searchParams.get('q') ?? undefined;
  const categoryParam = searchParams.get('categories');
  const parentSlug = searchParams.get('parent') ?? undefined;
  const sortParam = searchParams.get('sort') as ProductQueryFilters['sort'] | null;
  const featuredOnly = searchParams.get('featured') === 'true';
  const inStockOnly = searchParams.get('inStock') === 'true';

  const categorySlugs = categoryParam
    ? categoryParam
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : undefined;

  const items = await getProducts({
    search,
    categorySlugs,
    parentSlug,
    sort: sortParam ?? 'featured',
    featuredOnly,
    inStockOnly,
  });

  return NextResponse.json({ products: items });
}

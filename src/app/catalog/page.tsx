import type { Metadata } from 'next';
import { getCategoryTree, getProducts } from '@/lib/catalog';
import { CatalogExplorer } from '@/components/CatalogExplorer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Component Catalog',
  description:
    'Browse 40+ ECE component subcategories including Arduino, ESP32, sensors, discrete passives, buck converters, motor drivers, and lab tools.',
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; categories?: string; parent?: string }>;
}) {
  const params = await searchParams;
  const [categories, products] = await Promise.all([
    getCategoryTree(),
    getProducts({ sort: 'featured' }),
  ]);

  const initialSelectedCategories = params.categories
    ? params.categories
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
    : [];

  return (
    <CatalogExplorer
      categories={categories}
      initialProducts={products}
      initialQuery={params.q ?? ''}
      initialSelectedCategories={initialSelectedCategories}
      initialParentSlug={params.parent ?? ''}
    />
  );
}

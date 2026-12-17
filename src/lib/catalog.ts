import { asc, desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { categories, products } from '@/db/schema';
import type { HotspotItem, SpecsMap } from '@/types/voltlab';

export interface SubcategoryNode {
  id: number;
  name: string;
  slug: string;
  parentId: number;
  displayOrder: number;
  description: string;
  productCount: number;
}

export interface ParentCategoryNode {
  id: number;
  name: string;
  slug: string;
  displayOrder: number;
  description: string;
  productCount: number;
  subcategories: SubcategoryNode[];
}

export interface ProductWithCategory {
  id: number;
  name: string;
  slug: string;
  categoryId: number;
  sku: string;
  priceCents: number;
  stock: number;
  thumbnailUrl: string;
  modelUrl: string | null;
  posterUrl: string | null;
  hotspots: HotspotItem[];
  hotspotsJson: string;
  shortDescription: string;
  learningGuideMarkdown: string;
  specs: SpecsMap;
  specsJson: string;
  featured: boolean;
  createdAt: string;
  categoryName: string;
  categorySlug: string;
  parentCategoryId: number | null;
  parentCategoryName: string | null;
  parentCategorySlug: string | null;
}

export function safeJsonParse<T>(raw: string, fallback: T): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function formatPrice(cents: number): string {
  return `$${(cents / 100).toFixed(2)}`;
}

export async function getCategoryTree(): Promise<ParentCategoryNode[]> {
  const allCategories = await db
    .select()
    .from(categories)
    .orderBy(asc(categories.displayOrder), asc(categories.name));

  const allProducts = await db
    .select({ id: products.id, categoryId: products.categoryId })
    .from(products);

  const countByCategory = new Map<number, number>();
  for (const p of allProducts) {
    countByCategory.set(p.categoryId, (countByCategory.get(p.categoryId) ?? 0) + 1);
  }

  const parents = allCategories.filter((c) => c.parentId === null);
  const subsByParent = new Map<number, SubcategoryNode[]>();

  for (const c of allCategories) {
    if (c.parentId !== null) {
      const list = subsByParent.get(c.parentId) ?? [];
      list.push({
        id: c.id,
        name: c.name,
        slug: c.slug,
        parentId: c.parentId,
        displayOrder: c.displayOrder,
        description: c.description,
        productCount: countByCategory.get(c.id) ?? 0,
      });
      subsByParent.set(c.parentId, list);
    }
  }

  return parents.map((p) => {
    const subs = subsByParent.get(p.id) ?? [];
    const total =
      (countByCategory.get(p.id) ?? 0) +
      subs.reduce((acc, s) => acc + s.productCount, 0);
    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      displayOrder: p.displayOrder,
      description: p.description,
      productCount: total,
      subcategories: subs,
    };
  });
}

export interface ProductQueryFilters {
  search?: string;
  categorySlugs?: string[];
  parentSlug?: string;
  sort?: 'featured' | 'price-asc' | 'price-desc' | 'stock-desc' | 'newest';
  featuredOnly?: boolean;
  inStockOnly?: boolean;
}

export async function getProducts(
  filters: ProductQueryFilters = {}
): Promise<ProductWithCategory[]> {
  const allCats = await db.select().from(categories);
  const catMap = new Map(allCats.map((c) => [c.id, c]));

  const rows = await db
    .select()
    .from(products)
    .orderBy(desc(products.featured), asc(products.name));

  let mapped: ProductWithCategory[] = rows.map((row) => {
    const cat = catMap.get(row.categoryId);
    const parent = cat?.parentId ? catMap.get(cat.parentId) : null;
    return {
      ...row,
      hotspots: safeJsonParse<HotspotItem[]>(row.hotspotsJson, []),
      specs: safeJsonParse<SpecsMap>(row.specsJson, {}),
      categoryName: cat?.name ?? 'Uncategorized',
      categorySlug: cat?.slug ?? 'uncategorized',
      parentCategoryId: parent?.id ?? null,
      parentCategoryName: parent?.name ?? null,
      parentCategorySlug: parent?.slug ?? null,
    };
  });

  if (filters.featuredOnly) {
    mapped = mapped.filter((p) => p.featured);
  }
  if (filters.inStockOnly) {
    mapped = mapped.filter((p) => p.stock > 0);
  }
  if (filters.parentSlug) {
    mapped = mapped.filter(
      (p) =>
        p.parentCategorySlug === filters.parentSlug ||
        p.categorySlug === filters.parentSlug
    );
  }
  if (filters.categorySlugs && filters.categorySlugs.length > 0) {
    const allowed = new Set(filters.categorySlugs);
    mapped = mapped.filter(
      (p) =>
        allowed.has(p.categorySlug) ||
        (p.parentCategorySlug !== null && allowed.has(p.parentCategorySlug))
    );
  }
  if (filters.search && filters.search.trim().length > 0) {
    const q = filters.search.trim().toLowerCase();
    mapped = mapped.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q) ||
        (p.parentCategoryName?.toLowerCase().includes(q) ?? false)
    );
  }

  switch (filters.sort) {
    case 'price-asc':
      mapped.sort((a, b) => a.priceCents - b.priceCents);
      break;
    case 'price-desc':
      mapped.sort((a, b) => b.priceCents - a.priceCents);
      break;
    case 'stock-desc':
      mapped.sort((a, b) => b.stock - a.stock);
      break;
    case 'newest':
      mapped.sort((a, b) => b.id - a.id);
      break;
    default:
      mapped.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id);
  }

  return mapped;
}

export async function getProductBySlug(
  slug: string
): Promise<ProductWithCategory | null> {
  const [row] = await db
    .select()
    .from(products)
    .where(eq(products.slug, slug));
  if (!row) return null;

  const [cat] = await db
    .select()
    .from(categories)
    .where(eq(categories.id, row.categoryId));

  const parent =
    cat?.parentId !== null && cat?.parentId !== undefined
      ? (
          await db
            .select()
            .from(categories)
            .where(eq(categories.id, cat.parentId))
        )[0] ?? null
      : null;

  return {
    ...row,
    hotspots: safeJsonParse<HotspotItem[]>(row.hotspotsJson, []),
    specs: safeJsonParse<SpecsMap>(row.specsJson, {}),
    categoryName: cat?.name ?? 'Uncategorized',
    categorySlug: cat?.slug ?? 'uncategorized',
    parentCategoryId: parent?.id ?? null,
    parentCategoryName: parent?.name ?? null,
    parentCategorySlug: parent?.slug ?? null,
  };
}

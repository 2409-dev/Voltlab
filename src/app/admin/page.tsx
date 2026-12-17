import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import { getCategoryTree, getProducts } from '@/lib/catalog';
import { AdminWorkbench } from '@/components/AdminWorkbench';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!user) {
    redirect('/login?next=/admin');
  }
  if (user.role !== 'ADMIN') {
    redirect('/dashboard');
  }

  const [categories, products] = await Promise.all([
    getCategoryTree(),
    getProducts({ sort: 'newest' }),
  ]);

  return (
    <AdminWorkbench
      initialCategories={categories}
      initialProducts={products}
    />
  );
}

import Link from 'next/link';
import { VoltLabMark } from '@/components/BrandLogo';

export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
      <VoltLabMark className="h-12 w-12" />
      <p className="mt-4 font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
        HTTP 404 · Open Circuit
      </p>
      <h1 className="mt-2 text-2xl font-bold tracking-tight">Component or Page Not Found</h1>
      <p className="mt-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
        The requested datasheet slug or workbench route does not exist in this catalog.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/catalog"
          className="precision-cta inline-flex h-10 items-center rounded-md px-4 text-xs font-semibold"
        >
          Browse Component Catalog
        </Link>
        <Link
          href="/"
          className="inline-flex h-10 items-center rounded-md border px-4 text-xs font-semibold"
          style={{ borderColor: 'var(--border-strong)' }}
        >
          Return Home
        </Link>
      </div>
    </div>
  );
}

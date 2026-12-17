import Link from 'next/link';
import { VoltLabMark } from './BrandLogo';

export function Footer() {
  return (
    <footer
      className="border-t py-10"
      style={{
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <div className="flex items-center gap-2.5 font-semibold">
            <VoltLabMark className="h-7 w-7" />
            <span>VoltLab ECE Workbench</span>
          </div>
          <p
            className="mt-2.5 max-w-md text-xs leading-relaxed"
            style={{ color: 'var(--text-muted)' }}
          >
            Hardware storefront and interactive 3D circuit reference built for Electronics
            & Communication Engineering students, embedded lab instructors, and prototype
            builders.
          </p>
          <p className="mt-2 font-mono text-xs" style={{ color: 'var(--text-secondary)' }}>
            Lab Desk: +1 (555) 014-0555 · support@voltlab.dev
          </p>
        </div>

        <div>
          <h3 className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Storefront
          </h3>
          <ul className="mt-2.5 space-y-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <li>
              <Link href="/catalog" className="hover:underline">
                Full Component Catalog
              </Link>
            </li>
            <li>
              <Link href="/catalog?parent=boards-and-programmers" className="hover:underline">
                Boards & Programmers
              </Link>
            </li>
            <li>
              <Link href="/catalog?parent=sensors-and-modules" className="hover:underline">
                Sensors & Modules
              </Link>
            </li>
            <li>
              <Link href="/products/arduino-uno-r3" className="hover:underline">
                Arduino Uno R3 3D Studio
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
            Lab & Account
          </h3>
          <ul className="mt-2.5 space-y-1.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
            <li>
              <Link href="/dashboard" className="hover:underline">
                Student Order Dashboard
              </Link>
            </li>
            <li>
              <Link href="/checkout" className="hover:underline">
                Checkout
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:underline">
                Institutional & Lab Inquiries
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:underline">
                Sign In
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div
        className="mx-auto mt-8 flex max-w-7xl flex-wrap items-center justify-between gap-2 border-t px-4 pt-5 text-xs font-mono sm:px-6"
        style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-muted)' }}
      >
        <span>VoltLab Hardware & 3D Lab Hub</span>
        <span>SQLite + Drizzle · @google/model-viewer 3D</span>
      </div>
    </footer>
  );
}

import Link from 'next/link';
import { ArrowRight, Bot, Box, Cpu, Layers, Terminal } from 'lucide-react';
import { getCategoryTree, getProducts } from '@/lib/catalog';
import { ProductCard } from '@/components/ProductCard';
import { CategoryEmblem } from '@/components/BrandLogo';
import { HeroRaspberryPiClient } from '@/components/HeroRaspberryPiClient';
import {
  HeroPcbBackdrop,
  ScrollProgressRail,
  ScrollReveal,
  TelemetryTicker,
} from '@/components/MotionPrimitives';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [categoryTree, allProducts] = await Promise.all([
    getCategoryTree(),
    getProducts({ sort: 'featured' }),
  ]);

  const featuredProducts = allProducts.filter((p) => p.featured).slice(0, 6);
  const totalSubcategories = categoryTree.reduce(
    (sum, p) => sum + p.subcategories.length,
    0
  );

  return (
    <div>
      <ScrollProgressRail />

      {/* Hero Section with Subtle Animated PCB Traces + Open 3D Raspberry Pi */}
      <section
        className="relative overflow-hidden border-b"
        style={{
          borderColor: 'var(--border)',
          backgroundColor: 'var(--bg)',
        }}
      >
        <HeroPcbBackdrop />

        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:py-16">
          <div className="lg:col-span-6 min-w-0">
            <div className="inline-flex items-center gap-2 rounded-md border px-3 py-1 font-mono text-xs" style={{ borderColor: 'var(--border-strong)', backgroundColor: 'var(--card)' }}>
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--accent)' }} />
              <span style={{ color: 'var(--text-secondary)' }}>
                {allProducts.length} Parts · {totalSubcategories} Subcategories · Interactive 3D CAD
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-bold tracking-tight sm:text-5xl leading-[1.08]">
              Inspect hardware in 3D before you wire the breadboard.
            </h1>

            <p
              className="mt-4 max-w-xl text-base leading-relaxed"
              style={{ color: 'var(--text-secondary)' }}
            >
              VoltLab pairs lab-grade microcontrollers, Raspberry Pi boards, sensors, and
              power modules with interactive 3D CAD views, clickable pinout callouts,
              working equations, and a datasheet-aware AI Lab Tutor.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/catalog"
                className="precision-cta inline-flex h-11 items-center gap-2 rounded-md px-5 text-sm font-semibold transition-opacity"
              >
                <span>Shop All {allProducts.length} Components</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/products/raspberry-pi-4-model-b"
                className="inline-flex h-11 items-center gap-2 rounded-md border px-5 text-sm font-semibold transition-colors hover:opacity-85"
                style={{
                  borderColor: 'var(--border-strong)',
                  backgroundColor: 'var(--card)',
                  color: 'var(--text-primary)',
                }}
              >
                <Box className="h-4 w-4" style={{ color: 'var(--accent)' }} />
                <span>Inspect Raspberry Pi 4B</span>
              </Link>
            </div>

            {/* Smooth Scroll Section Anchors */}
            <nav aria-label="Page sections" className="mt-8 flex flex-wrap items-center gap-4 border-t pt-5 text-xs font-mono" style={{ borderColor: 'var(--border)' }}>
              <a href="#departments" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
                01 / 6 Departments
              </a>
              <a href="#featured" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
                02 / Featured Bench Parts
              </a>
              <a href="#workbench" className="hover:underline" style={{ color: 'var(--text-secondary)' }}>
                03 / 3D Learning Flow
              </a>
            </nav>
          </div>

          {/* Interactive 3D Raspberry Pi Hero Stage */}
          <div className="lg:col-span-6 min-w-0">
            <HeroRaspberryPiClient />
          </div>
        </div>
      </section>

      {/* Live Motion Telemetry Strip */}
      <TelemetryTicker />

      {/* 6 Parent Categories Grid (All 40 Subcategories Stocked) */}
      <section
        id="departments"
        className="scroll-mt-20 mx-auto max-w-7xl px-4 py-14 sm:px-6"
      >
        <ScrollReveal>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Full ECE Hardware Taxonomy
              </h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                All 6 engineering departments and every one of the {totalSubcategories} subcategories stocked with 3D-ready parts.
              </p>
            </div>
            <Link
              href="/catalog"
              className="text-xs font-mono font-semibold underline underline-offset-4"
              style={{ color: 'var(--accent)' }}
            >
              Browse full catalog tree
            </Link>
          </div>
        </ScrollReveal>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categoryTree.map((parent, idx) => (
            <ScrollReveal key={parent.id} delayMs={idx * 50} className="h-full">
              <Link
                href={`/catalog?parent=${encodeURIComponent(parent.slug)}`}
                className="group flex h-full flex-col justify-between rounded-lg border p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-amber-500/70"
                style={{
                  backgroundColor: 'var(--card)',
                  borderColor: 'var(--border)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex h-10 w-10 items-center justify-center rounded-md border"
                      style={{
                        borderColor: 'var(--border)',
                        backgroundColor: 'var(--bg-elevated)',
                        color: 'var(--text-primary)',
                      }}
                    >
                      <CategoryEmblem slug={parent.slug} className="h-5 w-5" />
                    </span>
                    <span
                      className="rounded px-2 py-0.5 font-mono text-[11px]"
                      style={{
                        backgroundColor: 'var(--bg-elevated)',
                        color: 'var(--text-muted)',
                      }}
                    >
                      {parent.subcategories.length} subcategories · {parent.productCount} parts
                    </span>
                  </div>

                  <h3 className="mt-3.5 text-sm font-mono font-bold tracking-wide group-hover:underline">
                    {parent.name}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                    {parent.description}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                  {parent.subcategories.slice(0, 3).map((sub) => (
                    <span
                      key={sub.id}
                      className="rounded px-1.5 py-0.5 text-[11px]"
                      style={{
                        backgroundColor: 'var(--bg)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {sub.name}
                    </span>
                  ))}
                  {parent.subcategories.length > 3 && (
                    <span className="px-1 text-[11px] font-mono" style={{ color: 'var(--accent)' }}>
                      +{parent.subcategories.length - 3} more
                    </span>
                  )}
                </div>
              </Link>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Featured Components */}
      <section
        id="featured"
        className="scroll-mt-20 border-y py-14"
        style={{
          borderColor: 'var(--border)',
          backgroundColor: 'var(--bg-elevated)',
        }}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <ScrollReveal>
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                  Featured Lab Components
                </h2>
                <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
                  Core boards, sensors, converters, and drivers ready for 3D inspection and bench checkout.
                </p>
              </div>
              <Link
                href="/catalog"
                className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold"
                style={{ color: 'var(--accent)' }}
              >
                <span>View all {allProducts.length} parts</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </ScrollReveal>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product, idx) => (
              <ScrollReveal key={product.id} delayMs={idx * 45} className="h-full">
                <ProductCard product={product} />
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive 3D Workbench Flow */}
      <section
        id="workbench"
        className="scroll-mt-20 mx-auto max-w-7xl px-4 py-14 sm:px-6"
      >
        <ScrollReveal>
          <div className="mb-8">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              From 3D Inspection to Working Breadboard
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--text-muted)' }}>
              Every product page bridges physical CAD geometry, electrical limits, and starter code.
            </p>
          </div>
        </ScrollReveal>

        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Box,
              title: 'Orbit Real CAD Geometry',
              body: 'Inspect KiCad-grade connectors, silkscreens, and pin headers in WebGL with clickable surface callouts.',
              href: '/products/raspberry-pi-4-model-b',
              cta: 'Open Pi 4B 3D',
            },
            {
              icon: Layers,
              title: 'Verify Pinouts & Limits',
              body: 'Check 3.3 V vs 5 V tolerance, current budgets, and working formulas before applying bench power.',
              href: '/products/esp32-devkit-v1',
              cta: 'Check ESP32 Pinout',
            },
            {
              icon: Bot,
              title: 'Query AI Lab Tutor',
              body: 'Generate Arduino/ESP32 starter code and troubleshoot pull-ups or common ground loops in context.',
              href: '/products/hc-sr04-ultrasonic',
              cta: 'Try Ultrasonic Lab',
            },
            {
              icon: Terminal,
              title: 'Order Lab Kits Atomically',
              body: 'Add components across all 40 subcategories with real-time SQLite stock tracking and order history.',
              href: '/catalog',
              cta: 'Open Full Catalog',
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <ScrollReveal key={card.title} delayMs={idx * 55} className="h-full">
                <div
                  className="flex h-full flex-col justify-between rounded-lg border p-5"
                  style={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--border)',
                  }}
                >
                  <div>
                    <span
                      className="inline-flex h-9 w-9 items-center justify-center rounded-md border"
                      style={{
                        borderColor: 'var(--border)',
                        backgroundColor: 'var(--bg-elevated)',
                        color: 'var(--accent)',
                      }}
                    >
                      <Icon className="h-4 w-4" />
                    </span>
                    <h3 className="mt-3.5 text-sm font-semibold">{card.title}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                      {card.body}
                    </p>
                  </div>
                  <Link
                    href={card.href}
                    className="mt-4 inline-flex items-center gap-1 text-xs font-mono font-semibold hover:underline"
                    style={{ color: 'var(--accent)' }}
                  >
                    <span>{card.cta}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Bottom Precision Banner */}
        <ScrollReveal delayMs={120}>
          <div
            className="mt-10 flex flex-wrap items-center justify-between gap-6 rounded-xl border p-6 sm:p-8"
            style={{
              backgroundColor: 'var(--card)',
              borderColor: 'var(--border-strong)',
            }}
          >
            <div className="max-w-xl">
              <div className="flex items-center gap-2 font-mono text-xs" style={{ color: 'var(--accent)' }}>
                <Cpu className="h-4 w-4" />
                <span>EQUIPPING A UNIVERSITY ECE LAB?</span>
              </div>
              <h3 className="mt-2 text-xl font-bold tracking-tight">
                Request institutional kit pricing or upload custom 3D hardware models.
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
                Every component in all 40 subcategories includes interactive 3D inspection, technical specs, and student-ready guides.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/catalog"
                className="precision-cta inline-flex h-10 items-center gap-2 rounded-md px-4 text-xs font-semibold"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex h-10 items-center rounded-md border px-4 text-xs font-semibold"
                style={{ borderColor: 'var(--border-strong)' }}
              >
                Contact Lab Support
              </Link>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}

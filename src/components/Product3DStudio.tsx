'use client';

import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { AlertTriangle, Cpu } from 'lucide-react';
import type { HotspotItem, SpecsMap } from '@/types/voltlab';

const ModelViewerCanvas = dynamic(() => import('./ModelViewerCanvas'), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-[400px] sm:h-[440px] w-full items-center justify-center rounded-lg border font-mono text-xs"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'var(--stage)',
        color: 'var(--text-muted)',
      }}
    >
      Initializing 3D Workbench...
    </div>
  ),
});

export function Product3DStudio({
  modelUrl,
  posterUrl,
  thumbnailUrl,
  productName,
  hotspots,
  specs,
}: {
  modelUrl: string | null;
  posterUrl: string | null;
  thumbnailUrl: string;
  productName: string;
  hotspots: HotspotItem[];
  specs: SpecsMap;
}) {
  const [loadFailed, setLoadFailed] = useState(false);
  const [activeHotspotId, setActiveHotspotId] = useState<string | null>(
    hotspots[0]?.id ?? null
  );

  const activeHotspot =
    hotspots.find((h) => h.id === activeHotspotId) ?? hotspots[0] ?? null;

  const showFallback = !modelUrl || loadFailed;

  return (
    <div className="space-y-3">
      {showFallback ? (
        <div
          className="rounded-lg border p-5"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--card)',
          }}
        >
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs" style={{ color: 'var(--accent)' }}>
              <AlertTriangle className="h-4 w-4" />
              <span>
                {loadFailed
                  ? '3D model could not be loaded — showing 2D pinout reference'
                  : '2D Schematic & Pinout Reference View'}
              </span>
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 items-center">
            <img
              src={thumbnailUrl}
              alt={`${productName} 2D schematic`}
              width={320}
              height={220}
              className="w-full rounded border object-cover"
              style={{ borderColor: 'var(--border)', backgroundColor: 'var(--stage)' }}
            />
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
                <Cpu className="h-3.5 w-3.5" />
                <span>Key Interface Specs</span>
              </div>
              <dl className="space-y-1.5 text-xs font-mono">
                {Object.entries(specs)
                  .slice(0, 5)
                  .map(([k, v]) => (
                    <div
                      key={k}
                      className="flex justify-between gap-2 border-b pb-1"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <dt style={{ color: 'var(--text-muted)' }}>{k}</dt>
                      <dd className="text-right font-medium">{v}</dd>
                    </div>
                  ))}
              </dl>
            </div>
          </div>
        </div>
      ) : (
        <ModelViewerCanvas
          modelUrl={modelUrl}
          posterUrl={posterUrl || thumbnailUrl}
          productName={productName}
          hotspots={hotspots}
          activeHotspotId={activeHotspotId}
          onSelectHotspot={setActiveHotspotId}
          onLoadError={() => setLoadFailed(true)}
        />
      )}

      {/* Hotspot Explorer Strip */}
      {hotspots.length > 0 && (
        <div
          className="rounded-lg border p-4"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--card)',
          }}
        >
          <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
            <span
              className="mr-1 font-mono text-[11px] uppercase tracking-wider"
              style={{ color: 'var(--text-muted)' }}
            >
              Hardware Hotspots:
            </span>
            {hotspots.map((h, idx) => {
              const selected = activeHotspot?.id === h.id;
              return (
                <button
                  key={h.id}
                  type="button"
                  onClick={() => setActiveHotspotId(h.id)}
                  className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition-colors"
                  style={{
                    borderColor: selected ? 'var(--accent)' : 'var(--border)',
                    backgroundColor: selected ? 'var(--accent-soft)' : 'var(--bg)',
                    color: selected ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  <span className="font-mono text-[10px] font-bold">#{idx + 1}</span>
                  <span>{h.label}</span>
                </button>
              );
            })}
          </div>
          {activeHotspot && (
            <div
              className="rounded-md border px-3 py-2.5 text-xs leading-relaxed"
              style={{
                borderColor: 'var(--border)',
                backgroundColor: 'var(--bg)',
                color: 'var(--text-secondary)',
              }}
            >
              <strong style={{ color: 'var(--text-primary)' }}>
                {activeHotspot.label}:
              </strong>{' '}
              {activeHotspot.description}
            </div>
          )}
        </div>
      )}

      <p className="text-right font-mono text-[10px]" style={{ color: 'var(--text-muted)' }}>
        CAD subassemblies: KiCad 3D Model Library &amp; CodePawl (CC-BY-SA-4.0)
      </p>
    </div>
  );
}

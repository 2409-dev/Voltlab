'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import '@google/model-viewer';
import { ArrowUpRight } from 'lucide-react';
import type { ModelViewerElement } from '@/types/model-viewer';

const PI_HOTSPOTS = [
  {
    id: 'soc',
    label: 'BCM2711 SoC',
    detail: '1.8 GHz quad-core Cortex-A72 + 4 GB LPDDR4',
    position: '-0.012m 0.004m -0.002m',
    normal: '0m 1m 0m',
  },
  {
    id: 'gpio',
    label: '40-Pin GPIO',
    detail: '3.3 V I2C, SPI, UART & PWM header',
    position: '-0.010m 0.012m -0.024m',
    normal: '0m 1m 0m',
  },
  {
    id: 'gbe',
    label: 'GbE + USB 3.0',
    detail: 'Gigabit Ethernet + dual USB 3.0 ports',
    position: '0.034m 0.016m -0.018m',
    normal: '0m 1m 0m',
  },
  {
    id: 'usbc',
    label: 'USB-C 5V/3A',
    detail: 'Regulated 5.1 V power + dual micro-HDMI',
    position: '-0.031m 0.006m 0.024m',
    normal: '0m 1m 0m',
  },
];

export default function HeroRaspberryPiStage() {
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;
    // Slight smooth camera framing once model loads
    const onLoad = () => {
      el.cameraOrbit = '34deg 52deg 92%';
    };
    el.addEventListener('load', onLoad);
    return () => el.removeEventListener('load', onLoad);
  }, []);

  const active = PI_HOTSPOTS.find((h) => h.id === activeId) ?? null;

  return (
    <div className="relative w-full">
      {/* Open, card-free 3D stage directly over the hero canvas */}
      <div className="relative h-[360px] sm:h-[430px] w-full">
        <model-viewer
          ref={viewerRef}
          src="/models/raspberry-pi-4b.glb"
          poster="/thumbnails/raspberry-pi-4b.svg"
          alt="Interactive 3D Raspberry Pi 4 Model B"
          loading="eager"
          reveal="auto"
          camera-controls
          disable-zoom
          auto-rotate
          auto-rotate-delay="0"
          rotation-per-second="14deg"
          environment-image="neutral"
          shadow-intensity="1.25"
          shadow-softness="0.9"
          exposure="1.3"
          tone-mapping="neutral"
          camera-orbit="34deg 52deg 92%"
          field-of-view="24deg"
          interaction-prompt="none"
          touch-action="pan-y"
          style={{
            display: 'block',
            width: '100%',
            height: '100%',
            background: 'transparent',
          }}
        >
          {PI_HOTSPOTS.map((spot) => {
            const selected = spot.id === activeId;
            return (
              <button
                key={spot.id}
                type="button"
                slot={`hotspot-${spot.id}`}
                data-position={spot.position}
                data-normal={spot.normal}
                onClick={() => setActiveId(selected ? null : spot.id)}
                aria-label={`Inspect ${spot.label}`}
                className="group relative flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 shadow-sm transition-transform hover:scale-125"
                style={{
                  transform: selected ? 'scale(1.35)' : undefined,
                  borderColor: 'var(--card)',
                  backgroundColor: 'var(--accent)',
                }}
              >
                <span className="sr-only">{spot.label}</span>
              </button>
            );
          })}
        </model-viewer>
      </div>

      {/* Minimal single-line hardware readout below the floating 3D board */}
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3 px-2">
        <div className="min-w-0 flex-1 text-xs">
          {active ? (
            <p className="truncate" style={{ color: 'var(--text-secondary)' }}>
              <span className="font-mono font-semibold" style={{ color: 'var(--accent)' }}>
                {active.label}
              </span>{' '}
              — {active.detail}
            </p>
          ) : (
            <p className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
              Drag to orbit · Click any amber pin to inspect hardware
            </p>
          )}
        </div>
        <Link
          href="/products/raspberry-pi-4-model-b"
          className="inline-flex shrink-0 items-center gap-1 font-mono text-xs font-semibold hover:underline"
          style={{ color: 'var(--accent)' }}
        >
          <span>Full 3D Lab</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </div>
  );
}

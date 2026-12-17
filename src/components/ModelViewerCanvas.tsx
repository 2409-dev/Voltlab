'use client';

import React, { useEffect, useRef, useState } from 'react';
import '@google/model-viewer';
import { Box, Pause, Play, RotateCcw } from 'lucide-react';
import type { HotspotItem } from '@/types/voltlab';
import type { ModelViewerElement } from '@/types/model-viewer';

interface ModelViewerCanvasProps {
  modelUrl: string;
  posterUrl: string;
  productName: string;
  hotspots: HotspotItem[];
  activeHotspotId: string | null;
  onSelectHotspot: (id: string) => void;
  onLoadError: () => void;
}

export default function ModelViewerCanvas({
  modelUrl,
  posterUrl,
  productName,
  hotspots,
  activeHotspotId,
  onSelectHotspot,
  onLoadError,
}: ModelViewerCanvasProps) {
  const viewerRef = useRef<ModelViewerElement | null>(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = viewerRef.current;
    if (!el) return;
    const handleError = () => onLoadError();
    const handleLoad = () => setRevealed(true);
    el.addEventListener('error', handleError);
    el.addEventListener('load', handleLoad);
    return () => {
      el.removeEventListener('error', handleError);
      el.removeEventListener('load', handleLoad);
    };
  }, [onLoadError]);

  const handleResetView = () => {
    const el = viewerRef.current;
    if (!el) return;
    el.cameraOrbit = '35deg 62deg auto';
    el.cameraTarget = 'auto auto auto';
    el.resetTurntableRotation?.();
    el.jumpCameraToGoal?.();
  };

  const handleActivate3D = () => {
    viewerRef.current?.dismissPoster?.();
    setRevealed(true);
  };

  return (
    <div
      className="relative h-[400px] sm:h-[440px] w-full overflow-hidden rounded-lg border workbench-grid"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'var(--stage)',
      }}
    >
      <model-viewer
        ref={viewerRef}
        src={modelUrl}
        poster={posterUrl}
        alt={`Interactive 3D model of ${productName}`}
        loading="lazy"
        reveal="interaction"
        camera-controls
        auto-rotate={autoRotate || undefined}
        auto-rotate-delay="1200"
        rotation-per-second="18deg"
        environment-image="neutral"
        shadow-intensity="1"
        shadow-softness="0.85"
        exposure="1.2"
        tone-mapping="neutral"
        camera-orbit="35deg 62deg auto"
        interaction-prompt="auto"
        touch-action="pan-y"
      >
        {/* Custom Poster Overlay */}
        <div
          slot="poster"
          onClick={handleActivate3D}
          className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center p-6 text-center"
          style={{ backgroundColor: 'var(--stage)' }}
        >
          <img
            src={posterUrl}
            alt={`${productName} preview`}
            width={320}
            height={220}
            className="mb-4 max-h-52 w-auto rounded border object-contain"
            style={{ borderColor: 'var(--border)' }}
          />
          <span className="precision-cta inline-flex items-center gap-2 rounded-md px-4 py-2 text-xs font-semibold shadow-sm">
            <Box className="h-4 w-4" style={{ color: 'var(--accent)' }} />
            <span>Load Interactive 3D Hardware Model</span>
          </span>
          <span className="mt-2 font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
            Click to initialize WebGL CAD viewer & pinout hotspots
          </span>
        </div>

        {/* 3D Surface Hotspots (Copper Amber) */}
        {hotspots.map((hotspot, index) => {
          const isSelected = activeHotspotId === hotspot.id;
          return (
            <button
              key={hotspot.id}
              type="button"
              slot={`hotspot-${hotspot.id}`}
              data-position={hotspot.position}
              data-normal={hotspot.normal}
              onClick={() => onSelectHotspot(hotspot.id)}
              aria-label={`Inspect ${hotspot.label}`}
              className="flex h-6 min-w-6 items-center justify-center rounded-full border px-1.5 font-mono text-[10px] font-bold shadow-md transition-transform"
              style={{
                transform: isSelected ? 'scale(1.15)' : 'scale(1)',
                borderColor: isSelected ? 'var(--text-primary)' : 'var(--accent)',
                backgroundColor: isSelected ? 'var(--accent)' : 'var(--card)',
                color: isSelected ? '#09090B' : 'var(--accent)',
              }}
            >
              <span>{index + 1}</span>
            </button>
          );
        })}
      </model-viewer>

      {/* Viewer Controls Overlay */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between gap-2">
        <span
          className="pointer-events-auto rounded border px-2.5 py-1 font-mono text-[11px]"
          style={{
            borderColor: 'var(--border)',
            backgroundColor: 'var(--card)',
            color: 'var(--text-secondary)',
          }}
        >
          {revealed ? '3D CAD Active · Drag to Orbit · Scroll to Zoom' : 'Lazy 3D Standby'}
        </span>
        <div className="pointer-events-auto flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            aria-label={autoRotate ? 'Pause auto-rotation' : 'Enable auto-rotation'}
            className="inline-flex h-8 items-center gap-1 rounded border px-2.5 text-xs font-medium"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--card)',
              color: 'var(--text-primary)',
            }}
          >
            {autoRotate ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{autoRotate ? 'Pause' : 'Rotate'}</span>
          </button>
          <button
            type="button"
            onClick={handleResetView}
            className="inline-flex h-8 items-center gap-1 rounded border px-2.5 text-xs font-medium"
            style={{
              borderColor: 'var(--border)',
              backgroundColor: 'var(--card)',
              color: 'var(--text-primary)',
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset View</span>
          </button>
        </div>
      </div>
    </div>
  );
}

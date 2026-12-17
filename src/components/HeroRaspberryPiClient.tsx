'use client';

import dynamic from 'next/dynamic';

const HeroRaspberryPiStage = dynamic(() => import('./HeroRaspberryPiStage'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[360px] sm:h-[430px] w-full items-center justify-center">
      <span className="font-mono text-xs" style={{ color: 'var(--text-muted)' }}>
        Loading 3D Raspberry Pi 4B...
      </span>
    </div>
  ),
});

export function HeroRaspberryPiClient() {
  return <HeroRaspberryPiStage />;
}

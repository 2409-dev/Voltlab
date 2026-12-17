'use client';

import React, { useEffect, useRef, useState } from 'react';

export function ScrollProgressRail() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const doc = document.documentElement;
      const total = doc.scrollHeight - doc.clientHeight;
      if (total <= 0) {
        setProgress(0);
        return;
      }
      setProgress(Math.min(100, Math.max(0, (window.scrollY / total) * 100)));
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed left-0 right-0 top-16 z-30 h-[2px] pointer-events-none"
    >
      <div
        className="h-full transition-[width] duration-75"
        style={{
          width: `${progress}%`,
          backgroundColor: 'var(--accent)',
        }}
      />
    </div>
  );
}

export function ScrollReveal({
  children,
  delayMs = 0,
  className = '',
}: {
  children: React.ReactNode;
  delayMs?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    // Keep above-the-fold and currently visible elements visible immediately; animate lower ones smoothly
    if (rect.top < window.innerHeight + 60) {
      setVisible(true);
      return;
    }
    setVisible(false);
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.02, rootMargin: '80px 0px 80px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ease-out ${className}`}
      style={{
        transitionDelay: `${delayMs}ms`,
        opacity: visible ? 1 : 0,
        transform: visible ? 'translateY(0px)' : 'translateY(14px)',
      }}
    >
      {children}
    </div>
  );
}

export function HeroPcbBackdrop() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1200 520"
      fill="none"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-35"
    >
      <g stroke="var(--border-strong)" strokeWidth="1.1" opacity="0.55">
        <path d="M0 72 H220 L270 122 H460" />
        <path d="M1200 92 H960 L910 142 H710" />
        <path d="M1200 410 H920 L860 350 H690" />
        <path d="M60 520 V410 L130 340 H390" />
      </g>

      <path
        d="M0 72 H220 L270 122 H460"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="pcb-trace-pulse"
      />
      <path
        d="M1200 92 H960 L910 142 H710"
        stroke="var(--accent)"
        strokeWidth="1.8"
        strokeLinecap="round"
        className="pcb-trace-pulse-slow"
      />
      <path
        d="M1200 410 H920 L860 350 H690"
        stroke="var(--status-ok)"
        strokeWidth="1.6"
        strokeLinecap="round"
        className="pcb-trace-pulse"
      />
    </svg>
  );
}

const TELEMETRY_ITEMS = [
  'RASPBERRY PI 4B · BCM2711 1.8GHz',
  'ARDUINO UNO R3 · ATMEGA328P 16MHz',
  'ESP32 DEVKIT V1 · DUAL CORE WIFI/BLE',
  'ICE40UP5K FPGA · 5,280 LUT4 FABRIC',
  'HC-SR04 SONAR · 40kHz TIME-OF-FLIGHT',
  'LM2596 BUCK · 150kHz SMPS 92% EFF',
  'L298N H-BRIDGE · DUAL 2A MOTOR DRIVER',
  'NE555P TIMER · ASTABLE / MONOSTABLE',
  '40 SUBCATEGORIES · 40 INTERACTIVE 3D GLBS',
];

export function TelemetryTicker() {
  const track = [...TELEMETRY_ITEMS, ...TELEMETRY_ITEMS];
  return (
    <div
      className="w-full overflow-hidden border-y py-2.5"
      style={{
        borderColor: 'var(--border)',
        backgroundColor: 'var(--bg-elevated)',
      }}
    >
      <div className="telemetry-marquee gap-8 px-4 font-mono text-[11px] tracking-wider">
        {track.map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-3 whitespace-nowrap">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: idx % 2 === 0 ? 'var(--accent)' : 'var(--status-ok)' }}
            />
            <span style={{ color: 'var(--text-secondary)' }}>{item}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

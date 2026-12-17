import React from 'react';

export function VoltLabMark({ className = 'h-8 w-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* PCB Substrate Frame */}
      <rect
        x="3"
        y="3"
        width="26"
        height="26"
        rx="4"
        fill="var(--stage)"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
      />
      {/* Corner Gold/Copper Mounting Pads */}
      <circle cx="7" cy="7" r="1.4" fill="var(--accent)" />
      <circle cx="25" cy="7" r="1.4" fill="var(--accent)" />
      <circle cx="7" cy="25" r="1.4" fill="var(--accent)" />
      <circle cx="25" cy="25" r="1.4" fill="var(--accent)" />
      {/* Precision V-Trace + Pulse */}
      <path
        d="M8.5 11L13.5 22L17.2 13.8L19.6 17.8H23.5"
        stroke="var(--accent)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="23.5" cy="17.8" r="1.5" fill="var(--text-primary)" />
    </svg>
  );
}

export function CategoryEmblem({
  slug,
  className = 'h-5 w-5',
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case 'boards-and-programmers':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="6" y="6" width="12" height="12" rx="1.5" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="9" cy="9" r="1" fill="var(--accent)" />
          <path
            d="M9 3v3M12 3v3M15 3v3M9 18v3M12 18v3M15 18v3M3 9h3M3 12h3M3 15h3M18 9h3M18 12h3M18 15h3"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'sensors-and-modules':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="2.5" y="6.5" width="19" height="11" rx="2" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="8" cy="12" r="2.7" stroke="var(--accent)" strokeWidth="1.6" />
          <circle cx="16" cy="12" r="2.7" stroke="var(--accent)" strokeWidth="1.6" />
          <path d="M9.5 17.5v3M12 17.5v3M14.5 17.5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'electronic-components':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M2 8h4l1.5-3 2.5 6 2.5-6 2.5 6 1.5-3H22"
            stroke="var(--accent)"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3 17h7M14 17h7M10 13.5v7M14 13.5v7"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'power-supply':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <path
            d="M3 13c0-2.5 2-4 3.5-4s3 1.5 3 4c0-2.5 1.5-4 3-4s3 1.5 3 4c0-2.5 1.5-4 3-4s2.5 1.5 2.5 4"
            stroke="var(--accent)"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <path d="M4 17.5h16M7 20.5h10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M12 3v3.5M10.2 5l1.8 1.8L13.8 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'robotics':
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <circle cx="12" cy="10" r="5" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="12" cy="10" r="1.8" fill="var(--accent)" />
          <path
            d="M12 3v2M12 15v2M5 10h2M17 10h2"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M4 20h4v-2.5h4V20h4v-2.5h4"
            stroke="var(--accent)"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="16" height="6" rx="1.2" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="8" cy="7" r="1" fill="var(--accent)" />
          <circle cx="12" cy="7" r="1" fill="var(--accent)" />
          <circle cx="16" cy="7" r="1" fill="var(--accent)" />
          <path
            d="M8 10v9M12 10v9M16 10v9"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}

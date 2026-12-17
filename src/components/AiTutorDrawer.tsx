'use client';

import React, { useEffect } from 'react';
import { Bot, X } from 'lucide-react';
import { useApp } from './Providers';
import { AiTutorPanel } from './AiTutorPanel';

export function AiTutorDrawer() {
  const { isTutorOpen, closeTutor, tutorTarget } = useApp();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isTutorOpen) closeTutor();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isTutorOpen, closeTutor]);

  if (!isTutorOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="AI ECE Lab Tutor">
      <div className="fixed inset-0 bg-black/55" onClick={closeTutor} />
      <aside
        className="relative z-10 flex h-full w-full max-w-lg flex-col border-l p-5 shadow-2xl"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
        }}
      >
        <div
          className="mb-4 flex items-center justify-between border-b pb-3"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4" style={{ color: 'var(--accent-emerald)' }} />
            <div>
              <h2 className="text-sm font-semibold">AI ECE Lab Tutor</h2>
              {tutorTarget && (
                <p className="font-mono text-[11px]" style={{ color: 'var(--text-muted)' }}>
                  Context: {tutorTarget.name} ({tutorTarget.sku})
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={closeTutor}
            aria-label="Close AI Tutor"
            className="inline-flex h-8 w-8 items-center justify-center rounded-md border"
            style={{ borderColor: 'var(--border-subtle)' }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0">
          <AiTutorPanel
            key={tutorTarget?.slug ?? 'global'}
            productSlug={tutorTarget?.slug}
            productName={tutorTarget?.name}
            compact
          />
        </div>
      </aside>
    </div>
  );
}

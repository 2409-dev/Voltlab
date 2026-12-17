'use client';

import React, { useState } from 'react';
import { CheckCircle2, ChevronDown, Loader2, Mail, MapPin, Phone, Send } from 'lucide-react';
import { useApp } from '@/components/Providers';

const FAQS = [
  {
    q: 'Do you support university ECE department bulk lab kits?',
    a: 'Yes. Submit your BOM or course requirement (e.g., 60× Arduino Uno R3 + HC-SR04 kits) via this form and we prepare consolidated institutional quotes and kitting.',
  },
  {
    q: 'Are 3D CAD models & pinout guides included free for students?',
    a: 'Every component page on VoltLab offers free browser-based 3D inspection, pinout hotspots, and AI Lab Tutor assistance without requiring an account.',
  },
  {
    q: 'How are sensitive CMOS ICs and boards packaged for shipping?',
    a: 'Microcontrollers, MOSFETs, and timer ICs ship in anti-static ESD shielding bags with foam pin protection.',
  },
  {
    q: 'Can instructors request custom .glb 3D lab modules?',
    a: 'Yes. Lab instructors with admin access can upload custom binary .glb hardware assemblies directly through the VoltLab Admin Workbench.',
  },
];

export default function ContactPage() {
  const { notify } = useApp();
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? 'Failed to send message');
        return;
      }

      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
      notify('Message received by VoltLab support', 'success');
    } catch {
      setError('Network error while submitting contact form');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <div className="border-b pb-6" style={{ borderColor: 'var(--border-subtle)' }}>
        <span className="font-mono text-xs uppercase tracking-wider" style={{ color: 'var(--accent-emerald)' }}>
          Lab Support & Bulk Kitting
        </span>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight">Contact VoltLab</h1>
        <p className="mt-2 max-w-2xl text-sm" style={{ color: 'var(--text-secondary)' }}>
          Reach out for university lab kits, component datasheets, custom 3D hardware models,
          or order assistance.
        </p>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Form */}
        <div className="lg:col-span-7">
          <div
            className="rounded-lg border p-6"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h2 className="text-base font-semibold">Send a Message</h2>

            {submitted && (
              <div
                role="status"
                className="mt-4 flex items-start gap-2.5 rounded-md border p-3 text-xs"
                style={{
                  borderColor: 'var(--accent-emerald)',
                  backgroundColor: 'var(--accent-emerald-soft)',
                  color: 'var(--accent-emerald)',
                }}
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  Your message has been logged to the VoltLab support inbox. Our engineering
                  team will respond by email.
                </span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="mt-4 rounded-md border px-3 py-2 text-xs font-medium"
                style={{
                  borderColor: 'var(--accent-danger)',
                  backgroundColor: 'rgba(185, 28, 28, 0.1)',
                  color: 'var(--accent-danger)',
                }}
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="c-name" className="mb-1 block text-xs font-medium">
                    Your Name
                  </label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    minLength={2}
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Prof. Ananya Rao"
                    className="h-10 w-full rounded-md border px-3 text-sm"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
                <div>
                  <label htmlFor="c-email" className="mb-1 block text-xs font-medium">
                    Email Address
                  </label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="ananya@university.edu"
                    className="h-10 w-full rounded-md border px-3 text-sm"
                    style={{
                      backgroundColor: 'var(--bg-canvas)',
                      borderColor: 'var(--border-subtle)',
                      color: 'var(--text-primary)',
                    }}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="c-subject" className="mb-1 block text-xs font-medium">
                  Subject
                </label>
                <input
                  id="c-subject"
                  type="text"
                  required
                  minLength={3}
                  value={form.subject}
                  onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                  placeholder="Bulk order quote for Microcontrollers Lab"
                  className="h-10 w-full rounded-md border px-3 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <div>
                <label htmlFor="c-message" className="mb-1 block text-xs font-medium">
                  Message
                </label>
                <textarea
                  id="c-message"
                  required
                  minLength={10}
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                  placeholder="Share part numbers, required quantities, or technical questions..."
                  className="w-full rounded-md border p-3 text-sm"
                  style={{
                    backgroundColor: 'var(--bg-canvas)',
                    borderColor: 'var(--border-subtle)',
                    color: 'var(--text-primary)',
                  }}
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="precision-cta inline-flex h-10 items-center gap-2 rounded-md px-5 text-sm font-semibold transition-opacity disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                <span>{submitting ? 'Sending...' : 'Submit Inquiry'}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Support Info & FAQ */}
        <div className="lg:col-span-5 space-y-6">
          <div
            className="rounded-lg border p-5 space-y-3"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h2 className="text-sm font-semibold">Hardware Desk &amp; Lab Support</h2>
            <div className="space-y-2.5 text-xs" style={{ color: 'var(--text-secondary)' }}>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <a href="mailto:support@voltlab.dev" className="font-mono hover:underline">
                  support@voltlab.dev
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <div className="font-mono">
                  <a href="tel:+15550140555" className="hover:underline">
                    +1 (555) 014-0555
                  </a>
                  <span className="ml-2" style={{ color: 'var(--text-muted)' }}>
                    (Mon–Sat · 09:00–18:00)
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 shrink-0" style={{ color: 'var(--accent)' }} />
                <span>VoltLab Supply &amp; ESD Fulfillment Hub</span>
              </div>
            </div>
          </div>

          <div
            className="rounded-lg border p-5"
            style={{
              backgroundColor: 'var(--bg-surface)',
              borderColor: 'var(--border-subtle)',
            }}
          >
            <h2 className="mb-3 text-sm font-semibold">Student & Institutional FAQ</h2>
            <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
              {FAQS.map((item, idx) => {
                const open = openFaq === idx;
                return (
                  <div key={item.q} className="py-2.5">
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setOpenFaq(open ? null : idx)}
                      className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold"
                    >
                      <span>{item.q}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 transition-transform ${
                          open ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {open && (
                      <p
                        className="mt-2 text-xs leading-relaxed"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        {item.a}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

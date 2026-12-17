'use client';

import React, { useState } from 'react';
import { Bot, Loader2, Send } from 'lucide-react';
import { MarkdownView } from './MarkdownView';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

const QUICK_PROMPTS = [
  'Explain how this works simply',
  'Pinout & wiring guide',
  'Arduino/ESP32 starter code',
  'Common mistakes to avoid',
];

export function AiTutorPanel({
  productSlug,
  productName,
  compact = false,
}: {
  productSlug?: string;
  productName?: string;
  compact?: boolean;
}) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: 'assistant',
      content: productName
        ? `Ready on the bench for **${productName}**. Pick a quick topic below or ask about pinouts, voltage ratings, formulas, or starter code.`
        : 'Ask any Electronics & Communication Engineering question—pinouts, resistor math, Arduino/ESP32 debugging, or circuit checks.',
    },
  ]);
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);

  const sendPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;

    const nextMessages: ChatMessage[] = [
      ...messages,
      { role: 'user', content: trimmed },
    ];
    setMessages([...nextMessages, { role: 'assistant', content: '' }]);
    setInput('');
    setStreaming(true);

    try {
      const res = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages,
          productSlug,
        }),
      });

      if (!res.ok || !res.body) {
        throw new Error('Unable to reach AI Tutor');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        accumulated += decoder.decode(value, { stream: true });
        setMessages((prev) => {
          const copy = [...prev];
          copy[copy.length - 1] = { role: 'assistant', content: accumulated };
          return copy;
        });
      }
    } catch {
      setMessages((prev) => {
        const copy = [...prev];
        copy[copy.length - 1] = {
          role: 'assistant',
          content: 'Unable to fetch a response right now. Please try again.',
        };
        return copy;
      });
    } finally {
      setStreaming(false);
    }
  };

  return (
    <div className="flex h-full flex-col">
      {/* Quick-Action Chips */}
      <div className="mb-3 flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((chip) => (
          <button
            key={chip}
            type="button"
            disabled={streaming}
            onClick={() => sendPrompt(chip)}
            className="rounded-md border px-2.5 py-1 text-xs font-medium transition-colors hover:opacity-90 disabled:opacity-50"
            style={{
              borderColor: 'var(--border-subtle)',
              backgroundColor: 'var(--bg-elevated)',
              color: 'var(--text-secondary)',
            }}
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Transcript */}
      <div
        className={`flex-1 overflow-y-auto rounded-md border p-3.5 space-y-3 ${
          compact ? 'min-h-[280px] max-h-[460px]' : 'min-h-[320px] max-h-[520px]'
        }`}
        style={{
          borderColor: 'var(--border-subtle)',
          backgroundColor: 'var(--bg-canvas)',
        }}
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`rounded-md border p-3 ${
              msg.role === 'user' ? 'ml-8' : 'mr-4'
            }`}
            style={{
              borderColor:
                msg.role === 'user' ? 'var(--accent-emerald)' : 'var(--border-subtle)',
              backgroundColor:
                msg.role === 'user'
                  ? 'var(--accent-emerald-soft)'
                  : 'var(--bg-surface)',
            }}
          >
            <div className="mb-1 flex items-center gap-1.5 text-[11px] font-mono uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>
              {msg.role === 'assistant' ? (
                <>
                  <Bot className="h-3.5 w-3.5" style={{ color: 'var(--accent-emerald)' }} />
                  <span>VoltLab Tutor</span>
                </>
              ) : (
                <span>Student</span>
              )}
            </div>
            {msg.content ? (
              <MarkdownView content={msg.content} />
            ) : (
              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--text-muted)' }}>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Analyzing datasheet...</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Prompt Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendPrompt(input);
        }}
        className="mt-3 flex gap-2"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about wiring, resistor values, or code..."
          aria-label="Ask AI Lab Tutor"
          className="h-10 flex-1 rounded-md border px-3 text-sm"
          style={{
            backgroundColor: 'var(--bg-canvas)',
            borderColor: 'var(--border-subtle)',
            color: 'var(--text-primary)',
          }}
        />
        <button
          type="submit"
          disabled={streaming || !input.trim()}
          className="precision-cta inline-flex h-10 items-center gap-1.5 rounded-md px-4 text-xs font-semibold transition-opacity disabled:opacity-50"
        >
          <Send className="h-3.5 w-3.5" />
          <span>Ask</span>
        </button>
      </form>
    </div>
  );
}

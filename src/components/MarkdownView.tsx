'use client';

import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\$[^$]+\$)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded px-1.5 py-0.5 text-[0.85em] font-mono"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            color: 'var(--accent-emerald)',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={idx} className="font-semibold" style={{ color: 'var(--text-primary)' }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('$') && part.endsWith('$') && part.length >= 2) {
      return (
        <code
          key={idx}
          className="rounded px-1 py-0.5 text-[0.88em] font-mono"
          style={{
            backgroundColor: 'var(--bg-elevated)',
            color: 'var(--accent-amber)',
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function CodeBlock({ lang, code }: { lang: string; code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div
      className="my-3 overflow-hidden rounded-md border"
      style={{
        borderColor: 'var(--border-subtle)',
        backgroundColor: '#0d1117',
      }}
    >
      <div className="flex items-center justify-between border-b border-slate-800 px-3 py-1.5 text-xs font-mono text-slate-400">
        <span>{lang || 'code'}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-slate-300 hover:bg-slate-800"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>
      <pre className="overflow-x-auto p-3 text-xs leading-relaxed text-slate-200 font-mono">
        <code>{code}</code>
      </pre>
    </div>
  );
}

export function MarkdownView({ content }: { content: string }) {
  const blocks: React.ReactNode[] = [];
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Fenced code block
    if (line.trim().startsWith('```')) {
      const lang = line.trim().slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      blocks.push(<CodeBlock key={`code-${i}`} lang={lang} code={codeLines.join('\n')} />);
      i++;
      continue;
    }

    // Display math block $$...$$
    if (line.trim().startsWith('$$')) {
      const mathContent = line.trim().replace(/^\$\$|\$\$$/g, '');
      blocks.push(
        <div
          key={`math-${i}`}
          className="my-2.5 overflow-x-auto rounded-md border px-3 py-2 font-mono text-xs"
          style={{
            borderColor: 'var(--border-subtle)',
            backgroundColor: 'var(--bg-elevated)',
            color: 'var(--accent-amber)',
          }}
        >
          {mathContent}
        </div>
      );
      i++;
      continue;
    }

    // Markdown table
    if (line.trim().startsWith('|') && i + 1 < lines.length && lines[i + 1].includes('---')) {
      const headers = line
        .split('|')
        .map((c) => c.trim())
        .filter(Boolean);
      i += 2; // skip separator
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(
          lines[i]
            .split('|')
            .map((c) => c.trim())
            .filter(Boolean)
        );
        i++;
      }
      blocks.push(
        <div
          key={`tbl-${i}`}
          className="my-3 overflow-x-auto rounded-md border"
          style={{ borderColor: 'var(--border-subtle)' }}
        >
          <table className="w-full text-left text-xs">
            <thead style={{ backgroundColor: 'var(--bg-elevated)' }}>
              <tr>
                {headers.map((h, hi) => (
                  <th
                    key={hi}
                    className="border-b px-3 py-2 font-mono font-semibold"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, ri) => (
                <tr
                  key={ri}
                  className="border-b last:border-b-0"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  {row.map((cell, ci) => (
                    <td key={ci} className="px-3 py-1.5 font-mono" style={{ color: 'var(--text-secondary)' }}>
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Headings
    if (line.startsWith('### ')) {
      blocks.push(
        <h4
          key={`h4-${i}`}
          className="mt-4 mb-1.5 text-sm font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {renderInline(line.slice(4))}
        </h4>
      );
      i++;
      continue;
    }
    if (line.startsWith('## ')) {
      blocks.push(
        <h3
          key={`h3-${i}`}
          className="mt-4 mb-2 text-base font-semibold tracking-tight"
          style={{ color: 'var(--text-primary)' }}
        >
          {renderInline(line.slice(3))}
        </h3>
      );
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      blocks.push(
        <blockquote
          key={`bq-${i}`}
          className="my-2.5 border-l-2 pl-3 text-xs leading-relaxed"
          style={{
            borderColor: 'var(--accent-amber)',
            color: 'var(--text-secondary)',
          }}
        >
          {renderInline(line.slice(2))}
        </blockquote>
      );
      i++;
      continue;
    }

    // Unordered or ordered list
    if (/^(\s*[-*]|\s*\d+\.)\s+/.test(line)) {
      const isOrdered = /^\s*\d+\./.test(line);
      const items: string[] = [];
      while (i < lines.length && /^(\s*[-*]|\s*\d+\.)\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^(\s*[-*]|\s*\d+\.)\s+/, ''));
        i++;
      }
      const ListTag = isOrdered ? 'ol' : 'ul';
      blocks.push(
        <ListTag
          key={`list-${i}`}
          className={`my-2 space-y-1 pl-5 text-sm leading-relaxed ${
            isOrdered ? 'list-decimal' : 'list-disc'
          }`}
          style={{ color: 'var(--text-secondary)' }}
        >
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item)}</li>
          ))}
        </ListTag>
      );
      continue;
    }

    // Blank line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Paragraph
    blocks.push(
      <p
        key={`p-${i}`}
        className="my-2 text-sm leading-relaxed"
        style={{ color: 'var(--text-secondary)' }}
      >
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-1">{blocks}</div>;
}

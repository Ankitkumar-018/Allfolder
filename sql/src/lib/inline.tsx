import { Fragment, type ReactNode } from 'react';

/**
 * Tiny, safe inline markup renderer for curriculum text: `code` and **bold**.
 * It builds React nodes (never HTML strings), so content can never inject markup.
 */
export function Inline({ text }: { text: string }) {
  return <>{renderInline(text)}</>;
}

export function renderInline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  const pattern = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*\s][^*]*\*)/g;
  let last = 0;
  let key = 0;
  for (const m of text.matchAll(pattern)) {
    const index = m.index ?? 0;
    if (index > last) out.push(<Fragment key={key++}>{text.slice(last, index)}</Fragment>);
    const token = m[0];
    if (token.startsWith('`')) {
      out.push(
        <code key={key++} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.85em] text-indigo-700 dark:bg-ink-700 dark:text-indigo-300">
          {token.slice(1, -1)}
        </code>,
      );
    } else if (token.startsWith('**')) {
      out.push(<strong key={key++} className="font-semibold text-slate-900 dark:text-slate-100">{token.slice(2, -2)}</strong>);
    } else {
      out.push(<em key={key++}>{token.slice(1, -1)}</em>);
    }
    last = index + token.length;
  }
  if (last < text.length) out.push(<Fragment key={key++}>{text.slice(last)}</Fragment>);
  return out;
}

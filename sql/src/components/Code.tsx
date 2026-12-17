import { useMemo, useState, type ReactNode } from 'react';
import { sql, SQLite } from '@codemirror/lang-sql';
import { classHighlighter, highlightTree } from '@lezer/highlight';
import { Check, Copy } from 'lucide-react';
import { copyText } from '@/lib/download';

const sqlLanguage = sql({ dialect: SQLite }).language;

interface Piece {
  text: string;
  className?: string;
}

export function highlightSql(code: string): Piece[] {
  const pieces: Piece[] = [];
  let pos = 0;
  try {
    const tree = sqlLanguage.parser.parse(code);
    highlightTree(tree, classHighlighter, (from, to, classes) => {
      if (from > pos) pieces.push({ text: code.slice(pos, from) });
      pieces.push({ text: code.slice(from, to), className: classes });
      pos = to;
    });
  } catch {
    /* fall through: render plain text */
  }
  if (pos < code.length) pieces.push({ text: code.slice(pos) });
  return pieces;
}

/** Syntax-highlighted, read-only SQL. */
export function Code({ code, className = '' }: { code: string; className?: string; lang?: 'sql' }) {
  const pieces = useMemo(() => highlightSql(code), [code]);
  return (
    <pre className={`overflow-x-auto font-mono text-[13px] leading-relaxed text-slate-800 dark:text-slate-200 ${className}`}>
      <code>
        {pieces.map((p, i) => (p.className ? <span key={i} className={p.className}>{p.text}</span> : p.text))}
      </code>
    </pre>
  );
}

export function CodeBlock({ code, label, actions, lang = 'sql' }: { code: string; label?: string; actions?: ReactNode; lang?: 'sql' }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    if (await copyText(code)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };
  return (
    <figure className="overflow-hidden rounded-lg border border-slate-200 bg-slate-50 dark:border-ink-700 dark:bg-ink-950">
      <figcaption className="flex items-center gap-2 border-b border-slate-200 bg-slate-100/70 px-3 py-1.5 text-xs text-slate-500 dark:border-ink-700 dark:bg-ink-850 dark:text-slate-400">
        <span className="font-medium">{label ?? 'SQL'}</span>
        <span className="ml-auto flex items-center gap-1">
          {actions}
          <button type="button" onClick={copy} className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 hover:bg-slate-200 dark:hover:bg-ink-700" aria-label="Copy code">
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />} {copied ? 'Copied' : 'Copy'}
          </button>
        </span>
      </figcaption>
      <Code code={code} lang={lang} className="px-3 py-2.5" />
    </figure>
  );
}

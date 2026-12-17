import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { BookOpen, ClipboardCheck, CornerDownLeft, Dumbbell, Library, Search, Compass } from 'lucide-react';
import { STEPS } from '@/curriculum';
import { EXERCISES } from '@/exercises';
import { QUIZZES } from '@/quizzes';
import { REFERENCE } from '@/reference/entries';

interface Item {
  id: string;
  label: string;
  hint: string;
  to: string;
  kind: 'Lesson' | 'Practice' | 'Quiz' | 'Reference' | 'Go to';
}

const ICON = { Lesson: BookOpen, Practice: Dumbbell, Quiz: ClipboardCheck, Reference: Library, 'Go to': Compass } as const;

const PAGES: Item[] = [
  { id: 'p-dash', label: 'Dashboard', hint: 'Overview and progress', to: '/', kind: 'Go to' },
  { id: 'p-practice', label: 'Practice library', hint: 'All exercises', to: '/practice', kind: 'Go to' },
  { id: 'p-quizzes', label: 'Quizzes', hint: 'All quizzes', to: '/quizzes', kind: 'Go to' },
  { id: 'p-ref', label: 'SQL reference', hint: 'Syntax and examples', to: '/reference', kind: 'Go to' },
  { id: 'p-play', label: 'SQL Playground', hint: 'Free SQL editor and schema', to: '/explorer', kind: 'Go to' },
  { id: 'p-prog', label: 'My progress', hint: 'Chapters, exercises, quiz scores', to: '/progress', kind: 'Go to' },
];

const ALL: Item[] = [
  ...PAGES,
  ...STEPS.map((s): Item => ({ id: `l-${s.id}`, label: s.id.includes('/') ? s.title : `${s.lessonId} ${s.title}`, hint: `Chapter ${s.chapterLabel}${s.id.includes('/') ? ` · ${s.lessonId} ${s.lessonTitle}` : ''}`, to: s.path, kind: 'Lesson' })),
  ...EXERCISES.map((e): Item => ({ id: `e-${e.id}`, label: e.title, hint: `${e.difficulty} · ${e.topic}`, to: `/practice/${e.id}`, kind: 'Practice' })),
  ...QUIZZES.map((q): Item => ({ id: `q-${q.id}`, label: q.title, hint: `${q.questions.length} questions`, to: `/quizzes/${q.id}`, kind: 'Quiz' })),
  ...REFERENCE.map((r): Item => ({ id: `r-${r.id}`, label: r.title, hint: r.category, to: `/reference#${r.id}`, kind: 'Reference' })),
];

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const hits = terms.length ? ALL.filter((i) => terms.every((t) => `${i.label} ${i.hint} ${i.kind}`.toLowerCase().includes(t))) : PAGES;
    return hits.slice(0, 40);
  }, [q]);

  useEffect(() => {
    if (open) {
      setQ('');
      setActive(0);
      setTimeout(() => input.current?.focus(), 30);
    }
  }, [open]);
  useEffect(() => setActive(0), [q]);

  const go = (item?: Item) => {
    if (!item) return;
    onClose();
    navigate(item.to);
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(results.length - 1, a + 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === 'Enter') { e.preventDefault(); go(results[active]); }
    else if (e.key === 'Escape') onClose();
  };

  useEffect(() => {
    document.getElementById(`cmd-opt-${active}`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/50 p-4 pt-[12vh] backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
          <motion.div role="dialog" aria-modal="true" aria-label="Search the course" initial={{ opacity: 0, y: -12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.98 }} transition={{ type: 'spring', stiffness: 420, damping: 32 }} className="w-full max-w-xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-ink-700 dark:bg-ink-850" onKeyDown={onKey}>
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 dark:border-ink-700">
              <Search className="h-4 w-4 text-slate-400" aria-hidden />
              <input ref={input} autoFocus value={q} onChange={(e) => setQ(e.target.value)} role="combobox" aria-expanded aria-controls="cmd-list" aria-activedescendant={`cmd-opt-${active}`} placeholder="Search lessons, exercises, quizzes, reference…" className="h-12 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400" />
              <kbd className="rounded border border-slate-200 px-1.5 text-[10px] text-slate-400 dark:border-ink-700">Esc</kbd>
            </div>
            <ul id="cmd-list" role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
              {results.length === 0 && <li className="px-3 py-8 text-center text-sm text-slate-500">Nothing matches “{q}”.</li>}
              {results.map((r, i) => {
                const Icon = ICON[r.kind];
                return (
                  <li key={r.id} id={`cmd-opt-${i}`} role="option" aria-selected={i === active} onMouseMove={() => setActive(i)} onClick={() => go(r)} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm ${i === active ? 'bg-indigo-50 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100' : 'text-slate-700 dark:text-slate-300'}`}>
                    <Icon className="h-4 w-4 shrink-0 text-indigo-500" aria-hidden />
                    <span className="min-w-0 flex-1 truncate font-medium">{r.label}</span>
                    <span className="hidden truncate text-xs text-slate-400 sm:block">{r.hint}</span>
                    <span className="rounded bg-slate-100 px-1.5 text-[10px] uppercase tracking-wide text-slate-500 dark:bg-ink-700">{r.kind}</span>
                    {i === active && <CornerDownLeft className="h-3.5 w-3.5 text-indigo-400" aria-hidden />}
                  </li>
                );
              })}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

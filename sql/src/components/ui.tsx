import { createContext, useCallback, useContext, useEffect, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info, Lightbulb, X, Database } from 'lucide-react';
import type { CalloutKind } from '@/curriculum/types';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-indigo-600 text-white hover:bg-indigo-700 focus-visible:outline-indigo-600 disabled:bg-indigo-300 dark:disabled:bg-indigo-900/60',
  secondary: 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-ink-700 dark:bg-ink-800 dark:text-slate-200 dark:hover:bg-ink-700',
  ghost: 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-ink-800',
  danger: 'bg-rose-600 text-white hover:bg-rose-700 focus-visible:outline-rose-600',
};

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: 'sm' | 'md';
}

export function Button({ variant = 'secondary', size = 'md', className = '', type = 'button', ...rest }: BtnProps) {
  return (
    <button
      type={type}
      {...rest}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg font-medium transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-60 ${size === 'sm' ? 'px-2.5 py-1.5 text-xs' : 'px-3.5 py-2 text-sm'} ${VARIANTS[variant]} ${className}`}
    />
  );
}

/** Compact icon-only button with an accessible name and a tooltip (used in the editor toolbar). */
export function IconButton({ label, children, className = '', type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button
      type={type}
      aria-label={label}
      title={rest.title ?? label}
      {...rest}
      className={`inline-grid h-8 w-8 place-items-center rounded-lg text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500 disabled:cursor-not-allowed disabled:opacity-40 dark:text-slate-300 dark:hover:bg-ink-800 dark:hover:text-white ${className}`}
    >
      {children}
    </button>
  );
}

export function ProgressBar({ percent, label, className = '' }: { percent: number; label?: string; className?: string }) {
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      aria-label={label ?? 'Progress'}
      className={`h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-ink-700 ${className}`}
    >
      <div className="h-full rounded-full bg-indigo-600 transition-[width] duration-300 dark:bg-indigo-400" style={{ width: `${percent}%` }} />
    </div>
  );
}

const CALLOUTS: Record<CalloutKind, { icon: ReactNode; style: string; label: string }> = {
  tip: { icon: <Lightbulb className="h-4 w-4" />, label: 'Tip', style: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200' },
  warning: { icon: <AlertTriangle className="h-4 w-4" />, label: 'Watch out', style: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200' },
  dialect: { icon: <Database className="h-4 w-4" />, label: 'SQLite dialect note', style: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-900 dark:bg-sky-950/40 dark:text-sky-200' },
  note: { icon: <Info className="h-4 w-4" />, label: 'Note', style: 'border-indigo-200 bg-indigo-50 text-indigo-900 dark:border-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200' },
};

export function Callout({ kind, children }: { kind: CalloutKind; children: ReactNode }) {
  const c = CALLOUTS[kind];
  return (
    <aside className={`flex gap-3 rounded-lg border p-3 text-sm leading-relaxed ${c.style}`}>
      <span className="mt-0.5 shrink-0" aria-hidden>{c.icon}</span>
      <div>
        <p className="mb-0.5 text-xs font-semibold uppercase tracking-wide opacity-80">{c.label}</p>
        {children}
      </div>
    </aside>
  );
}

export function DifficultyBadge({ difficulty }: { difficulty: 'Beginner' | 'Intermediate' | 'Advanced' }) {
  const style = {
    Beginner: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
    Intermediate: 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300',
    Advanced: 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
  }[difficulty];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style}`}>{difficulty}</span>;
}

export function Spinner({ label = 'Loading' }: { label?: string }) {
  return (
    <div role="status" className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-indigo-600 dark:border-ink-700 dark:border-t-indigo-400" />
      {label}…
    </div>
  );
}

export function EmptyState({ icon, title, children }: { icon?: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-10 text-center">
      {icon && <div className="text-slate-300 dark:text-ink-700" aria-hidden>{icon}</div>}
      <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{title}</p>
      {children && <div className="max-w-sm text-sm text-slate-500 dark:text-slate-400">{children}</div>}
    </div>
  );
}

// ───────────── Confirm dialog (promise based) ─────────────

interface ConfirmOptions {
  title: string;
  message: string;
  confirmLabel?: string;
  danger?: boolean;
}

const ConfirmCtx = createContext<((o: ConfirmOptions) => Promise<boolean>) | null>(null);

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<(ConfirmOptions & { resolve: (v: boolean) => void }) | null>(null);
  const confirm = useCallback((o: ConfirmOptions) => new Promise<boolean>((resolve) => setState({ ...o, resolve })), []);
  const close = (v: boolean) => {
    state?.resolve(v);
    setState(null);
  };
  return (
    <ConfirmCtx.Provider value={confirm}>
      {children}
      {state && <ConfirmDialog {...state} onClose={close} />}
    </ConfirmCtx.Provider>
  );
}

function ConfirmDialog({ title, message, confirmLabel = 'Continue', danger, onClose }: ConfirmOptions & { onClose: (v: boolean) => void }) {
  const confirmRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    confirmRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose(false)}>
      <div role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-msg" className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-xl dark:border-ink-700 dark:bg-ink-850">
        <h2 id="confirm-title" className="text-base font-semibold text-slate-900 dark:text-slate-100">{title}</h2>
        <p id="confirm-msg" className="mt-2 text-sm text-slate-600 dark:text-slate-300">{message}</p>
        <div className="mt-5 flex justify-end gap-2">
          <Button onClick={() => onClose(false)}>Cancel</Button>
          <Button variant={danger ? 'danger' : 'primary'} onClick={() => onClose(true)} autoFocus>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmCtx);
  if (!ctx) throw new Error('useConfirm must be used inside <ConfirmProvider>');
  return ctx;
}

// ───────────── Toast ─────────────

export function useToast(): [string | null, (message: string) => void] {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number | undefined>(undefined);
  const show = useCallback((m: string) => {
    setMessage(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(null), 2200);
  }, []);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  return [message, show];
}

export function Toast({ message }: { message: string | null }) {
  return (
    <div aria-live="polite" role="status" className="pointer-events-none absolute bottom-3 left-1/2 z-20 -translate-x-1/2">
      {message && (
        <span className="flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-medium text-white shadow-lg dark:bg-slate-100 dark:text-slate-900">
          <CheckCircle2 className="h-3.5 w-3.5" /> {message}
        </span>
      )}
    </div>
  );
}

export function CloseButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-ink-700">
      <X className="h-4 w-4" />
    </button>
  );
}

const COLORS = {
  slate: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300',
  brand: 'bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300',
  emerald: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300',
  amber: 'bg-amber-50 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300',
  rose: 'bg-rose-50 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300',
};

export function Badge({ children, color = 'slate' }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ${COLORS[color]}`}>
      {children}
    </span>
  );
}

export const PRIORITY_COLORS = { LOW: 'slate', MEDIUM: 'brand', HIGH: 'amber', URGENT: 'rose' };
export const STATUS_COLORS = {
  TODO: 'slate', IN_PROGRESS: 'brand', COMPLETED: 'emerald', CANCELLED: 'slate', OVERDUE: 'rose',
  NOT_STARTED: 'slate', PARTIALLY_COMPLETED: 'amber', NEEDS_REVISION: 'rose',
  ACTIVE: 'brand', PAUSED: 'amber', ARCHIVED: 'slate',
};

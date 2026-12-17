import { useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Sparkles, Trophy, X } from 'lucide-react';
import { useProgress, type Reward } from '@/progress/ProgressContext';

function RewardCard({ reward, onDone }: { reward: Reward; onDone: () => void }) {
  // XP pops disappear quickly; levels and badges stay a little longer.
  useEffect(() => {
    const id = window.setTimeout(onDone, reward.kind === 'xp' ? 2200 : 5200);
    return () => window.clearTimeout(id);
  }, [reward, onDone]);

  if (reward.kind === 'xp') {
    return (
      <motion.div layout initial={{ opacity: 0, y: 18, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10, scale: 0.9 }} transition={{ type: 'spring', stiffness: 420, damping: 28 }}
        className="flex items-center gap-1.5 self-end rounded-full border border-indigo-300/60 bg-white/90 px-3.5 py-1.5 text-sm font-semibold text-indigo-700 shadow-soft backdrop-blur dark:border-indigo-400/30 dark:bg-ink-850/95 dark:text-indigo-200">
        <Sparkles className="h-4 w-4 text-amber-500" aria-hidden /> +{reward.amount} XP
      </motion.div>
    );
  }
  const badge = reward.kind === 'badge';
  return (
    <motion.div layout role="status" initial={{ opacity: 0, x: 60, scale: 0.9 }} animate={{ opacity: 1, x: 0, scale: 1 }} exit={{ opacity: 0, x: 60 }} transition={{ type: 'spring', stiffness: 340, damping: 26 }}
      className="relative flex w-80 items-center gap-3 overflow-hidden rounded-2xl border border-amber-300/50 bg-white/95 p-3.5 pr-9 shadow-glow backdrop-blur dark:border-amber-300/25 dark:bg-ink-850/95">
      <span className="shimmer-bar pointer-events-none absolute inset-0" aria-hidden />
      <span className="relative grid h-12 w-12 shrink-0 animate-pop place-items-center rounded-xl bg-gradient-to-br from-amber-200 to-amber-400 text-2xl shadow-inner dark:from-amber-300/90 dark:to-amber-500/90" aria-hidden>
        {badge ? reward.badge.icon : <Trophy className="h-6 w-6 text-amber-900" />}
      </span>
      <div className="relative min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">{badge ? 'Achievement unlocked' : 'Level up!'}</p>
        <p className="truncate text-sm font-semibold text-slate-900 dark:text-slate-50">{badge ? reward.badge.title : `Level ${reward.level}: ${reward.title}`}</p>
        <p className="line-clamp-2 text-xs text-slate-500 dark:text-slate-400">{badge ? reward.badge.description : 'Keep going, your skills are compounding.'}</p>
      </div>
      <button type="button" onClick={onDone} aria-label="Dismiss" className="absolute right-2 top-2 rounded p-1 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"><X className="h-3.5 w-3.5" /></button>
    </motion.div>
  );
}

/** Floating stack of reward toasts (XP, level-ups, badges) at the bottom right of the screen. */
export function RewardToasts() {
  const { rewards, dismissReward } = useProgress();
  return (
    <div className="pointer-events-none fixed bottom-20 right-4 z-[70] flex flex-col items-end gap-2" aria-live="polite">
      <AnimatePresence initial={false}>
        {rewards.map((r) => (
          <div key={r.id} className="pointer-events-auto flex flex-col">
            <RewardCard reward={r} onDone={() => dismissReward(r.id)} />
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}

import { motion } from 'motion/react';
import { Flame, Lock } from 'lucide-react';
import { ACHIEVEMENTS, isEarned, recentActivity, type Achievement, type LevelInfo, type StreakInfo } from '@/progress/gamification';
import type { ProgressState } from '@/progress/storage';

/** Flame with a streak count. Glows and flickers while today's streak is safe. */
export function StreakChip({ streak, className = '' }: { streak: StreakInfo; className?: string }) {
  const lit = streak.current > 0;
  return (
    <span title={streak.today ? 'You have learned today. Streak safe!' : lit ? 'Learn something today to keep your streak' : 'Finish a page to start a streak'} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${lit ? 'bg-orange-500/12 text-orange-600 dark:bg-orange-400/15 dark:text-orange-300' : 'bg-slate-200/70 text-slate-500 dark:bg-ink-800 dark:text-slate-400'} ${className}`}>
      <Flame className={`h-3.5 w-3.5 ${lit && streak.today ? 'animate-flicker' : ''}`} fill={lit ? 'currentColor' : 'none'} aria-hidden />
      <span data-testid="streak">{streak.current}</span>
      <span className="sr-only">day streak</span>
    </span>
  );
}

/** Level badge with a thin animated XP bar underneath. */
export function XpBar({ info, className = '' }: { info: LevelInfo; className?: string }) {
  return (
    <div className={className} role="img" aria-label={`Level ${info.level}, ${info.xp} XP`}>
      <div className="flex items-baseline justify-between text-xs">
        <span className="font-semibold text-slate-800 dark:text-slate-100">Level {info.level} <span className="font-normal text-slate-500 dark:text-slate-400">· {info.title}</span></span>
        <span className="tabular-nums text-slate-500 dark:text-slate-400">{info.xp - info.floor} / {info.ceiling - info.floor} XP</span>
      </div>
      <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-ink-700">
        <motion.div className="relative h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-400" initial={{ width: 0 }} animate={{ width: `${Math.max(3, info.percent)}%` }} transition={{ type: 'spring', stiffness: 90, damping: 18 }}>
          <span className="shimmer-bar absolute inset-0 rounded-full" aria-hidden />
        </motion.div>
      </div>
    </div>
  );
}

const shade = (n: number) => (n === 0 ? 'bg-slate-200/70 dark:bg-ink-800' : n < 3 ? 'bg-indigo-300 dark:bg-indigo-500/40' : n < 6 ? 'bg-indigo-400 dark:bg-indigo-500/70' : 'bg-indigo-600 dark:bg-indigo-400');

/** GitHub-style activity grid: one cell per day, columns are weeks. */
export function ActivityHeatmap({ state, weeks = 18 }: { state: ProgressState; weeks?: number }) {
  const today = new Date();
  // Pad so the last column ends on today and rows are weekdays (Sunday on top).
  const days = recentActivity(state, weeks * 7 - (6 - today.getDay()));
  const cells = [...Array(days[0].date.getDay()).fill(null), ...days];
  const total = days.reduce((n, d) => n + d.count, 0);
  const active = days.filter((d) => d.count > 0).length;
  return (
    <figure>
      <div className="grid w-max grid-flow-col grid-rows-7 gap-1" role="img" aria-label={`${total} things completed on ${active} of the last ${weeks} weeks' days`}>
        {cells.map((d, i) => d ? (
          <motion.span key={d.key} title={`${d.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}: ${d.count} completed`} initial={{ opacity: 0, scale: 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: Math.min(i * 0.004, 0.5), duration: 0.25 }} className={`h-3 w-3 rounded-[3px] ${shade(d.count)}`} />
        ) : <span key={`pad-${i}`} className="h-3 w-3" />)}
      </div>
      <figcaption className="mt-2 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
        <span>{total} completed on {active} days in the last {weeks} weeks</span>
        <span className="flex items-center gap-1">Less {[0, 1, 3, 6].map((n) => <span key={n} className={`h-2.5 w-2.5 rounded-[3px] ${shade(n)}`} />)} More</span>
      </figcaption>
    </figure>
  );
}

/** All achievements: earned ones glow, locked ones show how far along you are. */
export function BadgeGrid({ state }: { state: ProgressState }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3" aria-label="Achievements">
      {ACHIEVEMENTS.map((a, i) => <BadgeCard key={a.id} a={a} state={state} index={i} />)}
    </ul>
  );
}

function BadgeCard({ a, state, index }: { a: Achievement; state: ProgressState; index: number }) {
  const { done, total } = a.check(state);
  const earned = isEarned(a, state);
  return (
    <motion.li initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.04 }} whileHover={{ y: -3 }} data-earned={earned}
      className={`flex items-center gap-3 rounded-2xl border p-3.5 ${earned ? 'border-amber-300/60 bg-gradient-to-br from-amber-50 to-white dark:border-amber-300/20 dark:from-amber-300/10 dark:to-ink-850' : 'border-slate-200 bg-white/60 dark:border-ink-700 dark:bg-ink-850/60'}`}>
      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-xl text-2xl ${earned ? 'bg-gradient-to-br from-amber-200 to-amber-400 shadow-inner dark:from-amber-300/90 dark:to-amber-500/90' : 'bg-slate-100 text-slate-400 grayscale dark:bg-ink-800'}`} aria-hidden>
        {earned ? a.icon : <Lock className="h-5 w-5" />}
      </span>
      <div className="min-w-0 flex-1">
        <p className={`text-sm font-semibold ${earned ? 'text-slate-900 dark:text-slate-50' : 'text-slate-600 dark:text-slate-300'}`}>{a.title}</p>
        <p className="text-xs leading-snug text-slate-500 dark:text-slate-400">{a.description}</p>
        {!earned && (
          <div className="mt-1.5 flex items-center gap-2">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-slate-200 dark:bg-ink-700"><div className="h-full rounded-full bg-indigo-400" style={{ width: `${(done / total) * 100}%` }} /></div>
            <span className="text-[10px] tabular-nums text-slate-500">{done}/{total}</span>
          </div>
        )}
      </div>
    </motion.li>
  );
}

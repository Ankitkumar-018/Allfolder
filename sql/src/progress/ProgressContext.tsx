import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Step } from '@/curriculum';
import {
  PROGRESS_KEY, clearProgress, emptyProgress, loadProgress, markStepComplete, recordExerciseAttempt, recordQuizAttempt,
  saveProgress, sanitizeProgress, unmarkStep, visitStep, type ProgressState,
} from './storage';
import { ACHIEVEMENTS, computeXp, earnedAchievements, levelInfo, type Achievement } from './gamification';

export type Reward =
  | { id: number; kind: 'xp'; amount: number }
  | { id: number; kind: 'level'; level: number; title: string }
  | { id: number; kind: 'badge'; badge: Achievement };

interface ProgressApi {
  progress: ProgressState;
  completeStep: (stepId: string) => void;
  uncompleteStep: (stepId: string) => void;
  visit: (step: Step) => void;
  recordExercise: (exerciseId: string, solved: boolean, query: string) => void;
  recordQuiz: (quizId: string, score: { correct: number; total: number; percent: number }) => void;
  resetAll: () => void;
  /** Reward toasts waiting to be shown (XP gained, level up, badge earned). */
  rewards: Reward[];
  dismissReward: (id: number) => void;
}

const Ctx = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress());
  const [rewards, setRewards] = useState<Reward[]>([]);
  const nextId = useRef(1);
  // XP and level as of the previous render; null until the first render has set the baseline silently.
  const last = useRef<{ xp: number; level: number } | null>(null);
  // Badges already shown (or silently recorded) so StrictMode's double effect and re-renders never repeat a toast.
  const announced = useRef(new Set<string>());

  // Persist every change. Writes are tiny, so no debouncing is needed.
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  // Celebrate: XP gained, levels reached and badges earned. The first run only records a baseline, so a returning
  // learner is not greeted with a pile of old rewards.
  useEffect(() => {
    const xp = computeXp(progress);
    const level = levelInfo(xp).level;
    const earned = earnedAchievements(progress);
    const fresh = earned.filter((a) => !progress.badges?.[a.id]);
    const baseline = last.current === null;
    const toAnnounce = fresh.filter((a) => !announced.current.has(a.id));
    for (const a of earned) announced.current.add(a.id);
    const queue: Reward[] = [];
    if (!baseline) {
      if (xp > last.current!.xp) queue.push({ id: nextId.current++, kind: 'xp', amount: xp - last.current!.xp });
      if (level > last.current!.level) queue.push({ id: nextId.current++, kind: 'level', level, title: levelInfo(xp).title });
      for (const badge of toAnnounce) queue.push({ id: nextId.current++, kind: 'badge', badge });
    }
    last.current = { xp, level };
    if (queue.length) {
      setRewards((r) => {
        // Fold XP gains into one chip with a running total instead of stacking many.
        const xpNew = queue.find((q) => q.kind === 'xp');
        const rest = queue.filter((q) => q.kind !== 'xp');
        const prev = r.find((q) => q.kind === 'xp');
        const others = r.filter((q) => q.kind !== 'xp');
        const merged: Reward[] = xpNew && xpNew.kind === 'xp'
          ? [{ id: nextId.current++, kind: 'xp', amount: xpNew.amount + (prev && prev.kind === 'xp' ? prev.amount : 0) }]
          : prev ? [prev] : [];
        return [...others, ...rest, ...merged].slice(-4);
      });
    }
    if (fresh.length) {
      const at = Date.now();
      setProgress((p) => ({ ...p, badges: { ...(p.badges ?? {}), ...Object.fromEntries(fresh.map((a) => [a.id, at])) } }));
    }
  }, [progress]);

  // Keep several open tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key !== PROGRESS_KEY) return;
      try {
        setProgress(e.newValue ? sanitizeProgress(JSON.parse(e.newValue)) : emptyProgress());
      } catch {
        /* ignore malformed data from another tab */
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const completeStep = useCallback((id: string) => setProgress((p) => markStepComplete(p, id)), []);
  const uncompleteStep = useCallback((id: string) => setProgress((p) => unmarkStep(p, id)), []);
  const visit = useCallback((step: Step) => setProgress((p) => visitStep(p, step)), []);
  const recordExercise = useCallback((id: string, solved: boolean, query: string) => setProgress((p) => recordExerciseAttempt(p, id, solved, query)), []);
  const recordQuiz = useCallback((id: string, score: { correct: number; total: number; percent: number }) => setProgress((p) => recordQuizAttempt(p, id, score)), []);
  const resetAll = useCallback(() => {
    clearProgress();
    setProgress(emptyProgress());
    setRewards([]);
    announced.current.clear();
  }, []);
  const dismissReward = useCallback((id: number) => setRewards((r) => r.filter((x) => x.id !== id)), []);

  const value = useMemo<ProgressApi>(
    () => ({ progress, completeStep, uncompleteStep, visit, recordExercise, recordQuiz, resetAll, rewards, dismissReward }),
    [progress, completeStep, uncompleteStep, visit, recordExercise, recordQuiz, resetAll, rewards, dismissReward],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useProgress(): ProgressApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useProgress must be used inside <ProgressProvider>');
  return ctx;
}

export { ACHIEVEMENTS };

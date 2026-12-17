import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, Lightbulb, SquareTerminal, Table2 } from 'lucide-react';
import type { Exercise } from '@/exercises';
import { loadSolution } from '@/grading/grade';
import type { SolutionSpec } from '@/grading/solutions';
import { useProgress } from '@/progress/ProgressContext';
import { Inline } from '@/lib/inline';
import { Code } from './Code';
import { Button, DifficultyBadge } from './ui';

interface Props {
  exercise: Exercise;
  active?: boolean;
  onOpen?: (exercise: Exercise) => void;
  /** Practice page: the problem is always open in the editor, so hide the "solve" button. */
  hideOpen?: boolean;
}

export function ExerciseCard({ exercise, active, onOpen, hideOpen }: Props) {
  const { progress } = useProgress();
  const status = progress.exercises[exercise.id];
  const [hintsShown, setHintsShown] = useState(0);
  const [solution, setSolution] = useState<Pick<SolutionSpec, 'solution' | 'explanation'> | null>(null);
  const [loadingSolution, setLoadingSolution] = useState(false);

  const revealSolution = async () => {
    setLoadingSolution(true);
    try {
      setSolution((await loadSolution(exercise.id)) ?? null);
    } finally {
      setLoadingSolution(false);
    }
  };

  return (
    <article
      className={`rounded-xl border p-4 ${active ? 'border-indigo-400 ring-1 ring-indigo-300 dark:border-indigo-700 dark:ring-indigo-900' : 'border-slate-200 dark:border-ink-700'} bg-white dark:bg-ink-850`}
      id={`ex-${exercise.id}`}
      aria-labelledby={`ex-title-${exercise.id}`}
      data-testid={`exercise-${exercise.id}`}
    >
      <header className="flex flex-wrap items-center gap-2">
        <h4 id={`ex-title-${exercise.id}`} className="text-base font-semibold text-slate-900 dark:text-slate-100">{exercise.title}</h4>
        <DifficultyBadge difficulty={exercise.difficulty} />
        {status?.solved ? (
          <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Solved</span>
        ) : status?.attempts ? (
          <span className="text-xs text-amber-700 dark:text-amber-400">{status.attempts} attempt{status.attempts === 1 ? '' : 's'}</span>
        ) : null}
        {exercise.ladder && <span className="rounded-full border border-indigo-200 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:border-indigo-800 dark:text-indigo-300" title={exercise.ladder.title}>Rung {exercise.ladder.rung} of {exercise.ladder.of} · {exercise.ladder.title}</span>}
      </header>
      <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300"><Inline text={exercise.statement} /></p>
      {exercise.tables.length > 0 && (
        <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-slate-500">
          <Table2 className="h-3.5 w-3.5" aria-hidden /> Dataset:
          {exercise.tables.map((t) => <code key={t} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono dark:bg-ink-700">{t}</code>)}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        {!hideOpen && onOpen && (
          <Button variant="primary" size="sm" onClick={() => onOpen(exercise)}>
            <SquareTerminal className="h-3.5 w-3.5" /> {active ? 'Loaded in editor' : 'Solve in editor'}
          </Button>
        )}
        {hintsShown < exercise.hints.length && (
          <Button size="sm" onClick={() => setHintsShown((n) => n + 1)}>
            <Lightbulb className="h-3.5 w-3.5" /> {hintsShown === 0 ? 'Show hint' : 'Next hint'} ({hintsShown}/{exercise.hints.length})
          </Button>
        )}
        {!solution && (
          <Button size="sm" onClick={revealSolution} disabled={loadingSolution} aria-describedby={`sol-warn-${exercise.id}`}>
            <Eye className="h-3.5 w-3.5" /> Show solution
          </Button>
        )}
      </div>

      {hintsShown > 0 && (
        <ol className="mt-3 space-y-1.5 rounded-lg bg-amber-50 p-3 text-sm text-amber-900 dark:bg-amber-950/30 dark:text-amber-200" aria-label="Hints">
          {exercise.hints.slice(0, hintsShown).map((h, i) => (
            <li key={i}><strong>Hint {i + 1}:</strong> <Inline text={h} /></li>
          ))}
        </ol>
      )}

      {solution ? (
        <div className="mt-3 rounded-lg border border-slate-200 p-3 dark:border-ink-700" data-testid="solution-panel">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Solution</p>
          <Code code={solution.solution} lang="sql" className="mt-1" />
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300"><Inline text={solution.explanation} /></p>
          <p className="mt-2 text-xs text-slate-500">Other queries that return the same result are accepted too. Grading compares results, not text.</p>
          <div className="mt-2 flex gap-2">
            <Button size="sm" variant="ghost" onClick={() => setSolution(null)}>Hide solution</Button>
          </div>
        </div>
      ) : (
        <p id={`sol-warn-${exercise.id}`} className="mt-2 text-xs text-slate-400">Try it yourself first. The solution is only loaded when you ask for it.</p>
      )}
    </article>
  );
}

/** A ladder of exercises from warm-up to challenge: shows which rungs are solved and links to each practice page. */
export function LadderStrip({ rungs, activeId }: { rungs: { exercise: Exercise; path: string }[]; activeId?: string }) {
  const { progress } = useProgress();
  const sorted = [...rungs].sort((a, b) => (a.exercise.ladder?.rung ?? 0) - (b.exercise.ladder?.rung ?? 0));
  const solved = sorted.filter((r) => progress.exercises[r.exercise.id]?.solved).length;
  return (
    <nav aria-label="Problem ladder" className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-white p-3.5 dark:border-indigo-900 dark:from-indigo-950/30 dark:to-ink-850" data-testid="ladder">
      <p className="mb-2.5 flex items-center justify-between text-xs font-semibold uppercase tracking-wide text-indigo-700 dark:text-indigo-300">
        <span>Practice ladder · easy to hard</span>
        <span>{solved}/{sorted.length} solved</span>
      </p>
      <ol className="flex flex-wrap items-center gap-1.5">
        {sorted.map(({ exercise: e, path }, i) => {
          const done = progress.exercises[e.id]?.solved;
          const active = e.id === activeId;
          return (
            <li key={e.id} className="flex items-center gap-1.5">
              <Link to={path} aria-current={active ? 'step' : undefined} className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${done ? 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300' : active ? 'border-indigo-500 bg-indigo-600 text-white' : 'border-slate-300 bg-white text-slate-600 hover:border-indigo-300 dark:border-ink-700 dark:bg-ink-850 dark:text-slate-300'}`}>
                {done ? <CheckCircle2 className="h-3.5 w-3.5" aria-label="Solved" /> : <span className={`grid h-4 w-4 place-items-center rounded-full text-[10px] font-bold ${active ? 'bg-white/25 text-white' : 'bg-slate-200 text-slate-600 dark:bg-ink-700 dark:text-slate-300'}`}>{e.ladder?.rung}</span>}
                {e.ladder?.title}
              </Link>
              {i < sorted.length - 1 && <span className="text-slate-300" aria-hidden>→</span>}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

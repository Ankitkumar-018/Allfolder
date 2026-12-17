import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Search } from 'lucide-react';
import { ALL_CHAPTERS, getChapterOfLesson } from '@/curriculum';
import { EXERCISES, exerciseCourse, getExercise, type Difficulty } from '@/exercises';
import { useProgress } from '@/progress/ProgressContext';
import { attemptedExerciseCount, solvedExerciseCount } from '@/progress/storage';
import { ExerciseCard } from '@/components/ExerciseCard';
import { Workspace } from '@/components/Workspace';
import { Button, DifficultyBadge, EmptyState, ProgressBar } from '@/components/ui';

export function PracticeListPage() {
  const { progress } = useProgress();
  const course: 'All' | 'sql' = 'All';
  const [query, setQuery] = useState('');
  const [difficulty, setDifficulty] = useState<'All' | Difficulty>('All');
  const [chapter, setChapter] = useState<'All' | number>('All');
  const [status, setStatus] = useState<'All' | 'Solved' | 'Unsolved' | 'Attempted'>('All');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return EXERCISES.filter((e) => {
      const ch = getChapterOfLesson(e.lessonId)?.number;
      const p = progress.exercises[e.id];
      if (course !== 'All' && exerciseCourse(e) !== course) return false;
      if (difficulty !== 'All' && e.difficulty !== difficulty) return false;
      if (chapter !== 'All' && ch !== chapter) return false;
      if (status === 'Solved' && !p?.solved) return false;
      if (status === 'Unsolved' && p?.solved) return false;
      if (status === 'Attempted' && !(p && p.attempts > 0 && !p.solved)) return false;
      if (q && !`${e.title} ${e.topic} ${e.statement}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [query, course, difficulty, chapter, status, progress]);

  const solved = solvedExerciseCount(progress);
  const attempted = attemptedExerciseCount(progress);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Practice SQL</h1>
      <p className="mt-1 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
        {EXERCISES.length} problems with automatic grading. Your query runs on the problem’s dataset and is checked by its result or by the resulting database state, so any correct query passes.
      </p>
      <div className="mt-4 max-w-md">
        <ProgressBar percent={Math.round((solved / EXERCISES.length) * 100)} label="Exercises solved" />
        <p className="mt-1 text-xs text-slate-500">{solved} solved · {attempted} attempted · {EXERCISES.length} total</p>
      </div>

      <form role="search" aria-label="Filter exercises" className="mt-6 flex flex-wrap items-end gap-3" onSubmit={(e) => e.preventDefault()}>
        <label className="relative block min-w-[14rem] flex-1">
          <span className="sr-only">Search exercises</span>
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search problems…" className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-9 pr-3 text-sm dark:border-ink-700 dark:bg-ink-850" />
        </label>
        <Select label="Difficulty" value={difficulty} onChange={(v) => setDifficulty(v as typeof difficulty)} options={['All', 'Beginner', 'Intermediate', 'Advanced']} />
        <Select label="Chapter" value={String(chapter)} onChange={(v) => setChapter(v === 'All' ? 'All' : Number(v))} options={['All', ...ALL_CHAPTERS.filter((c) => course === 'All' || c.courseId === course).map((c) => String(c.number))]} labels={(v) => { if (v === 'All') return 'All chapters'; const c = ALL_CHAPTERS.find((x) => x.number === Number(v))!; return `${c.label}. ${c.title}`; }} />
        <Select label="Status" value={status} onChange={(v) => setStatus(v as typeof status)} options={['All', 'Solved', 'Unsolved', 'Attempted']} />
      </form>

      {list.length === 0 ? (
        <EmptyState title="No problems match your filters">Try clearing the search or choosing a different difficulty.</EmptyState>
      ) : (
        <ul className="mt-5 grid gap-3 md:grid-cols-2" aria-label="Exercises">
          {list.map((e) => {
            const p = progress.exercises[e.id];
            return (
              <li key={e.id}>
                <Link to={`/practice/${e.id}`} className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-300 dark:border-ink-700 dark:bg-ink-850 dark:hover:border-indigo-700">
                  <span className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">{e.title}</span>
                    <DifficultyBadge difficulty={e.difficulty} />
                    {p?.solved && <span className="ml-auto flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="h-4 w-4" aria-hidden /> Solved</span>}
                    {!p?.solved && p?.attempts ? <span className="ml-auto text-xs text-amber-700 dark:text-amber-400">{p.attempts} attempt{p.attempts === 1 ? '' : 's'}</span> : null}
                  </span>
                  <span className="mt-1 text-xs text-slate-500">Lesson {e.lessonId} · {e.topic} · <span className="font-mono">{e.id}</span></span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

function Select({ label, value, onChange, options, labels }: { label: string; value: string; onChange: (v: string) => void; options: string[]; labels?: (v: string) => string }) {
  return (
    <label className="block text-xs font-medium text-slate-500">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} className="mt-1 block rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 dark:border-ink-700 dark:bg-ink-850 dark:text-slate-200">
        {options.map((o) => <option key={o} value={o}>{labels ? labels(o) : o}</option>)}
      </select>
    </label>
  );
}

export function PracticePage() {
  const { exerciseId = '' } = useParams();
  const exercise = getExercise(exerciseId);
  const navigate = useNavigate();
  const index = EXERCISES.findIndex((e) => e.id === exerciseId);

  if (!exercise) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center" role="alert">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Exercise not found</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-300">There is no exercise “{exerciseId}”.</p>
        <Link to="/practice" className="mt-4 inline-block text-indigo-700 hover:underline dark:text-indigo-300">Browse all exercises</Link>
      </div>
    );
  }
  const prev = EXERCISES[index - 1];
  const next = EXERCISES[index + 1];

  return (
    <div className="flex h-full flex-col lg:flex-row" data-testid="practice-layout">
      <div className="min-h-0 overflow-y-auto border-b border-slate-200 bg-slate-50 p-4 lg:w-[42%] lg:max-w-xl lg:border-b-0 lg:border-r dark:border-ink-700 dark:bg-ink-950">
        <Link to="/practice" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-indigo-700"><ArrowLeft className="h-3.5 w-3.5" /> All problems</Link>
        <p className="mt-2 text-xs text-slate-500">Problem {index + 1} of {EXERCISES.length} · Lesson <Link className="text-indigo-700 hover:underline dark:text-indigo-300" to={`/learn/${exercise.lessonId}`}>{exercise.lessonId}</Link></p>
        <div className="mt-3"><ExerciseCard key={exercise.id} exercise={exercise} active hideOpen /></div>
        <nav aria-label="Exercise navigation" className="mt-4 flex justify-between gap-2">
          <Button disabled={!prev} onClick={() => prev && navigate(`/practice/${prev.id}`)}><ArrowLeft className="h-4 w-4" /> Previous</Button>
          <Button disabled={!next} onClick={() => next && navigate(`/practice/${next.id}`)}>Next <ArrowRight className="h-4 w-4" /></Button>
        </nav>
      </div>
      <div className="min-h-[34rem] min-w-0 flex-1 lg:min-h-0">
        <Workspace
          key={exercise.id}
          initialQuery={exercise.starter}
          exercise={exercise}
          draftKey={`ex.${exercise.id}`}
          solvedActions={next ? <Button size="sm" variant="primary" onClick={() => navigate(`/practice/${next.id}`)}>Next problem <ArrowRight className="h-3.5 w-3.5" /></Button> : undefined}
        />
      </div>
    </div>
  );
}

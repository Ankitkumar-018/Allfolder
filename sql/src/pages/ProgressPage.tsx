import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { CheckCircle2, Flame, Sparkles, Trash2, Trophy } from 'lucide-react';
import { COURSES, STEP_MAP, courseLessons } from '@/curriculum';
import { EXERCISES, exerciseCourse, getExercise } from '@/exercises';
import { QUIZZES } from '@/quizzes';
import { useProgress } from '@/progress/ProgressContext';
import { attemptedExerciseCount, chapterProgress, completedLessonCount, continueStep, overallProgress, solvedExerciseCount } from '@/progress/storage';
import { Button, ProgressBar, useConfirm } from '@/components/ui';
import { ACHIEVEMENTS, computeXp, earnedAchievements, levelInfo, streakInfo } from '@/progress/gamification';
import { ActivityHeatmap, BadgeGrid, XpBar } from '@/components/journey';

export function ProgressPage() {
  const { progress, resetAll } = useProgress();
  const confirm = useConfirm();
  const next = continueStep(progress);
  const attempts = QUIZZES.flatMap((q) => (progress.quizzes[q.id]?.attempts ?? []).map((a) => ({ quiz: q, ...a }))).sort((a, b) => b.at - a.at).slice(0, 15);
  const attemptedEx = EXERCISES.filter((e) => progress.exercises[e.id]?.attempts);
  const current = progress.current ? STEP_MAP[progress.current.stepId] : undefined;
  const xp = useMemo(() => levelInfo(computeXp(progress)), [progress]);
  const streak = useMemo(() => streakInfo(progress), [progress]);
  const earned = earnedAchievements(progress).length;

  const reset = async () => {
    if (await confirm({ title: 'Erase all progress?', message: 'Completed lessons, exercise results and quiz scores stored in this browser will be deleted. This cannot be undone.', confirmLabel: 'Erase progress', danger: true })) resetAll();
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">Your progress</h1>
        <Link to={next.path} className="ml-auto"><Button variant="primary">Continue Learning</Button></Link>
      </div>
      <p className="mt-1 text-sm text-slate-500">Saved in this browser. No account needed.</p>

      <section aria-label="Your journey" className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="hero-glow rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-ink-700 dark:bg-ink-850">
          <div className="flex items-center gap-4">
            <motion.span initial={{ scale: 0.5, rotate: -20 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 14 }} className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 text-2xl font-extrabold text-white shadow-lg shadow-indigo-500/30" data-testid="level">{xp.level}</motion.span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Level {xp.level}</p>
              <p className="truncate text-xl font-bold text-slate-900 dark:text-slate-50">{xp.title}</p>
              <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500"><Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden /> {xp.xp} XP total</p>
            </div>
          </div>
          <XpBar info={xp} className="mt-4" />
          <p className="mt-2 text-xs text-slate-500">{xp.ceiling - xp.xp} XP to level {xp.level + 1}. Pages give 10 XP, practice problems 20 to 50 and passed quizzes 40.</p>
        </motion.div>
        <div className="grid grid-cols-2 gap-4">
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.08 }} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-ink-700 dark:bg-ink-850">
            <Flame className={`h-6 w-6 ${streak.current ? 'animate-flicker text-orange-500' : 'text-slate-400'}`} fill={streak.current ? 'currentColor' : 'none'} aria-hidden />
            <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-50">{streak.current}<span className="ml-1 text-sm font-medium text-slate-500">days</span></p>
            <p className="text-xs text-slate-500">Current streak · best {streak.best}</p>
            <p className="mt-1 text-xs text-slate-500">{streak.today ? 'Streak is safe today.' : streak.current ? 'Learn today to keep it alive.' : 'Finish a page to begin.'}</p>
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.16 }} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-ink-700 dark:bg-ink-850">
            <Trophy className="h-6 w-6 text-amber-500" aria-hidden />
            <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-slate-50">{earned}<span className="ml-1 text-sm font-medium text-slate-500">/ {ACHIEVEMENTS.length}</span></p>
            <p className="text-xs text-slate-500">Achievements earned</p>
          </motion.div>
        </div>
      </section>

      <section aria-labelledby="activity-h" className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-ink-700 dark:bg-ink-850">
        <h2 id="activity-h" className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">Learning activity</h2>
        <ActivityHeatmap state={progress} />
      </section>

      <section aria-labelledby="badges-h" className="mt-8">
        <h2 id="badges-h" className="mb-3 text-lg font-semibold text-slate-900 dark:text-slate-50">Achievements</h2>
        <BadgeGrid state={progress} />
      </section>

      {COURSES.map((course) => {
        const ov = overallProgress(progress, course.id);
        const exCount = EXERCISES.filter((e) => exerciseCourse(e) === course.id).length;
        return (
          <div key={course.id} className="mt-8" data-testid={`progress-${course.id}`}>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50">{course.title}</h2>
            <section className="mt-3 grid gap-4 sm:grid-cols-3" aria-label={`${course.title} summary`}>
              <Stat label="Overall" value={`${ov.percent}%`} sub={`${ov.done}/${ov.total} pages`} />
              <Stat label="Lessons completed" value={`${completedLessonCount(progress, course.id)}/${courseLessons(course.id).length}`} />
              <Stat label="Exercises solved" value={`${solvedExerciseCount(progress, course.id)}/${exCount}`} sub={`${attemptedExerciseCount(progress, course.id)} attempted`} />
            </section>
            <ul className="mt-3 divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white dark:divide-ink-700 dark:border-ink-700 dark:bg-ink-850" aria-label={`${course.title} chapters`}>
              {course.chapters.map((c) => {
                const cp = chapterProgress(progress, c);
                return (
                  <li key={c.number} className="flex items-center gap-4 p-3">
                    <Link to={`/learn/${c.lessons[0].id}`} className="w-56 shrink-0 truncate text-sm font-medium text-slate-900 hover:text-indigo-700 dark:text-slate-100">{c.label ?? c.number}. {c.title}</Link>
                    <ProgressBar percent={cp.percent} label={`${c.title} progress`} className="flex-1" />
                    <span className="w-20 text-right text-xs text-slate-500">{cp.done}/{cp.total} · {cp.percent}%</span>
                    {cp.percent === 100 && <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label="Chapter complete" />}
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
      <p className="mt-6 text-sm text-slate-500">{current ? <>Current position: lesson {current.lessonId} (Chapter {current.chapterLabel}: {current.lessonTitle}).</> : 'Not started yet.'}</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <section aria-labelledby="ex-h">
          <h2 id="ex-h" className="text-lg font-semibold text-slate-900 dark:text-slate-50">Exercises</h2>
          {attemptedEx.length === 0 ? <p className="mt-2 text-sm text-slate-500">No exercises attempted yet. <Link className="text-indigo-700 hover:underline" to="/practice">Start practising</Link>.</p> : (
            <table className="mt-3 w-full text-sm">
              <caption className="sr-only">Attempted exercises</caption>
              <thead><tr className="text-left text-xs text-slate-500"><th className="py-1 font-medium">Exercise</th><th className="py-1 font-medium">Attempts</th><th className="py-1 font-medium">Status</th></tr></thead>
              <tbody>
                {attemptedEx.map((e) => {
                  const p = progress.exercises[e.id];
                  return (
                    <tr key={e.id} className="border-t border-slate-100 dark:border-ink-700">
                      <td className="py-1.5"><Link className="text-indigo-700 hover:underline dark:text-indigo-300" to={`/practice/${e.id}`}>{getExercise(e.id)?.title}</Link></td>
                      <td className="py-1.5">{p.attempts}</td>
                      <td className="py-1.5">{p.solved ? <span className="text-emerald-700 dark:text-emerald-400">Solved</span> : <span className="text-amber-700 dark:text-amber-400">In progress</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </section>
        <section aria-labelledby="quiz-h">
          <h2 id="quiz-h" className="text-lg font-semibold text-slate-900 dark:text-slate-50">Recent quiz attempts</h2>
          {attempts.length === 0 ? <p className="mt-2 text-sm text-slate-500">No quizzes taken yet. <Link className="text-indigo-700 hover:underline" to="/quizzes">Take a quiz</Link>.</p> : (
            <table className="mt-3 w-full text-sm">
              <caption className="sr-only">Quiz attempts</caption>
              <thead><tr className="text-left text-xs text-slate-500"><th className="py-1 font-medium">Quiz</th><th className="py-1 font-medium">Score</th><th className="py-1 font-medium">When</th></tr></thead>
              <tbody>
                {attempts.map((a, i) => (
                  <tr key={i} className="border-t border-slate-100 dark:border-ink-700">
                    <td className="py-1.5"><Link className="text-indigo-700 hover:underline dark:text-indigo-300" to={`/quizzes/${a.quiz.id}`}>{a.quiz.title}</Link></td>
                    <td className="py-1.5">{a.correct}/{a.total} ({a.percent}%)</td>
                    <td className="py-1.5 text-slate-500">{new Date(a.at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>

      <div className="mt-10 border-t border-slate-200 pt-4 dark:border-ink-700">
        <Button variant="ghost" onClick={reset}><Trash2 className="h-4 w-4" /> Erase all progress</Button>
      </div>
    </div>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-ink-700 dark:bg-ink-850">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-50">{value}</p>
      {sub && <p className="mt-0.5 truncate text-xs text-slate-500">{sub}</p>}
    </div>
  );
}

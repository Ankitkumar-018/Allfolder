import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, BookOpen, CheckCircle2, Dumbbell, Flame, History, ListChecks, PlayCircle, Trophy } from 'lucide-react';
import { COURSES, STEP_MAP, courseOfLessonId, courseLessons, courseSteps, getCourse, stepsOfLesson, type Chapter, type CourseId } from '@/curriculum';
import { EXERCISES, exerciseCourse } from '@/exercises';
import { QUIZZES } from '@/quizzes';
import { useProgress } from '@/progress/ProgressContext';
import { chapterProgress, completedLessonCount, continueStep, isLessonComplete, overallProgress, solvedExerciseCount } from '@/progress/storage';
import { SQL_LEVELS, computeXp, earnedAchievements, levelInfo, levelOfChapter, recentActivity, streakInfo, ACHIEVEMENTS } from '@/progress/gamification';
import { Button, ProgressBar } from '@/components/ui';
import { CountUp, ProgressRing, Reveal } from '@/components/fx';
import { XpBar } from '@/components/journey';

const LEVEL_STYLE = {
  beginner: { pill: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300', dot: 'bg-emerald-500', line: 'from-emerald-400' },
  intermediate: { pill: 'bg-amber-100 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300', dot: 'bg-amber-500', line: 'from-amber-400' },
  advanced: { pill: 'bg-rose-100 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300', dot: 'bg-rose-500', line: 'from-rose-400' },
} as const;

function ChapterCard({ chapter: c, index }: { chapter: Chapter; index: number }) {
  const { progress } = useProgress();
  const cp = chapterProgress(progress, c);
  const firstStep = stepsOfLesson(c.lessons[0].id)[0];
  const complete = cp.percent === 100;
  const lessonsDone = c.lessons.filter((l) => isLessonComplete(progress, l.id)).length;
  return (
    <li>
      <Reveal index={index} className="h-full">
        <Link to={firstStep.path} className={`card-lift group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-white p-5 shadow-soft hover:border-indigo-300 dark:bg-ink-850 dark:hover:border-indigo-500/60 ${complete ? 'border-emerald-300/70 dark:border-emerald-400/30' : 'border-slate-200 dark:border-ink-700'}`} aria-label={`Chapter ${c.label ?? c.number}: ${c.title}, ${cp.percent}% complete`}>
          <span className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-indigo-500/10 opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100" aria-hidden />
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600 dark:text-indigo-300">Chapter {c.label ?? c.number}</span>
            {complete ? <span className="flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="h-4 w-4" aria-hidden /> Complete</span> : <span className="text-xs tabular-nums text-slate-500">{cp.percent}%</span>}
          </div>
          <h3 className="mt-1.5 text-base font-semibold text-slate-900 dark:text-slate-50">{c.title}</h3>
          <p className="mt-1 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-400">{c.description}</p>
          <ProgressBar percent={cp.percent} label={`Chapter ${c.label ?? c.number} progress`} className="mt-4" />
          <p className="mt-2 flex items-center justify-between text-xs text-slate-500">
            <span>{lessonsDone} / {c.lessons.length} lessons</span>
            <span className="inline-flex items-center gap-1 font-medium text-indigo-700 dark:text-indigo-300">{cp.done > 0 && !complete ? 'Continue' : complete ? 'Review' : 'Start'} <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" aria-hidden /></span>
          </p>
        </Link>
      </Reveal>
    </li>
  );
}

export function Dashboard({ courseId = 'sql' }: { courseId?: CourseId }) {
  const { progress } = useProgress();
  const course = getCourse(courseId);
  const lessonCount = courseLessons(courseId).length;
  const steps = courseSteps(courseId);
  const exercises = EXERCISES.filter((e) => exerciseCourse(e) === courseId);
  const courseQuizzes = QUIZZES.filter((q) => courseOfLessonId(q.lessonId) === courseId);
  const overall = overallProgress(progress, courseId);
  const next = continueStep(progress, courseId);
  const lastStep = progress.lastVisited ? STEP_MAP[progress.lastVisited.stepId] : undefined;
  const recent = lastStep?.courseId === courseId ? lastStep : undefined;
  const started = overall.done > 0 || Boolean(recent);
  const lessonsDone = completedLessonCount(progress, courseId);
  const solved = solvedExerciseCount(progress, courseId);
  const quizzesTaken = courseQuizzes.filter((q) => progress.quizzes[q.id]?.attempts.length).length;
  const xp = useMemo(() => levelInfo(computeXp(progress)), [progress]);
  const streak = useMemo(() => streakInfo(progress), [progress]);
  const week = useMemo(() => recentActivity(progress, 7), [progress]);
  const earned = earnedAchievements(progress).length;

  const stats = [
    { label: 'Lessons completed', value: `${lessonsDone} / ${lessonCount}`, icon: CheckCircle2 },
    { label: 'Exercises solved', value: `${solved} / ${exercises.length}`, icon: Dumbbell },
    { label: 'Quizzes taken', value: `${quizzesTaken} / ${courseQuizzes.length}`, icon: Trophy },
    { label: 'Pages completed', value: `${overall.done} / ${steps.length}`, icon: ListChecks },
  ];

  // The SQL course is shown as a path through three levels; the other courses are a flat grid.
  const groups = courseId === 'sql'
    ? SQL_LEVELS.map((l) => ({ level: l, chapters: course.chapters.filter((c) => levelOfChapter(c.label)?.id === l.id) }))
    : [{ level: undefined, chapters: course.chapters }];
  let cardIndex = 0;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {COURSES.length > 1 && <nav aria-label="Courses" className="mb-5 flex flex-wrap gap-2">
        {COURSES.map((c) => (
          <Link key={c.id} to={c.path} aria-current={c.id === courseId ? 'page' : undefined} className={`relative isolate rounded-full border px-4 py-1.5 text-sm font-medium transition ${c.id === courseId ? 'border-transparent text-white' : 'border-slate-300 bg-white/70 text-slate-700 hover:border-indigo-300 dark:border-ink-700 dark:bg-ink-850/70 dark:text-slate-200 dark:hover:border-indigo-500/60'}`}>
            {c.id === courseId && <motion.span layoutId="course-tab" transition={{ type: 'spring', stiffness: 420, damping: 34 }} className="absolute inset-0 -z-10 rounded-full bg-gradient-to-r from-indigo-600 to-violet-600 shadow-md shadow-indigo-500/30" aria-hidden />}
            {c.title}
          </Link>
        ))}
      </nav>}

      <section aria-labelledby="course-title" className="hero-glow relative grid gap-6 overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-soft sm:p-10 lg:grid-cols-[1fr_21rem] dark:border-ink-700 dark:bg-ink-850">
        <span className="pointer-events-none absolute -left-16 top-1/3 h-56 w-56 animate-float rounded-full bg-indigo-500/15 blur-3xl" aria-hidden />
        <span className="pointer-events-none absolute -bottom-20 right-1/3 h-64 w-64 animate-drift rounded-full bg-sky-500/10 blur-3xl dark:bg-teal-400/10" aria-hidden />
        <div className="relative">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 font-medium text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300">{course.level}</span>
            <span className="text-slate-500">{course.chapters.length} chapters · {lessonCount} lessons · {exercises.length} practice problems · {courseQuizzes.length} quizzes</span>
          </p>
          <h1 id="course-title" className="text-gradient mt-3 text-4xl font-extrabold tracking-tight sm:text-5xl">{course.title}</h1>
          <p className="mt-3 max-w-2xl text-[15px] leading-7 text-slate-600 dark:text-slate-300">{course.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to={next.path}>
              <Button variant="primary" className="group px-5 py-2.5 shadow-lg shadow-indigo-500/25"><PlayCircle className="h-4 w-4" /> {started ? 'Continue Learning' : 'Start Learning'} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></Button>
            </Link>
            <a href="#chapters"><Button className="px-5 py-2.5"><BookOpen className="h-4 w-4" /> Browse Course</Button></a>
            <Link to={'/explorer'}><Button className="px-5 py-2.5"><Dumbbell className="h-4 w-4" /> Practice SQL</Button></Link>
          </div>
          {started && <p className="mt-3 text-sm text-slate-500">Next up: <Link className="font-medium text-indigo-700 hover:underline dark:text-indigo-300" to={next.path}>{next.id.includes('/') ? `${next.lessonId} ${next.lessonTitle}: ${next.title}` : `${next.lessonId} ${next.title}`}</Link></p>}
        </div>

        <motion.div initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: 0.15, type: 'spring', stiffness: 200, damping: 22 }} className="relative self-center rounded-2xl border border-white/70 bg-white/70 p-5 shadow-soft backdrop-blur dark:border-ink-700 dark:bg-ink-900/70">
          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">Overall progress</p>
          <div className="mt-3 flex items-center gap-4">
            <ProgressRing percent={overall.percent} size={92} stroke={9}>
              <span className="text-xl font-bold text-slate-900 dark:text-slate-50" data-testid="overall-percent"><CountUp value={overall.percent} suffix="%" /></span>
            </ProgressRing>
            <p className="text-xs leading-5 text-slate-500">{overall.done} of {overall.total} pages completed. Every finished page fills the ring.</p>
          </div>
          <div className="mt-4 border-t border-slate-200 pt-4 dark:border-ink-700">
            <XpBar info={xp} />
            <div className="mt-3 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"><Flame className={`h-4 w-4 ${streak.current ? 'animate-flicker text-orange-500' : 'text-slate-400'}`} fill={streak.current ? 'currentColor' : 'none'} aria-hidden /> {streak.current}-day streak</span>
              <span className="flex gap-1" aria-hidden>{week.map((d) => <span key={d.key} title={d.key} className={`h-2.5 w-2.5 rounded-full ${d.count ? 'bg-indigo-500' : 'bg-slate-200 dark:bg-ink-700'}`} />)}</span>
            </div>
          </div>
          {recent && (
            <div className="mt-4 border-t border-slate-200 pt-3 dark:border-ink-700">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-slate-500"><History className="h-3.5 w-3.5" aria-hidden /> Recently visited</p>
              <Link to={recent.path} className="mt-1 block text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300">{`${recent.lessonId} ${recent.title}`}</Link>
            </div>
          )}
        </motion.div>
      </section>

      <section aria-label="Your stats" className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {stats.map((s, i) => (
          <Reveal key={s.label} index={i}><div className="card-lift rounded-xl border border-slate-200 bg-white p-4 shadow-soft dark:border-ink-700 dark:bg-ink-850">
            <s.icon className="h-5 w-5 text-indigo-600 dark:text-indigo-400" aria-hidden />
            <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-50">{s.value}</p>
            <p className="text-xs text-slate-500">{s.label}</p>
          </div></Reveal>
        ))}
      </section>

      <section id="chapters" aria-labelledby="chapters-h" className="mt-10 scroll-mt-4">
        <div className="flex items-end justify-between">
          <h2 id="chapters-h" className="text-xl font-semibold text-slate-900 dark:text-slate-50">{courseId === 'sql' ? 'Your learning path' : 'Course chapters'}</h2>
          <Link to="/progress" className="text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300">{earned} / {ACHIEVEMENTS.length} achievements →</Link>
        </div>
        {groups.map(({ level, chapters }) => (
          <div key={level?.id ?? 'all'} className="relative mt-6">
            {level && (
              <div className="mb-3 flex items-center gap-3">
                <span className={`h-3 w-3 rounded-full ${LEVEL_STYLE[level.id].dot} ring-4 ring-slate-100 dark:ring-ink-800`} aria-hidden />
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">{level.name}</h3>
                <span className="hidden text-sm text-slate-500 sm:inline">{level.blurb}</span>
                <span className={`h-px flex-1 bg-gradient-to-r ${LEVEL_STYLE[level.id].line} to-transparent opacity-50`} aria-hidden />
              </div>
            )}
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {chapters.map((c) => <ChapterCard key={c.number} chapter={c} index={cardIndex++} />)}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}

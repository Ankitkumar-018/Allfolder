import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle, BookOpen, Check, ChevronDown, ClipboardCheck, Code2, Dumbbell, FileText, Lightbulb, Library, ListChecks, PlayCircle, RotateCcw, Sigma, Sparkles,
} from 'lucide-react';
import { ALL_CHAPTERS, STEP_MAP, getCourse, stepsOfLesson, type Lesson } from '@/curriculum';
import type { ItemKind } from '@/curriculum/types';
import { useProgress } from '@/progress/ProgressContext';
import { chapterProgress, isStepComplete } from '@/progress/storage';
import { levelOfChapter } from '@/progress/gamification';

interface Props {
  currentStepId: string;
  onNavigate?: () => void;
}

const KIND_ICON: Record<ItemKind | 'lesson' | 'recap', typeof FileText> = {
  lesson: FileText, recap: RotateCcw, intro: Sparkles, concept: FileText, syntax: Code2, example: PlayCircle, try: Lightbulb,
  mistakes: AlertTriangle, practice: Dumbbell, quiz: ClipboardCheck, summary: ListChecks, revision: Sigma,
};

/** Small circular progress indicator: dashed when partly done, solid with a tick when complete. */
function Ring({ done, total, size = 20 }: { done: number; total: number; size?: number }) {
  const r = (size - 3) / 2;
  const c = 2 * Math.PI * r;
  const complete = total > 0 && done >= total;
  const frac = total === 0 ? 0 : done / total;
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} aria-hidden>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={2} className={complete ? 'stroke-emerald-500' : 'stroke-slate-200 dark:stroke-ink-700'} strokeDasharray={complete || frac === 0 ? undefined : '2 2'} />
        {!complete && frac > 0 && <circle cx={size / 2} cy={size / 2} r={r} fill="none" strokeWidth={2.5} strokeLinecap="round" className="stroke-indigo-500" strokeDasharray={c} strokeDashoffset={c * (1 - frac)} />}
      </svg>
      {complete && <Check className="absolute h-3 w-3 text-emerald-600" strokeWidth={3} />}
    </span>
  );
}

export function Sidebar({ currentStepId, onNavigate }: Props) {
  const { progress } = useProgress();
  const currentStep = STEP_MAP[currentStepId];
  const course = getCourse(currentStep?.courseId ?? 'sql');
  const currentLessonId = currentStep?.lessonId ?? currentStepId.split('/')[0];
  const currentChapter = ALL_CHAPTERS.find((c) => c.lessons.some((l) => l.id === currentLessonId))?.number ?? 1;
  const [openChapters, setOpenChapters] = useState<Set<number>>(new Set([currentChapter]));
  const [openLessons, setOpenLessons] = useState<Set<string>>(new Set([currentLessonId]));
  const activeRef = useRef<HTMLAnchorElement>(null);

  // Keep the current chapter / lesson expanded and scrolled into view when the student moves on.
  useEffect(() => {
    setOpenChapters((s) => (s.has(currentChapter) ? s : new Set(s).add(currentChapter)));
    setOpenLessons((s) => (s.has(currentLessonId) ? s : new Set(s).add(currentLessonId)));
  }, [currentChapter, currentLessonId]);
  useEffect(() => {
    activeRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [currentStepId]);

  const toggle = <T,>(set: Set<T>, v: T) => {
    const next = new Set(set);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    return next;
  };

  return (
    <nav aria-label="Course contents" className="flex h-full min-h-0 flex-col bg-white dark:bg-ink-900">
      <div className="flex items-center gap-2.5 border-b border-slate-200 px-4 py-3.5 dark:border-ink-700">
        <span className="grid h-7 w-7 place-items-center rounded-lg bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"><BookOpen className="h-4 w-4" aria-hidden /></span>
        <h2 className="text-sm font-semibold leading-tight text-slate-900 dark:text-slate-100">{course.title}</h2>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto py-1">
        {course.chapters.map((chapter, ci) => {
          const open = openChapters.has(chapter.number);
          const cp = chapterProgress(progress, chapter);
          const level = course.id === 'sql' ? levelOfChapter(chapter.label) : undefined;
          const startsLevel = level && levelOfChapter(course.chapters[ci - 1]?.label)?.id !== level.id;
          return (
            <section key={chapter.number} aria-label={`Chapter ${chapter.number}`} className="border-b border-slate-100 dark:border-ink-800">
              {startsLevel && level && (
                <p className="flex items-center gap-2 bg-slate-50/80 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500 dark:bg-ink-850/80 dark:text-slate-400">
                  <span className={`h-1.5 w-1.5 rounded-full ${level.id === 'beginner' ? 'bg-emerald-500' : level.id === 'intermediate' ? 'bg-amber-500' : 'bg-rose-500'}`} aria-hidden /> {level.name}
                </p>
              )}
              <h3 className="m-0">
                <button type="button" onClick={() => setOpenChapters((s) => toggle(s, chapter.number))} aria-expanded={open} className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-ink-800">
                  <Ring done={cp.done} total={cp.total} size={22} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-400">CH {chapter.label ?? chapter.number}</span>
                    <span className="block text-[14px] font-semibold leading-snug text-slate-900 dark:text-slate-100">{chapter.title}</span>
                  </span>
                  <span className="text-[11px] tabular-nums text-slate-400" aria-label={`${cp.percent}% complete`}>{cp.percent}%</span>
                  <ChevronDown className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden />
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open && (
                  <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden pb-1.5">
                    {chapter.lessons.map((lesson) => (
                      <LessonRow key={lesson.id} lesson={lesson} currentStepId={currentStepId} expanded={openLessons.has(lesson.id)} onToggle={() => setOpenLessons((s) => toggle(s, lesson.id))} onNavigate={onNavigate} activeRef={activeRef} />
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </section>
          );
        })}
      </div>

      <div className="grid grid-cols-3 gap-1 border-t border-slate-200 p-2 text-xs dark:border-ink-700">
        {[['/practice', 'Practice', Dumbbell], ['/quizzes', 'Quizzes', ClipboardCheck], ['/reference', 'Reference', Library]].map(([to, label, Icon]) => {
          const I = Icon as typeof Dumbbell;
          return (
            <Link key={to as string} onClick={onNavigate} to={to as string} className="flex flex-col items-center gap-0.5 rounded-lg p-2 font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-ink-800"><I className="h-4 w-4" aria-hidden />{label as string}</Link>
          );
        })}
      </div>
    </nav>
  );
}

function LessonRow({ lesson, currentStepId, expanded, onToggle, onNavigate, activeRef }: { lesson: Lesson; currentStepId: string; expanded: boolean; onToggle: () => void; onNavigate?: () => void; activeRef: React.RefObject<HTMLAnchorElement | null> }) {
  const { progress } = useProgress();
  const steps = stepsOfLesson(lesson.id);
  const done = steps.filter((s) => isStepComplete(progress, s.id)).length;
  const isCurrent = steps.some((s) => s.id === currentStepId);

  return (
    <li>
      <button type="button" onClick={onToggle} aria-expanded={expanded} className={`flex w-full items-center gap-3 py-2 pl-5 pr-4 text-left text-[13.5px] transition-colors hover:bg-slate-50 dark:hover:bg-ink-800 ${isCurrent ? 'font-semibold text-slate-900 dark:text-slate-50' : 'text-slate-700 dark:text-slate-300'}`}>
        <Ring done={done} total={steps.length} size={18} />
        <span className="min-w-0 flex-1"><span className="mr-1.5 text-slate-400">{lesson.id}</span>{' '}{lesson.title}</span>
        <ChevronDown className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${expanded ? 'rotate-180' : ''}`} aria-hidden />
      </button>
      <AnimatePresence initial={false}>
        {expanded && (
          <motion.ul initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.18 }} className="ml-[2.1rem] overflow-hidden border-l border-slate-200 dark:border-ink-700">
            {steps.map((s) => {
              const active = s.id === currentStepId;
              const complete = isStepComplete(progress, s.id);
              const Icon = KIND_ICON[s.kind];
              return (
                <li key={s.id}>
                  <Link
                    to={s.path}
                    onClick={onNavigate}
                    ref={active ? activeRef : undefined}
                    aria-current={active ? 'page' : undefined}
                    className={`group relative isolate flex items-center gap-2.5 py-1.5 pl-3 pr-3 text-[13px] leading-snug transition-colors ${active ? 'font-semibold text-indigo-800 dark:text-indigo-200' : 'text-slate-600 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-ink-800'}`}
                  >
                    {active && <motion.span layoutId="side-active" transition={{ type: 'spring', stiffness: 420, damping: 36 }} className="absolute inset-0 -z-10 border-l-2 border-indigo-500 bg-indigo-50 dark:border-indigo-400 dark:bg-indigo-400/10" aria-hidden />}
                    {complete ? <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full bg-emerald-500 text-white" aria-label="Completed"><Check className="h-2.5 w-2.5" strokeWidth={3.5} /></span> : <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-indigo-600 dark:text-indigo-300' : 'text-slate-300 group-hover:text-slate-400 dark:text-ink-700'}`} aria-hidden />}
                    <span className="min-w-0 flex-1">{s.title}</span>
                  </Link>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </li>
  );
}

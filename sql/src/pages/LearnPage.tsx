import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, ChevronsLeft, List, PanelLeftClose, PanelLeftOpen, SquareTerminal } from 'lucide-react';
import { adjacentSteps, datasetSetup, getLesson, resolveStep } from '@/curriculum';
import type { Exercise } from '@/exercises';
import { getExercise } from '@/exercises';
import { useProgress } from '@/progress/ProgressContext';
import { PASS_PERCENT, isStepComplete, quizBestScore } from '@/progress/storage';
import { useMediaQuery } from '@/lib/useMediaQuery';
import { readStorage, writeStorage } from '@/lib/storage';
import { LessonView } from '@/components/LessonView';
import { Sidebar } from '@/components/Sidebar';
import { Workspace, type WorkspaceHandle } from '@/components/Workspace';
import { ResizeHandle } from '@/components/PanelLayout';
import { Button, useConfirm } from '@/components/ui';
import { Confetti } from '@/components/fx';
import { motion, AnimatePresence } from 'motion/react';
import { PartyPopper } from 'lucide-react';

function useStoredNumber(key: string, fallback: number): [number, (n: number) => void] {
  const [value, setValue] = useState(() => {
    const n = Number(readStorage(key));
    return Number.isFinite(n) && n > 0 ? n : fallback;
  });
  const set = useCallback(
    (n: number) => {
      setValue(n);
      writeStorage(key, String(Math.round(n)));
    },
    [key],
  );
  return [value, set];
}

const DEFAULT_QUERY = 'SELECT *\nFROM products;';

export function LearnPage() {
  const { lessonId = '', itemSlug } = useParams();
  const lesson = getLesson(lessonId);
  const step = resolveStep(lessonId, itemSlug);

  if (lesson?.items && !itemSlug) return <Navigate to={`/learn/${lessonId}/${lesson.items[0].slug}`} replace />;
  if (!step) return <LessonNotFound lessonId={lessonId} />;
  return <LearnWorkspace key={step.id} stepId={step.id} />;
}

function LessonNotFound({ lessonId }: { lessonId: string }) {
  return (
    <div className="mx-auto max-w-lg px-6 py-20 text-center" role="alert">
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Lesson not found</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">There is no lesson “{lessonId}”. Lesson ids look like 1.1, 2.3 or 10.4.</p>
      <Link to="/" className="mt-4 inline-block text-indigo-700 hover:underline dark:text-indigo-300">Back to the course</Link>
    </div>
  );
}

type MobileTab = 'lesson' | 'editor';

function CelebrationBanner({ title }: { title: string }) {
  return (
    <motion.div role="status" initial={{ opacity: 0, y: -16, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -12 }} className="pointer-events-none absolute left-1/2 top-3 z-20 flex -translate-x-1/2 items-center gap-2 rounded-full border border-emerald-300 bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-900 shadow-lg dark:border-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">
      <PartyPopper className="h-4 w-4" aria-hidden /> Lesson complete: {title}
    </motion.div>
  );
}

function LearnWorkspace({ stepId }: { stepId: string }) {
  const [lessonKey, itemKey] = stepId.split('/');
  const step = resolveStep(lessonKey, itemKey)!;
  const { progress, visit, completeStep } = useProgress();
  const confirm = useConfirm();
  const desktop = useMediaQuery('(min-width: 1024px)');
  const workspace = useRef<WorkspaceHandle>(null);
  const lessonScroll = useRef<HTMLDivElement>(null);

  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [editorOpen, setEditorOpen] = useState(true);
  const [drawer, setDrawer] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('lesson');
  const [sidebarWidth, setSidebarWidth] = useStoredNumber('sqla.layout.sidebar', 288);
  const [editorWidth, setEditorWidth] = useStoredNumber('sqla.layout.editor', 560);
  // Practice pages open their exercise in the editor straight away: read the problem, solve it, move on.
  const stepExercise = step.kind === 'practice' ? getExercise(step.content.exercises?.[0] ?? '') : undefined;
  const [activeExercise, setActiveExercise] = useState<Exercise | null>(stepExercise ?? null);
  const [readPct, setReadPct] = useState(0);
  const [celebration, setCelebration] = useState<{ title: string; key: number } | null>(null);

  // A lesson was just finished on the previous page: congratulate.
  useEffect(() => {
    try {
      const title = window.sessionStorage.getItem('sqla.celebrate');
      if (title) {
        window.sessionStorage.removeItem('sqla.celebrate');
        setCelebration({ title, key: Date.now() });
        const id = window.setTimeout(() => setCelebration(null), 4500);
        return () => window.clearTimeout(id);
      }
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    visit(step);
    if (lessonScroll.current) lessonScroll.current.scrollTop = 0;
  }, [step, visit]);

  // Auto-complete practice pages once solved, and quiz pages once passed.
  const exerciseIds = step.content.exercises ?? [];
  const allSolved = exerciseIds.length > 0 && exerciseIds.every((id) => progress.exercises[id]?.solved);
  const quizBest = step.content.quizId ? quizBestScore(progress, step.content.quizId) : undefined;
  useEffect(() => {
    if (isStepComplete(progress, step.id)) return;
    if (step.kind === 'practice' && allSolved) completeStep(step.id);
    if (step.kind === 'quiz' && quizBest !== undefined && quizBest >= PASS_PERCENT) completeStep(step.id);
  }, [allSolved, quizBest, step, progress, completeStep]);

  useEffect(() => {
    const el = lessonScroll.current;
    if (!el) return;
    const onScroll = () => setReadPct(el.scrollHeight <= el.clientHeight ? 0 : Math.min(100, (el.scrollTop / (el.scrollHeight - el.clientHeight)) * 100));
    el.addEventListener('scroll', onScroll, { passive: true });
    return () => el.removeEventListener('scroll', onScroll);
  }, [desktop]);

  const showEditor = useCallback(() => {
    setEditorOpen(true);
    setMobileTab('editor');
  }, []);

  const openInEditor = useCallback(
    async (sql: string) => {
      showEditor();
      await workspace.current?.loadQuery(sql);
    },
    [showEditor],
  );

  const openExercise = useCallback(
    async (exercise: Exercise) => {
      if (activeExercise?.id === exercise.id) {
        showEditor();
        return;
      }
      if (workspace.current?.isDirty()) {
        const ok = await confirm({
          title: 'Open this exercise?',
          message: 'The editor has changes that will be replaced by the exercise’s starter query and dataset.',
          confirmLabel: 'Open exercise',
          danger: true,
        });
        if (!ok) return;
      }
      setActiveExercise(exercise);
      showEditor();
    },
    [activeExercise, confirm, showEditor],
  );

  const initialQuery = activeExercise?.starter ?? step.seed ?? step.content.tryIt?.sql ?? step.content.examples?.[0]?.sql ?? DEFAULT_QUERY;
  const draftKey = activeExercise ? `ex.${activeExercise.id}` : `step.${step.id}`;
  const exerciseFor = activeExercise ? getExercise(activeExercise.id) : undefined;

  const lessonPanel = (
    <div ref={lessonScroll} className="h-full overflow-y-auto bg-slate-50 dark:bg-ink-950" id="lesson-panel">
      <LessonView step={step} activeExerciseId={activeExercise?.id} onOpenInEditor={openInEditor} onOpenExercise={openExercise} />
    </div>
  );

  const navigate = useNavigate();
  const nextStep = adjacentSteps(step.id).next;
  const solvedActions = nextStep ? <Button size="sm" variant="primary" onClick={() => navigate(nextStep.path)}>Next <ArrowRight className="h-3.5 w-3.5" /></Button> : undefined;
  // Pages that are pure reading (introduction, concepts, pitfalls, summary, quiz) use the full width: the editor
  // appears on pages that have code to run: examples, syntax, try-it and practice.
  const c = step.content;
  const needsEditor = Boolean(c.examples?.length || c.tryIt || c.exercises?.length || c.syntax);
  const editorPanel = (
    <Workspace
      key={`${step.id}:${activeExercise?.id ?? 'free'}`}
      ref={workspace}
      initialQuery={initialQuery}
      exercise={exerciseFor}
      dataset={datasetSetup(step.courseId)}
      solvedActions={solvedActions}
      draftKey={draftKey}
      highlightTables={step.content.examples?.flatMap((e) => e.tables ?? [])}
      onCollapse={desktop ? () => setEditorOpen(false) : undefined}
      onExitExercise={() => setActiveExercise(null)}
    />
  );

  // ───────── mobile / tablet: tabs ─────────
  if (!desktop) {
    return (
      <div className="flex h-full flex-col">
        {celebration && <Confetti fireKey={celebration.key} />}
        <div className="flex shrink-0 items-center gap-1 border-b border-slate-200 bg-white px-2 py-1.5 dark:border-ink-700 dark:bg-ink-900" role="tablist" aria-label="Learning panels">
          <Button size="sm" variant="ghost" onClick={() => setDrawer(true)} aria-label="Open course contents"><List className="h-4 w-4" /> Contents</Button>
          {(needsEditor ? (['lesson', 'editor'] as const) : (['lesson'] as const)).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={mobileTab === t}
              onClick={() => setMobileTab(t)}
              className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium ${mobileTab === t ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-300'}`}
            >
              {t === 'editor' && <SquareTerminal className="h-4 w-4" aria-hidden />}
              {t === 'lesson' ? 'Lesson' : 'SQL Editor'}
            </button>
          ))}
        </div>
        <div className="min-h-0 flex-1">
          <div className={mobileTab === 'lesson' ? 'h-full' : 'hidden'}>{lessonPanel}</div>
          {needsEditor && <div className={mobileTab === 'editor' ? 'h-full' : 'hidden'}>{editorPanel}</div>}
        </div>
        {drawer && (
          <div className="fixed inset-0 z-40 flex" role="dialog" aria-modal="true" aria-label="Course contents">
            <div className="h-full w-[85%] max-w-sm shadow-xl"><Sidebar currentStepId={stepId} onNavigate={() => setDrawer(false)} /></div>
            <button type="button" className="flex-1 bg-slate-900/50" aria-label="Close course contents" onClick={() => setDrawer(false)} />
          </div>
        )}
      </div>
    );
  }

  // ───────── desktop: three resizable panels ─────────
  return (
    <div className="flex h-full min-h-0" data-testid="learn-layout">
      {celebration && <Confetti fireKey={celebration.key} />}
      {sidebarOpen ? (
        <>
          <aside style={{ width: sidebarWidth }} className="shrink-0 border-r border-slate-200 dark:border-ink-700">
            <Sidebar currentStepId={stepId} />
          </aside>
          <ResizeHandle label="Resize course contents" value={sidebarWidth} min={220} max={440} direction={1} onChange={setSidebarWidth} />
        </>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-2 py-1.5 dark:border-ink-700 dark:bg-ink-900">
          <button
            type="button"
            onClick={() => setSidebarOpen((o) => !o)}
            aria-label={sidebarOpen ? 'Collapse course contents' : 'Expand course contents'}
            aria-expanded={sidebarOpen}
            title={sidebarOpen ? 'Collapse course contents' : 'Expand course contents'}
            className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-ink-800 dark:hover:text-slate-100"
          >
            {sidebarOpen ? <PanelLeftClose className="h-4 w-4" /> : <PanelLeftOpen className="h-4 w-4" />}
          </button>
          <span className="truncate text-xs text-slate-500 dark:text-slate-400"><span className="font-semibold text-slate-700 dark:text-slate-200">Chapter {step.chapterLabel}</span> · {step.lessonId} {step.lessonTitle}</span>
          <span className="ml-auto hidden shrink-0 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-medium text-slate-600 sm:inline dark:bg-ink-800 dark:text-slate-300">Step {step.position}/{step.lessonSteps}</span>
        </div>
        <div className="h-0.5 shrink-0 bg-slate-100 dark:bg-ink-800" aria-hidden><div className="h-full bg-gradient-to-r from-indigo-500 to-sky-500" style={{ width: `${readPct}%` }} /></div>
        <div className="relative min-h-0 flex-1">
          <AnimatePresence>{celebration && <CelebrationBanner title={celebration.title} />}</AnimatePresence>
          {lessonPanel}
        </div>
      </div>

      {needsEditor && editorOpen && <ResizeHandle label="Resize editor panel" value={editorWidth} min={380} max={980} direction={-1} onChange={setEditorWidth} />}
      {/* Kept mounted while collapsed so the database and unsaved query survive. */}
      {needsEditor && (
        <aside style={{ width: editorWidth }} className={`min-w-0 shrink-0 border-l border-slate-200 dark:border-ink-700 ${editorOpen ? '' : 'hidden'}`} aria-hidden={!editorOpen}>
          {editorPanel}
        </aside>
      )}
      {needsEditor && !editorOpen && (
        <button
          type="button"
          onClick={() => setEditorOpen(true)}
          aria-label="Expand editor"
          className="flex w-9 shrink-0 flex-col items-center gap-3 border-l border-slate-200 bg-white pt-3 text-slate-500 hover:text-indigo-700 dark:border-ink-700 dark:bg-ink-900"
        >
          <ChevronsLeft className="h-4 w-4" />
          <span className="[writing-mode:vertical-rl] text-xs font-medium">SQL Editor</span>
        </button>
      )}
    </div>
  );
}


import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { AlertTriangle, ArrowLeft, ArrowRight, CheckCircle2, Circle, ClipboardCheck, Dumbbell, Lightbulb, SquareTerminal, Target } from 'lucide-react';
import { adjacentSteps, datasetSetup, stepsOfLesson, type Step } from '@/curriculum';
import type { Exercise } from '@/exercises';
import { getExercise } from '@/exercises';
import { getQuiz } from '@/quizzes';
import { REFERENCE_MAP } from '@/reference/entries';
import { useProgress } from '@/progress/ProgressContext';
import { isStepComplete } from '@/progress/storage';
import { Inline } from '@/lib/inline';
import { Code, CodeBlock } from './Code';
import { ExerciseCard, LadderStrip } from './ExerciseCard';
import { ExerciseIO } from './ExerciseIO';
import { LiveOutput } from './LiveExample';
import { QuizRunner } from './QuizRunner';
import { Callout } from './ui';

interface Props {
  step: Step;
  activeExerciseId?: string;
  onOpenInEditor: (sql: string) => void;
  onOpenExercise: (exercise: Exercise) => void;
}

const KIND_LABEL: Record<Step['kind'], string> = {
  lesson: 'Lesson', recap: 'Recap', concept: 'Concept', quiz: 'Quiz', practice: 'Practice', example: 'Example', intro: 'Introduction',
  syntax: 'Syntax', try: 'Try it', mistakes: 'Pitfalls', summary: 'Summary', revision: 'Revision',
};

export function LessonView({ step, activeExerciseId, onOpenInEditor, onOpenExercise }: Props) {
  const { progress, completeStep } = useProgress();
  const c = step.content;
  const { prev, next } = adjacentSteps(step.id);
  const siblings = stepsOfLesson(step.lessonId);
  const exercises = (c.exercises ?? []).map(getExercise).filter((e): e is Exercise => Boolean(e));
  const quiz = c.quizId ? getQuiz(c.quizId) : undefined;
  const solved = exercises.length > 0 && exercises.every((e) => progress.exercises[e.id]?.solved);
  const done = isStepComplete(progress, step.id);
  // Practice and quiz pages are completed by solving / passing; every other page by moving on.
  const completesOnNext = step.kind !== 'practice' && step.kind !== 'quiz';
  const navigate = useNavigate();
  // Arrow keys move between pages (unless the learner is typing in the editor or a form).
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName) || t.closest?.('.cm-editor, [role=dialog]'))) return;
      if (e.key === 'ArrowRight' && next && !(step.kind === 'practice' && !solved)) {
        goNext();
        navigate(next.path);
      } else if (e.key === 'ArrowLeft' && prev) navigate(prev.path);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const goNext = () => {
    if (completesOnNext && !done) {
      completeStep(step.id);
      // Finishing the last unfinished page of a lesson triggers a small celebration on the next page.
      if (siblings.every((s) => s.id === step.id || isStepComplete(progress, s.id))) {
        try {
          window.sessionStorage.setItem('sqla.celebrate', `${step.lessonId} ${step.lessonTitle}`);
        } catch {
          /* ignore */
        }
      }
    }
  };

  return (
    <motion.article key={step.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="mx-auto flex min-h-full max-w-[46rem] flex-col px-5 pb-6 pt-5 sm:px-8" aria-labelledby="lesson-title">
      <StepProgress steps={siblings} current={step.id} />

      <header className="mt-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{KIND_LABEL[step.kind]}</span>
          <span className="text-xs text-slate-500">Step {step.position} of {step.lessonSteps}</span>
          {done && <span className="inline-flex animate-pop items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden /> Completed</span>}
        </div>
        <h1 id="lesson-title" className="mt-2 text-[1.7rem] font-bold leading-tight tracking-tight text-slate-900 dark:text-slate-50">
          {step.kind === 'intro' ? <><span className="mr-2 text-indigo-600 dark:text-indigo-400">{step.lessonId}</span>{step.lessonTitle}</> : step.title}
        </h1>
      </header>

      <div className="mt-5 flex-1 space-y-7">
        {c.intro && <p className="text-[16px] leading-8 text-slate-700 dark:text-slate-300"><Inline text={c.intro} /></p>}

        {c.objectives && c.objectives.length > 0 && (
          <section aria-labelledby="objectives" className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-ink-700 dark:bg-ink-850">
            <h2 id="objectives" className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-slate-100"><Target className="h-4 w-4 text-indigo-600" aria-hidden /> In this lesson you will</h2>
            <ul className="mt-3 space-y-2 text-[15px] text-slate-700 dark:text-slate-300">
              {c.objectives.map((o, i) => <li key={i} className="flex gap-2.5"><CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-indigo-500" aria-hidden /><span><Inline text={o} /></span></li>)}
            </ul>
          </section>
        )}

        {c.recap && c.recap.summary.length > 0 && (
          <section aria-label="Chapter summary">
            <ul className="space-y-2.5 text-[15.5px] leading-7 text-slate-700 dark:text-slate-300">
              {c.recap.summary.map((s, i) => <li key={i} className="flex gap-2.5"><CheckCircle2 className="mt-1.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /><span><Inline text={s} /></span></li>)}
            </ul>
          </section>
        )}

        {c.sections?.map((s, i) => (
          <section key={i} aria-label={s.heading}>
            <div className="space-y-4 text-[16px] leading-8 text-slate-700 dark:text-slate-300">
              {s.body.map((p, j) => <p key={j}><Inline text={p} /></p>)}
            </div>
            {s.code && <div className="mt-4"><CodeBlock code={s.code} /></div>}
            {s.callout && <div className="mt-4"><Callout kind={s.callout.kind}><Inline text={s.callout.text} /></Callout></div>}
          </section>
        ))}

        {c.syntax && (
          <section aria-label="Syntax">
            <CodeBlock code={c.syntax.code} label="Syntax" actions={<OpenButton onClick={() => onOpenInEditor(c.syntax!.code)} />} />
            {c.syntax.notes && <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-slate-600 dark:text-slate-400">{c.syntax.notes.map((n, i) => <li key={i}><Inline text={n} /></li>)}</ul>}
          </section>
        )}

        {c.recap && c.recap.syntaxRef.length > 0 && (
          <section aria-label="Syntax reference" className="grid gap-3 sm:grid-cols-2">
            {c.recap.syntaxRef.map((r) => (
              <div key={r.label}>
                <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{r.label}</p>
                <CodeBlock code={r.code} label="Syntax" />
              </div>
            ))}
          </section>
        )}

        {c.examples?.map((ex, i) => (
          <section key={`${step.id}-${i}`} aria-label={ex.title} data-testid="example">
            {ex.description && <p className="text-[15.5px] leading-7 text-slate-600 dark:text-slate-400"><Inline text={ex.description} /></p>}
            <div className={ex.description ? 'mt-3' : ''}>
              <CodeBlock code={ex.sql} label="Query" actions={<OpenButton onClick={() => onOpenInEditor(ex.sql)} />} />
            </div>
            <div className="mt-4">
              <LiveOutput sql={ex.sql} tables={ex.tables} after={ex.after} expectError={ex.expectError} inputOpenByDefault setup={datasetSetup(step.courseId)} chart={ex.chart} />
            </div>
            <div className="mt-5 rounded-xl border border-slate-200/70 bg-slate-100/60 p-4 dark:border-ink-700 dark:bg-ink-850">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">How it works</p>
              <ol className="mt-2 space-y-2 text-[15px] leading-7 text-slate-700 dark:text-slate-300">
                {ex.explain.map((e, j) => (
                  <motion.li key={j} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.12 + j * 0.09, duration: 0.3 }} className="flex gap-3">
                    <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-indigo-100 text-[11px] font-bold text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-200" aria-hidden>{j + 1}</span>
                    <span><Inline text={e} /></span>
                  </motion.li>
                ))}
              </ol>
            </div>
          </section>
        ))}

        {c.mistakes && c.mistakes.length > 0 && (
          <section aria-label="Common mistakes">
            <ul className="space-y-3">
              {c.mistakes.map((m, i) => (
                <li key={i} className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 text-sm dark:border-amber-900 dark:bg-amber-950/20">
                  <p className="flex items-center gap-2 font-semibold text-slate-900 dark:text-slate-100"><AlertTriangle className="h-4 w-4 text-amber-500" aria-hidden /> {m.title}</p>
                  {m.wrong && <div className="mt-2 rounded-lg border border-rose-200 bg-white dark:border-rose-900 dark:bg-ink-950"><Code code={m.wrong} className="px-3 py-2" /></div>}
                  <p className="mt-2 text-[15px] leading-7 text-slate-700 dark:text-slate-300"><Inline text={m.why} /></p>
                  {m.fix && <p className="mt-1 text-emerald-800 dark:text-emerald-300"><strong>Fix:</strong> {looksLikeCode(m.fix) ? <code className="whitespace-pre-wrap font-mono text-[13px]">{m.fix}</code> : <Inline text={m.fix} />}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {c.tryIt && (
          <section className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 to-white p-5 dark:border-indigo-900 dark:from-indigo-950/30 dark:to-ink-850" aria-label="Try it yourself">
            <p className="text-[15.5px] leading-7 text-slate-700 dark:text-slate-300"><Inline text={c.tryIt.prompt} /></p>
            <div className="mt-3"><CodeBlock code={c.tryIt.sql} actions={<OpenButton onClick={() => onOpenInEditor(c.tryIt!.sql)} label="Load in editor" />} /></div>
            <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500"><SquareTerminal className="h-3.5 w-3.5" aria-hidden /> {c.tryIt.expectError ? 'This code is expected to fail: run it and read the error. ' : ''}The editor on the right is already loaded with this code. Edit it and press Run.</p>
          </section>
        )}

        {step.kind === 'practice' && exercises.length > 0 && (
          <section aria-label="Practice" className="space-y-4">
            {(() => {
              const rungs = siblings.filter((s) => s.kind === 'practice').map((s) => ({ exercise: getExercise(s.content.exercises?.[0] ?? '')!, path: s.path })).filter((r) => r.exercise);
              return rungs.length > 1 ? <LadderStrip rungs={rungs} activeId={exercises[0]?.id} /> : null;
            })()}
            {exercises.map((e) => (
              <div key={e.id}>
                <ExerciseCard exercise={e} active={e.id === activeExerciseId} onOpen={onOpenExercise} hideOpen={exercises.length === 1} />
                <ExerciseIO exercise={e} />
              </div>
            ))}
            <p className="mt-3 text-xs text-slate-500"><Dumbbell className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Write your answer in the editor on the right and press <strong>Submit Solution</strong>. Stuck? Open a hint. <Link to="/practice" className="text-indigo-600 hover:underline dark:text-indigo-400">All practice problems →</Link></p>
          </section>
        )}

        {quiz && (
          <section aria-labelledby="quiz-heading">
            <p id="quiz-heading" className="mb-3 flex items-center gap-2 text-sm text-slate-500"><ClipboardCheck className="h-4 w-4 text-indigo-600" aria-hidden /> {quiz.description}</p>
            <QuizRunner key={quiz.id} quiz={quiz} />
          </section>
        )}

        {c.recap && c.recap.revision.length > 0 && (
          <section aria-label="Revision questions">
            <ol className="space-y-2">{c.recap.revision.map((r, i) => <RevisionItem key={i} index={i + 1} q={r.q} a={r.a} />)}</ol>
          </section>
        )}

        {c.related && c.related.length > 0 && (
          <section className="text-sm" aria-label="Related reference">
            <p className="flex flex-wrap items-center gap-2 text-slate-500">
              <Lightbulb className="h-4 w-4" aria-hidden /> SQL reference:
              {c.related.map((r) => REFERENCE_MAP[r] && <Link key={r} to={`/reference#${r}`} className="rounded-full border border-slate-200 px-2.5 py-0.5 text-indigo-700 hover:bg-indigo-50 dark:border-ink-700 dark:text-indigo-300 dark:hover:bg-ink-800">{REFERENCE_MAP[r].title}</Link>)}
            </p>
          </section>
        )}
      </div>

      <footer className="sticky bottom-0 -mx-5 mt-10 border-t border-slate-200 bg-white/90 px-5 py-3 backdrop-blur sm:-mx-8 sm:px-8 dark:border-ink-700 dark:bg-ink-900/90">
        <nav aria-label="Lesson navigation" className="flex items-center gap-3">
          {prev ? (
            <Link to={prev.path} rel="prev" className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-ink-700 dark:text-slate-200 dark:hover:bg-ink-800">
              <ArrowLeft className="h-4 w-4" aria-hidden /> Previous
            </Link>
          ) : <span />}
          <p className="hidden min-w-0 flex-1 truncate text-center text-xs text-slate-500 sm:block">
            {next ? <>Next: <span className="font-medium text-slate-700 dark:text-slate-300">{next.title}</span></> : 'You reached the end of the course'}
          </p>
          {next ? (
            <Link to={next.path} onClick={goNext} rel="next" className={`group ml-auto inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold shadow-sm transition active:scale-95 ${step.kind === 'practice' && !solved ? 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-ink-700 dark:bg-ink-850 dark:text-slate-200' : 'bg-indigo-600 text-white shadow-indigo-500/30 hover:bg-indigo-500 hover:shadow-md'}`}>
              {step.kind === 'practice' && !solved ? 'Skip for now' : 'Next'} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
            </Link>
          ) : (
            <Link to="/progress" onClick={goNext} className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700">Finish: view progress <ArrowRight className="h-4 w-4" aria-hidden /></Link>
          )}
        </nav>
      </footer>
    </motion.article>
  );
}

/** Segmented bar: one segment per page of the lesson. */
function StepProgress({ steps, current }: { steps: Step[]; current: string }) {
  const { progress } = useProgress();
  if (steps.length <= 1) return null;
  return (
    <ol className="mt-3 flex gap-1" aria-label="Lesson progress">
      {steps.map((s) => {
        const active = s.id === current;
        const done = isStepComplete(progress, s.id);
        return (
          <li key={s.id} className="flex-1">
            <Link to={s.path} title={s.title} aria-label={`${s.title}${done ? ' (completed)' : ''}`} aria-current={active ? 'step' : undefined} className={`block h-1.5 rounded-full transition-colors ${active ? 'bg-indigo-600 dark:bg-indigo-400' : done ? 'bg-emerald-500/80' : 'bg-slate-200 hover:bg-slate-300 dark:bg-ink-700 dark:hover:bg-ink-600'}`} />
          </li>
        );
      })}
    </ol>
  );
}

/** Fix hints that begin with code-like text are shown as code, everything else as prose. */
function looksLikeCode(text: string) {
  if (/^(import|from|df|np|pd|print|for|def|result|[a-z_]+\s*=|[a-z_.]+\()/.test(text)) return true;
  return /^(SELECT|INSERT|UPDATE|DELETE|WHERE|ALTER|CREATE|DROP|ORDER|GROUP|HAVING|LIMIT|ON|SET|COUNT|AVG|SUM|PRIMARY|DISTINCT|DEFAULT)\b/.test(text);
}

function OpenButton({ onClick, label = 'Open in editor' }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-indigo-700 hover:bg-indigo-100 dark:text-indigo-300 dark:hover:bg-ink-700">
      <SquareTerminal className="h-3.5 w-3.5" aria-hidden /> {label}
    </button>
  );
}

function RevisionItem({ index, q, a }: { index: number; q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <li className="rounded-xl border border-slate-200 bg-white p-3.5 text-sm dark:border-ink-700 dark:bg-ink-850">
      <div className="flex items-start gap-2">
        {open ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden /> : <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" aria-hidden />}
        <div className="flex-1">
          <p className="font-medium text-slate-900 dark:text-slate-100">{index}. <Inline text={q} /></p>
          {open && <p className="mt-1 text-slate-700 dark:text-slate-300"><Inline text={a} /></p>}
        </div>
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="text-xs font-medium text-indigo-700 hover:underline dark:text-indigo-300">{open ? 'Hide answer' : 'Show answer'}</button>
      </div>
    </li>
  );
}


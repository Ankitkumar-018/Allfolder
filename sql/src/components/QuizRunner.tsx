import { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Confetti, ProgressRing } from './fx';
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, Trophy, XCircle } from 'lucide-react';
import { scoreQuiz, QUESTION_TYPE_LABEL, type Quiz, type QuizAnswers, type QuizScore } from '@/quizzes';
import { useProgress } from '@/progress/ProgressContext';
import { PASS_PERCENT, quizBestScore } from '@/progress/storage';
import { Inline } from '@/lib/inline';
import { Code } from './Code';
import { Button, ProgressBar } from './ui';

interface Props {
  quiz: Quiz;
  /** Called after the quiz is submitted and the attempt was saved. */
  onSubmitted?: (score: QuizScore) => void;
}

export function QuizRunner({ quiz, onSubmitted }: Props) {
  const { progress, recordQuiz } = useProgress();
  const [answers, setAnswers] = useState<QuizAnswers>({});
  const [index, setIndex] = useState(0);
  const [score, setScore] = useState<QuizScore | null>(null);
  const [showSummary, setShowSummary] = useState(false);
  const [celebrate, setCelebrate] = useState(0);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const question = quiz.questions[index];
  const answeredCount = Object.values(answers).filter((a) => a !== undefined).length;
  const history = progress.quizzes[quiz.id]?.attempts ?? [];
  const best = quizBestScore(progress, quiz.id);

  const go = (i: number) => {
    setIndex(Math.max(0, Math.min(quiz.questions.length - 1, i)));
    setShowSummary(false);
    headingRef.current?.focus();
  };

  const choose = (optionIndex: number) => {
    if (score) return;
    setAnswers((a) => ({ ...a, [question.id]: optionIndex }));
  };

  const submit = () => {
    const result = scoreQuiz(quiz, answers);
    setScore(result);
    setShowSummary(true);
    recordQuiz(quiz.id, result);
    if (result.percent >= PASS_PERCENT) setCelebrate((n) => n + 1);
    onSubmitted?.(result);
  };

  const retry = () => {
    setAnswers({});
    setScore(null);
    setIndex(0);
    setShowSummary(false);
  };

  const summaryRows = useMemo(() => (score ? quiz.questions.map((q, i) => ({ q, i, ok: score.perQuestion[q.id], given: answers[q.id] })) : []), [score, quiz, answers]);

  if (score && showSummary) {
    const passed = score.percent >= PASS_PERCENT;
    return (
      <motion.section initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} aria-labelledby="quiz-result" className="rounded-xl border border-slate-200 bg-white p-5 dark:border-ink-700 dark:bg-ink-850" data-testid="quiz-summary">
        <Confetti fireKey={celebrate} />
        <div className="flex items-center gap-4">
          <ProgressRing percent={score.percent} size={84} stroke={8}><Trophy className={`h-6 w-6 ${passed ? 'text-amber-500' : 'text-slate-400'}`} aria-hidden /></ProgressRing>
          <div>
            <h3 id="quiz-result" className="text-lg font-semibold text-slate-900 dark:text-slate-100" tabIndex={-1} ref={headingRef}>
              You scored {score.correct} / {score.total} ({score.percent}%)
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {passed ? 'Nice work: you passed.' : `You need ${PASS_PERCENT}% to pass. Review the explanations and try again.`}
              {score.unanswered > 0 && ` ${score.unanswered} question${score.unanswered === 1 ? ' was' : 's were'} left unanswered.`}
            </p>
          </div>
        </div>
        <ProgressBar percent={score.percent} label="Quiz score" className="mt-4" />
        <ul className="mt-5 divide-y divide-slate-100 dark:divide-ink-700">
          {summaryRows.map(({ q, i, ok, given }) => (
            <li key={q.id} className="flex items-start gap-3 py-3">
              {ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" aria-label="Correct" /> : <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" aria-label="Incorrect" />}
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-medium text-slate-900 dark:text-slate-100">{i + 1}. <Inline text={q.prompt} /></p>
                {!ok && (
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                    {given === undefined ? 'Not answered.' : <>Your answer: <em>{q.options[given]}</em>.</>} Correct: <strong>{q.options[q.answer]}</strong>
                  </p>
                )}
              </div>
              <Button size="sm" variant="ghost" onClick={() => go(i)}>Review</Button>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="primary" onClick={retry}><RotateCcw className="h-4 w-4" /> Retry Quiz</Button>
          <Button onClick={() => go(0)}>Review answers</Button>
        </div>
      </motion.section>
    );
  }

  const given = answers[question.id];
  const showFeedback = score !== null;
  const correct = given === question.answer;

  return (
    <section aria-labelledby="quiz-q" className="rounded-xl border border-slate-200 bg-white p-5 dark:border-ink-700 dark:bg-ink-850" data-testid="quiz-runner">
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <span>Question {index + 1} of {quiz.questions.length}</span>
        <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">{QUESTION_TYPE_LABEL[question.type]}</span>
        {best !== undefined && <span className="ml-auto text-xs">Best: {best}% · {history.length} attempt{history.length === 1 ? '' : 's'}</span>}
      </div>

      <nav aria-label="Question navigation" className="mt-3 flex flex-wrap gap-1.5">
        {quiz.questions.map((q, i) => {
          const a = answers[q.id];
          const state = showFeedback ? (score!.perQuestion[q.id] ? 'ok' : 'bad') : a !== undefined ? 'answered' : 'empty';
          const style = {
            ok: 'border-emerald-500 bg-emerald-50 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300',
            bad: 'border-rose-500 bg-rose-50 text-rose-800 dark:bg-rose-950 dark:text-rose-300',
            answered: 'border-indigo-400 bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300',
            empty: 'border-slate-300 text-slate-600 dark:border-ink-700 dark:text-slate-400',
          }[state];
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => go(i)}
              aria-label={`Go to question ${i + 1}${a !== undefined ? ' (answered)' : ''}`}
              aria-current={i === index ? 'step' : undefined}
              className={`h-8 w-8 rounded-md border text-sm font-medium ${style} ${i === index ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-ink-850' : ''}`}
            >
              {i + 1}
            </button>
          );
        })}
      </nav>

      <AnimatePresence mode="wait" initial={false}>
      <motion.div key={index} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.16 }}>
      <h3 id="quiz-q" ref={headingRef} tabIndex={-1} className="mt-4 text-base font-semibold leading-snug text-slate-900 outline-none dark:text-slate-100">
        <Inline text={question.prompt} />
      </h3>
      {question.sql && (
        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 dark:border-ink-700 dark:bg-ink-950">
          <Code code={question.sql} lang="sql" className="px-3 py-2.5" />
        </div>
      )}

      <fieldset className="mt-4 space-y-2" disabled={showFeedback}>
        <legend className="sr-only">Answer options</legend>
        {question.options.map((opt, i) => {
          const selected = given === i;
          let style = 'border-slate-200 hover:border-indigo-300 dark:border-ink-700';
          if (selected) style = 'border-indigo-500 bg-indigo-50 dark:border-indigo-500 dark:bg-indigo-950/40';
          if (showFeedback && i === question.answer) style = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40';
          else if (showFeedback && selected) style = 'border-rose-500 bg-rose-50 dark:bg-rose-950/40';
          return (
            <label key={i} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm ${style}`}>
              <input type="radio" name={`q-${question.id}`} checked={selected} onChange={() => choose(i)} className="mt-0.5 h-4 w-4 accent-indigo-600" />
              <span className="text-slate-800 dark:text-slate-200"><Inline text={opt} /></span>
              {showFeedback && i === question.answer && <CheckCircle2 className="ml-auto h-4 w-4 shrink-0 text-emerald-600" aria-label="Correct answer" />}
              {showFeedback && selected && i !== question.answer && <XCircle className="ml-auto h-4 w-4 shrink-0 text-rose-600" aria-label="Your answer" />}
            </label>
          );
        })}
      </fieldset>

      {showFeedback && (
        <div role="status" className={`mt-4 rounded-lg border p-3 text-sm ${correct ? 'border-emerald-300 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200' : 'border-rose-300 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/40 dark:text-rose-200'}`}>
          <p className="font-semibold">{given === undefined ? 'Not answered' : correct ? 'Correct' : 'Incorrect'}</p>
          <p className="mt-0.5"><Inline text={question.explanation} /></p>
        </div>
      )}
      </motion.div>
      </AnimatePresence>

      <div className="mt-5 flex flex-wrap items-center gap-2">
        <Button onClick={() => go(index - 1)} disabled={index === 0}><ChevronLeft className="h-4 w-4" /> Previous</Button>
        <Button onClick={() => go(index + 1)} disabled={index === quiz.questions.length - 1}>Next <ChevronRight className="h-4 w-4" /></Button>
        <span className="text-xs text-slate-500">{answeredCount}/{quiz.questions.length} answered</span>
        <div className="ml-auto flex gap-2">
          {score ? (
            <>
              <Button onClick={() => setShowSummary(true)}>Results summary</Button>
              <Button variant="primary" onClick={retry}><RotateCcw className="h-4 w-4" /> Retry Quiz</Button>
            </>
          ) : (
            <Button variant="primary" onClick={submit}>Submit Quiz</Button>
          )}
        </div>
      </div>
    </section>
  );
}

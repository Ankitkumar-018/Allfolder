import { Link, useParams } from 'react-router-dom';
import { ClipboardCheck } from 'lucide-react';
import { getQuiz, QUIZZES } from '@/quizzes';
import { useProgress } from '@/progress/ProgressContext';
import { PASS_PERCENT } from '@/progress/storage';
import { QuizRunner } from '@/components/QuizRunner';
import { getChapterOfLesson } from '@/curriculum';

export function QuizzesPage() {
  const { progress } = useProgress();
  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50"><ClipboardCheck className="h-6 w-6 text-indigo-600" aria-hidden /> Quizzes</h1>
      <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{QUIZZES.length} quizzes with {QUIZZES.reduce((n, q) => n + q.questions.length, 0)} questions. Attempts and scores are saved in this browser.</p>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2">
        {QUIZZES.map((q) => {
          const record = progress.quizzes[q.id];
          const chapter = getChapterOfLesson(q.lessonId);
          return (
            <li key={q.id}>
              <Link to={`/quizzes/${q.id}`} className="flex h-full flex-col rounded-xl border border-slate-200 bg-white p-4 hover:border-indigo-300 dark:border-ink-700 dark:bg-ink-850 dark:hover:border-indigo-700">
                <span className="text-xs text-slate-500">Chapter {chapter?.label ?? chapter?.number} · Lesson {q.lessonId}</span>
                <span className="mt-0.5 font-semibold text-slate-900 dark:text-slate-100">{q.title}</span>
                <span className="mt-1 flex-1 text-sm text-slate-600 dark:text-slate-400">{q.description}</span>
                <span className="mt-3 flex items-center justify-between text-xs">
                  <span className="text-slate-500">{q.questions.length} questions</span>
                  {record?.attempts.length ? (
                    <span className={record.best >= PASS_PERCENT ? 'font-medium text-emerald-700 dark:text-emerald-400' : 'font-medium text-amber-700 dark:text-amber-400'}>
                      Best {record.best}% · {record.attempts.length} attempt{record.attempts.length === 1 ? '' : 's'}
                    </span>
                  ) : <span className="text-slate-400">Not attempted</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export function QuizPage() {
  const { quizId = '' } = useParams();
  const quiz = getQuiz(quizId);
  if (!quiz) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center" role="alert">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Quiz not found</h1>
        <Link to="/quizzes" className="mt-4 inline-block text-indigo-700 hover:underline dark:text-indigo-300">Browse all quizzes</Link>
      </div>
    );
  }
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link to="/quizzes" className="text-xs text-slate-500 hover:text-indigo-700">← All quizzes</Link>
      <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">{quiz.title}</h1>
      <p className="mb-5 mt-1 text-sm text-slate-600 dark:text-slate-300">{quiz.description} Lesson <Link className="text-indigo-700 hover:underline dark:text-indigo-300" to={`/learn/${quiz.lessonId}`}>{quiz.lessonId}</Link>.</p>
      <QuizRunner key={quiz.id} quiz={quiz} />
    </div>
  );
}

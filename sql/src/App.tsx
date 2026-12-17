import { Link, Route, Routes } from 'react-router-dom';
import { AppLayout } from '@/components/AppLayout';
import { Dashboard } from '@/pages/Dashboard';
import { LearnPage } from '@/pages/LearnPage';
import { PracticeListPage, PracticePage } from '@/pages/PracticePages';
import { QuizPage, QuizzesPage } from '@/pages/QuizPages';
import { ReferencePage } from '@/pages/ReferencePage';
import { ExplorerPage } from '@/pages/ExplorerPage';
import { ProgressPage } from '@/pages/ProgressPage';
import { Navigate } from 'react-router-dom';
import { useProgress } from '@/progress/ProgressContext';
import { continueStep } from '@/progress/storage';

function LearnIndex() {
  const { progress } = useProgress();
  return <Navigate to={continueStep(progress).path} replace />;
}

function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-6 py-20 text-center" role="alert">
      <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-50">Page not found</h1>
      <p className="mt-2 text-slate-600 dark:text-slate-300">That address does not exist.</p>
      <Link to="/" className="mt-4 inline-block text-indigo-700 hover:underline dark:text-indigo-300">Go to the dashboard</Link>
    </div>
  );
}

export function App() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard courseId="sql" />} />
        <Route path="learn" element={<LearnIndex />} />
        <Route path="learn/:lessonId" element={<LearnPage />} />
        <Route path="learn/:lessonId/:itemSlug" element={<LearnPage />} />
        <Route path="practice" element={<PracticeListPage />} />
        <Route path="practice/:exerciseId" element={<PracticePage />} />
        <Route path="quizzes" element={<QuizzesPage />} />
        <Route path="quizzes/:quizId" element={<QuizPage />} />
        <Route path="reference" element={<ReferencePage />} />
        <Route path="explorer" element={<ExplorerPage />} />
        <Route path="progress" element={<ProgressPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

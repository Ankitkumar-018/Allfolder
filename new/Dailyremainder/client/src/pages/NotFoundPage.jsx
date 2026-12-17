import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex h-screen flex-col items-center justify-center gap-3 bg-slate-50 dark:bg-surface-dark">
      <p className="text-4xl font-bold text-slate-900 dark:text-white">404</p>
      <p className="text-sm text-slate-500 dark:text-slate-400">Page not found</p>
      <Link to="/" className="btn-primary mt-2">Back to dashboard</Link>
    </div>
  );
}

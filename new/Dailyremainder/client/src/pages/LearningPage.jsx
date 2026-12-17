import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';
import * as learningService from '../services/learningService.js';
import { Badge, STATUS_COLORS } from '../components/Badge.jsx';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { StudyBreakdownList } from '../features/learning/StudyBreakdownList.jsx';
import { SessionTracker } from '../features/learning/SessionTracker.jsx';
import { LearningProgressChart } from '../features/learning/LearningProgressChart.jsx';

const PHASE_LABELS = {
  FOUNDATIONS: 'Phase 1 — Foundations & Math',
  CLASSICAL_ML: 'Phase 2 — Classical ML',
  DEEP_LEARNING: 'Phase 3 — Deep Learning',
};

export function LearningPage() {
  const [today, setToday] = useState(null);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const load = async () => {
    setLoading(true);
    setNotFound(false);
    try {
      const [todayData, progressData] = await Promise.all([
        learningService.getTodayLearning(),
        learningService.getLearningProgress(),
      ]);
      setToday(todayData);
      setProgress(progressData);
    } catch (err) {
      if (err.response?.status === 404) setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleStart = async () => {
    setStarting(true);
    try {
      await learningService.startLearningPlan();
      await load();
    } finally {
      setStarting(false);
    }
  };

  if (loading) return <p className="text-sm text-slate-400">Loading…</p>;

  if (notFound) {
    return (
      <div className="mx-auto max-w-lg space-y-4 text-center">
        <Sparkles className="mx-auto text-brand-600" size={32} />
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Start your 45-day ML sprint</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Months 1–3 of "Machine Learning to Deep Learning &amp; Transformers" — Python &amp; math foundations,
          classical ML, then neural networks and CNNs — compressed into 45 prerequisite-respecting days.
        </p>
        <button onClick={handleStart} disabled={starting} className="btn-primary">
          {starting ? 'Starting…' : 'Start 45-day plan'}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Learning</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">{PHASE_LABELS[today.topic.phase]}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-sm font-semibold text-brand-600">Day {today.currentDay} / {today.totalDays}</span>
            <Badge color={STATUS_COLORS[today.topic.status]}>{today.topic.status.replace('_', ' ')}</Badge>
          </div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{today.topic.title}</h2>
          <ul className="mt-2 flex flex-wrap gap-1.5">
            {today.topic.subtopics.map((s) => (
              <li key={s} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600 dark:bg-slate-800 dark:text-slate-300">{s}</li>
            ))}
          </ul>

          <div className="mt-5 border-t border-slate-100 pt-5 dark:border-slate-800">
            <StudyBreakdownList breakdown={today.studyBreakdown} />
          </div>
        </div>

        <div className="card">
          <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Track today's session</h2>
          <SessionTracker session={today.session} onUpdated={load} />
        </div>
      </div>

      {(today.previousIncomplete.length > 0 || today.weakTopics.length > 0) && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {today.previousIncomplete.length > 0 && (
            <div className="card">
              <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Needs revisiting</h2>
              <ul className="space-y-1.5 text-sm">
                {today.previousIncomplete.map((t) => (
                  <li key={t._id} className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-300">Day {t.day} — {t.title}</span>
                    <Badge color={STATUS_COLORS[t.status]}>{t.status.replace('_', ' ')}</Badge>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {today.weakTopics.length > 0 && (
            <div className="card">
              <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Low-confidence topics</h2>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                {today.weakTopics.map((t) => (
                  <li key={t.topic} className="flex items-center justify-between">
                    <span>{t.topic}</span>
                    <span className="text-xs text-slate-400">Confidence {t.confidenceScore}/5</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {progress && (
        <div className="card">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">45-day progress</h2>
            <span className="text-sm text-slate-500 dark:text-slate-400">{progress.plan.progress}% complete</span>
          </div>
          <LearningProgressChart topics={progress.topics} />
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {Object.entries(progress.byPhase).map(([phase, stats]) => (
              <div key={phase}>
                <div className="mb-1 flex justify-between text-xs text-slate-400">
                  <span>{PHASE_LABELS[phase]}</span>
                  <span>{stats.completed}/{stats.total}</span>
                </div>
                <ProgressBar value={(stats.completed / stats.total) * 100} />
              </div>
            ))}
          </div>
          {progress.revisionTopics.length > 0 && (
            <div className="mt-4 border-t border-slate-100 pt-4 dark:border-slate-800">
              <EmptyState
                title={`${progress.revisionTopics.length} topic(s) flagged for revision`}
                description={progress.revisionTopics.map((t) => t.title).join(', ')}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

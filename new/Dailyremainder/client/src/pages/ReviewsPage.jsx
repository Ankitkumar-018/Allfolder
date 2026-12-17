import { useEffect, useState } from 'react';
import { ProgressBar } from '../components/ProgressBar.jsx';
import * as reviewService from '../services/reviewService.js';

const TABS = ['Daily', 'Weekly', 'Monthly'];

export function ReviewsPage() {
  const [tab, setTab] = useState('Daily');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Reviews</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">What you actually accomplished, at every timescale.</p>
      </div>

      <div className="flex gap-2">
        {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              tab === t ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'Daily' && <DailyReviewTab />}
      {tab === 'Weekly' && <WeeklyReviewTab />}
      {tab === 'Monthly' && <MonthlyReviewTab />}
    </div>
  );
}

function ScoreRow({ label, value }) {
  return (
    <div>
      <div className="mb-1 flex justify-between text-xs text-slate-400">
        <span>{label}</span><span>{value}%</span>
      </div>
      <ProgressBar value={value} color={value >= 70 ? 'emerald' : value >= 40 ? 'amber' : 'rose'} />
    </div>
  );
}

function DailyReviewTab() {
  const [review, setReview] = useState(null);
  const [whatWentWrong, setWhatWentWrong] = useState('');
  const [marketReviewCompleted, setMarketReviewCompleted] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    reviewService.getDailyReview().then((r) => {
      setReview(r);
      setWhatWentWrong(r.whatWentWrong || '');
      setMarketReviewCompleted(r.investment.marketReviewCompleted);
    });
  }, []);

  const save = async () => {
    setSaving(true);
    try {
      const updated = await reviewService.patchDailyReview(review._id, { whatWentWrong, marketReviewCompleted });
      setReview(updated);
    } finally {
      setSaving(false);
    }
  };

  if (!review) return <p className="text-sm text-slate-400">Loading…</p>;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">Today's completion</h2>
          <span className="text-2xl font-bold text-brand-600">{review.overallScore}%</span>
        </div>
        <div className="space-y-3">
          <ScoreRow label="Learning" value={review.scoreBreakdown.learning} />
          <ScoreRow label="Office" value={review.scoreBreakdown.office} />
          <ScoreRow label="Exercise" value={review.scoreBreakdown.exercise} />
          <ScoreRow label="Habits / Spiritual" value={review.scoreBreakdown.habits} />
          <ScoreRow label="Finance" value={review.scoreBreakdown.finance} />
          <ScoreRow label="Expense discipline" value={review.scoreBreakdown.expenseDiscipline} />
        </div>
        {review.aiInsights?.length > 0 && (
          <ul className="mt-4 space-y-1 border-t border-slate-100 pt-4 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
            {review.aiInsights.map((i, idx) => <li key={idx}>• {i}</li>)}
          </ul>
        )}
      </div>

      <div className="card">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">What went wrong today?</h2>
        <label className="mb-4 flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
          <input
            type="checkbox"
            checked={marketReviewCompleted}
            onChange={(e) => setMarketReviewCompleted(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300"
          />
          I completed my market/portfolio review today
        </label>
        <textarea
          className="input-field"
          rows={4}
          placeholder="Optional — helps the weekly review spot patterns."
          value={whatWentWrong}
          onChange={(e) => setWhatWentWrong(e.target.value)}
        />
        <button onClick={save} disabled={saving} className="btn-primary mt-3">
          {saving ? 'Saving…' : 'Save'}
        </button>
      </div>
    </div>
  );
}

function WeeklyReviewTab() {
  const [review, setReview] = useState(null);
  useEffect(() => { reviewService.getWeeklyReview().then(setReview); }, []);
  if (!review) return <p className="text-sm text-slate-400">Loading…</p>;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="card">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
            Week of {review.weekStartDate}
          </h2>
          <span className="text-2xl font-bold text-brand-600">{review.overallScore}%</span>
        </div>
        <div className="space-y-3">
          <ScoreRow label="Learning" value={review.scores.learning} />
          <ScoreRow label="Office" value={review.scores.office} />
          <ScoreRow label="Exercise" value={review.scores.exercise} />
          <ScoreRow label="Spiritual" value={review.scores.spiritual} />
          <ScoreRow label="Finance" value={review.scores.finance} />
          <ScoreRow label="Expense" value={review.scores.expense} />
        </div>
        <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
          Learning hours: <strong>{review.learningHours}h</strong>
        </p>
      </div>
      <div className="card">
        <p className="mb-2 text-sm text-slate-600 dark:text-slate-300">
          Best area: <strong className="text-emerald-600">{review.bestArea}</strong>
        </p>
        <p className="mb-4 text-sm text-slate-600 dark:text-slate-300">
          Weakest area: <strong className="text-rose-600">{review.weakestArea}</strong>
        </p>
        {review.repeatedProblems.length > 0 && (
          <div className="mb-4">
            <h3 className="mb-1 text-xs font-semibold uppercase text-slate-400">Repeated problems</h3>
            <ul className="text-sm text-slate-600 dark:text-slate-300">
              {review.repeatedProblems.map((p, i) => <li key={i}>• {p}</li>)}
            </ul>
          </div>
        )}
        <h3 className="mb-1 text-xs font-semibold uppercase text-slate-400">Recommendations</h3>
        <ul className="text-sm text-slate-600 dark:text-slate-300">
          {review.recommendations.map((r, i) => <li key={i}>• {r}</li>)}
        </ul>
      </div>
    </div>
  );
}

function MonthlyReviewTab() {
  const [review, setReview] = useState(null);
  useEffect(() => { reviewService.getMonthlyReview().then(setReview); }, []);
  if (!review) return <p className="text-sm text-slate-400">Loading…</p>;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      <div className="card">
        <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">Office productivity</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {review.officeProductivity.completed} / {review.officeProductivity.total} tasks completed
          {review.officeProductivity.overdue > 0 && ` · ${review.officeProductivity.overdue} overdue`}
        </p>
        <h2 className="mb-2 mt-5 text-sm font-semibold text-slate-900 dark:text-white">Exercise consistency</h2>
        <ProgressBar value={review.exerciseConsistencyPct} />
        <h2 className="mb-2 mt-5 text-sm font-semibold text-slate-900 dark:text-white">Expense trend</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">Total: {review.expenseTrends.total ?? 0}</p>
      </div>
      <div className="card">
        <h2 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Achievements</h2>
        <ul className="mb-4 text-sm text-slate-600 dark:text-slate-300">
          {review.majorAchievements.length ? review.majorAchievements.map((a, i) => <li key={i}>• {a}</li>) : <li className="text-slate-400">None recorded yet</li>}
        </ul>
        <h2 className="mb-2 text-sm font-semibold text-slate-900 dark:text-white">Next month's priorities</h2>
        <ul className="text-sm text-slate-600 dark:text-slate-300">
          {review.nextMonthPriorities.map((p, i) => <li key={i}>• {p}</li>)}
        </ul>
      </div>
    </div>
  );
}

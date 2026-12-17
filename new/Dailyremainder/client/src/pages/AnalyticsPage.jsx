import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar } from 'recharts';
import * as reviewService from '../services/reviewService.js';
import * as habitService from '../services/habitService.js';
import * as goalService from '../services/goalService.js';
import { EmptyState } from '../components/EmptyState.jsx';
import { ProgressBar } from '../components/ProgressBar.jsx';
import { Badge, STATUS_COLORS } from '../components/Badge.jsx';

function TrendChart({ title, data, dataKey, color, unit = '' }) {
  return (
    <div className="card">
      <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-white">{title}</h2>
      {data.length === 0 ? (
        <EmptyState title="Not enough history yet" description="Trends appear once a few daily reviews exist." />
      ) : (
        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 11 }} width={36} />
              <Tooltip formatter={(v) => `${v}${unit}`} />
              <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

export function AnalyticsPage() {
  const [history, setHistory] = useState([]);
  const [habits, setHabits] = useState([]);
  const [habitStats, setHabitStats] = useState({});
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const from = dayjs().subtract(29, 'day').format('YYYY-MM-DD');
    Promise.all([
      reviewService.listDailyReviewHistory({ from }),
      habitService.listHabits({ activeOnly: true }),
      goalService.listGoals({ status: 'ACTIVE' }),
    ]).then(async ([reviews, habitList, goalList]) => {
      setHistory(reviews.slice().reverse());
      setHabits(habitList);
      setGoals(goalList);
      const stats = {};
      for (const h of habitList) {
        stats[h._id] = await habitService.getHabitConsistency(h._id, 30);
      }
      setHabitStats(stats);
    }).finally(() => setLoading(false));
  }, []);

  if (loading) return <p className="text-sm text-slate-400">Loading…</p>;

  const productivityData = history.map((r) => ({ label: dayjs(r.date).format('MMM D'), value: r.overallScore }));
  const learningData = history.map((r) => ({ label: dayjs(r.date).format('MMM D'), value: r.learning.actualMinutes }));
  const expenseData = history.map((r) => ({ label: dayjs(r.date).format('MMM D'), value: r.expense.total }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Analytics</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Trends over the last 30 days, built only from your logged history.</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <TrendChart title="Productivity trend" data={productivityData} dataKey="value" color="#6366f1" unit="%" />
        <TrendChart title="Learning trend (minutes/day)" data={learningData} dataKey="value" color="#10b981" unit="m" />
        <TrendChart title="Expense trend" data={expenseData} dataKey="value" color="#f59e0b" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Habit consistency (30 days)</h2>
          {habits.length === 0 ? (
            <EmptyState title="No active habits" />
          ) : (
            <div className="h-56 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={habits.map((h) => ({ name: h.name, pct: habitStats[h._id]?.consistencyPct ?? 0 }))} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" className="text-slate-100 dark:text-slate-800" />
                  <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} width={36} domain={[0, 100]} />
                  <Tooltip formatter={(v) => `${v}%`} />
                  <Bar dataKey="pct" fill="#6366f1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Goal progress</h2>
          {goals.length === 0 ? (
            <EmptyState title="No active goals" />
          ) : (
            <div className="space-y-4">
              {goals.map((g) => (
                <div key={g._id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-slate-700 dark:text-slate-300">{g.title}</span>
                    <Badge color={STATUS_COLORS[g.status]}>{g.progress}%</Badge>
                  </div>
                  <ProgressBar value={g.progress} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

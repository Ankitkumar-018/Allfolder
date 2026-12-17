import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Target, ListChecks, BookOpen, Dumbbell, Wallet, LineChart } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { StatCard } from '../components/StatCard.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { getTodayDashboard } from '../services/dashboardApi.js';
import { getDailyReview } from '../services/reviewService.js';
import { QuickUpdatePanel } from '../features/quickUpdate/QuickUpdatePanel.jsx';

const TIMELINE_ICONS = {
  LEARNING: BookOpen, OFFICE: ListChecks, EXERCISE: Dumbbell, SPIRITUAL: Target, REVIEW: Target,
};

export function DashboardHomePage() {
  const { user } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [score, setScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const firstName = user?.name?.split(' ')[0];

  const load = async () => {
    setLoading(true);
    try {
      const [dash, review] = await Promise.all([
        getTodayDashboard(),
        getDailyReview().catch(() => null),
      ]);
      setDashboard(dash);
      setScore(review?.overallScore ?? null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">
          Good {greeting()}, {firstName}
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {dayjs().format('dddd, MMMM D, YYYY')} · Here&apos;s what today looks like.
        </p>
      </div>

      {!loading && dashboard && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          <StatCard label="Today's Score" value={score !== null ? `${score}%` : '—'} hint="From tonight's review" icon={Target} accent="brand" />
          <StatCard label="Tasks Completed" value={`${dashboard.office.completed} / ${dashboard.office.total}`} hint="Due today" icon={ListChecks} accent="emerald" />
          <StatCard
            label="Learning Progress"
            value={dashboard.learning ? `Day ${dashboard.learning.currentDay} / ${dashboard.learning.totalDays}` : 'Not started'}
            hint={dashboard.learning?.topic.title ?? 'Start your 45-day sprint'}
            icon={BookOpen}
            accent="brand"
          />
          <StatCard
            label="Exercise"
            value={dashboard.habits.find((h) => h.habit.category === 'EXERCISE')?.log?.status ?? '—'}
            hint={dashboard.habits.find((h) => h.habit.category === 'EXERCISE')?.habit.name ?? 'No habit logged yet'}
            icon={Dumbbell}
            accent="amber"
          />
          <StatCard label="Today's Expenses" value={`${user?.currency ?? 'INR'} ${dashboard.expenses.total}`} hint={`${dashboard.expenses.count} transaction(s)`} icon={Wallet} accent="rose" />
          <StatCard
            label="Investment Progress"
            value={dashboard.investments[0] ? `${dashboard.investments[0].progressPct}%` : '—'}
            hint={dashboard.investments[0]?.title ?? 'No investment goal set'}
            icon={LineChart}
            accent="brand"
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Today&apos;s Timeline</h2>
          {loading ? (
            <p className="text-sm text-slate-400">Loading…</p>
          ) : dashboard.timeline.length === 0 ? (
            <EmptyState title="No scheduled activities yet" description="Add office tasks and habits to build today's timeline." />
          ) : (
            <ul className="space-y-3">
              {dashboard.timeline.map((item, i) => {
                const Icon = TIMELINE_ICONS[item.type] || Target;
                return (
                  <li key={i} className="flex items-center gap-3">
                    <span className="w-14 shrink-0 text-xs font-medium text-slate-400">{item.time}</span>
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
                      <Icon size={14} />
                    </span>
                    <span className="text-sm text-slate-700 dark:text-slate-300">{item.label}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        <div className="card">
          <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Today&apos;s Focus</h2>
          {loading ? (
            <p className="text-sm text-slate-400">Loading…</p>
          ) : (
            <p className="text-sm italic text-slate-600 dark:text-slate-300">{dashboard.dailyFocus}</p>
          )}
          {!loading && dashboard.topThree.length > 0 && (
            <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-4 text-sm dark:border-slate-800">
              {dashboard.topThree.map((t, i) => (
                <li key={i} className="text-slate-600 dark:text-slate-300">
                  <span className="font-medium text-slate-900 dark:text-white">{i + 1}.</span> {t.label} <span className="text-xs text-slate-400">({t.meta})</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <QuickUpdatePanel onSaved={load} />
    </div>
  );
}

function greeting() {
  const hour = dayjs().hour();
  if (hour < 12) return 'morning';
  if (hour < 17) return 'afternoon';
  return 'evening';
}

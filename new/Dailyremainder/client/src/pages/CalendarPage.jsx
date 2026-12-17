import { useEffect, useMemo, useState } from 'react';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import * as officeService from '../services/officeService.js';
import * as learningService from '../services/learningService.js';
import * as habitService from '../services/habitService.js';

const LEGEND = [
  { label: 'Office deadline', color: 'bg-rose-500' },
  { label: 'Learning day', color: 'bg-brand-500' },
  { label: 'Habit today', color: 'bg-emerald-500' },
];

export function CalendarPage() {
  const [month, setMonth] = useState(dayjs());
  const [officeTasks, setOfficeTasks] = useState([]);
  const [plan, setPlan] = useState(null);
  const [habits, setHabits] = useState([]);

  useEffect(() => {
    officeService.listOfficeTasks().then(setOfficeTasks);
    learningService.getLearningPlan().then(setPlan).catch(() => setPlan(null));
    habitService.listHabits({ activeOnly: true }).then(setHabits);
  }, []);

  const learningDayDates = useMemo(() => {
    if (!plan) return new Set();
    const start = dayjs(plan.startDate);
    return new Set(Array.from({ length: plan.totalDays }, (_, i) => start.add(i, 'day').format('YYYY-MM-DD')));
  }, [plan]);

  const officeByDate = useMemo(() => {
    const map = new Map();
    for (const t of officeTasks) {
      const key = dayjs(t.deadline).format('YYYY-MM-DD');
      map.set(key, [...(map.get(key) || []), t]);
    }
    return map;
  }, [officeTasks]);

  const gridStart = month.startOf('month').startOf('week');
  const gridEnd = month.endOf('month').endOf('week');
  const days = [];
  for (let d = gridStart; d.isBefore(gridEnd) || d.isSame(gridEnd, 'day'); d = d.add(1, 'day')) {
    days.push(d);
  }

  const today = dayjs().format('YYYY-MM-DD');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Calendar</h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setMonth(month.subtract(1, 'month'))} className="btn-secondary p-2"><ChevronLeft size={16} /></button>
          <span className="w-32 text-center text-sm font-medium text-slate-700 dark:text-slate-300">{month.format('MMMM YYYY')}</span>
          <button onClick={() => setMonth(month.add(1, 'month'))} className="btn-secondary p-2"><ChevronRight size={16} /></button>
        </div>
      </div>

      <div className="flex gap-4 text-xs text-slate-500 dark:text-slate-400">
        {LEGEND.map((l) => (
          <span key={l.label} className="flex items-center gap-1.5">
            <span className={`h-2 w-2 rounded-full ${l.color}`} /> {l.label}
          </span>
        ))}
      </div>

      <div className="card">
        <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg bg-slate-100 dark:bg-slate-800">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <div key={d} className="bg-white p-2 text-center text-xs font-medium text-slate-400 dark:bg-slate-900">{d}</div>
          ))}
          {days.map((d) => {
            const key = d.format('YYYY-MM-DD');
            const isCurrentMonth = d.month() === month.month();
            const dayTasks = officeByDate.get(key) || [];
            const hasLearning = learningDayDates.has(key);
            const isToday = key === today;

            return (
              <div
                key={key}
                className={`min-h-[88px] bg-white p-2 dark:bg-slate-900 ${isCurrentMonth ? '' : 'opacity-40'}`}
              >
                <div className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs ${isToday ? 'bg-brand-600 text-white' : 'text-slate-600 dark:text-slate-300'}`}>
                  {d.date()}
                </div>
                <div className="space-y-0.5">
                  {dayTasks.slice(0, 2).map((t) => (
                    <div key={t._id} className="truncate rounded bg-rose-50 px-1 text-[10px] text-rose-700 dark:bg-rose-900/30 dark:text-rose-300">
                      {t.title}
                    </div>
                  ))}
                  {hasLearning && (
                    <div className="truncate rounded bg-brand-50 px-1 text-[10px] text-brand-700 dark:bg-brand-900/30 dark:text-brand-300">
                      Learning
                    </div>
                  )}
                  {isToday && habits.length > 0 && (
                    <div className="truncate rounded bg-emerald-50 px-1 text-[10px] text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300">
                      {habits.length} habit(s)
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

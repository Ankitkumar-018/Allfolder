import { useEffect, useState } from 'react';
import { Plus, Target } from 'lucide-react';
import { useForm } from 'react-hook-form';
import * as goalService from '../services/goalService.js';
import { Modal } from '../components/Modal.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { Badge, STATUS_COLORS } from '../components/Badge.jsx';
import { ProgressBar } from '../components/ProgressBar.jsx';

const CATEGORIES = ['Learning', 'Career', 'Finance', 'Fitness', 'Personal', 'Spiritual', 'Other'];

function GoalForm({ onSubmit, onCancel }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { title: '', category: 'Learning', timeframe: 'LONG_TERM', priority: 'MEDIUM' },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label" htmlFor="title">Goal</label>
        <input id="title" className="input-field" {...register('title', { required: 'Required' })} />
        {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
      </div>
      <div>
        <label className="label" htmlFor="description">Description</label>
        <textarea id="description" rows={2} className="input-field" {...register('description')} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="category">Category</label>
          <select id="category" className="input-field" {...register('category')}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="timeframe">Timeframe</label>
          <select id="timeframe" className="input-field" {...register('timeframe')}>
            <option value="LONG_TERM">Long-term</option>
            <option value="MONTHLY">Monthly</option>
            <option value="WEEKLY">Weekly</option>
          </select>
        </div>
      </div>
      <div>
        <label className="label" htmlFor="targetDate">Target date</label>
        <input id="targetDate" type="date" className="input-field" {...register('targetDate')} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Saving…' : 'Save goal'}</button>
      </div>
    </form>
  );
}

export function GoalsPage() {
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setGoals(await goalService.listGoals());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (values) => {
    await goalService.createGoal(values);
    setShowForm(false);
    load();
  };

  const updateProgress = async (goal, progress) => {
    await goalService.updateGoal(goal._id, { progress });
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Goals</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Long-term goals down to monthly and weekly targets.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary gap-2">
          <Plus size={16} /> Add goal
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Loading…</p>
      ) : goals.length === 0 ? (
        <EmptyState title="No goals yet" description="Add a long-term goal to anchor your daily and weekly work." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {goals.map((g) => (
            <div key={g._id} className="card">
              <div className="mb-2 flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <Target size={16} className="text-brand-600" />
                  <p className="font-medium text-slate-900 dark:text-white">{g.title}</p>
                </div>
                <Badge color={STATUS_COLORS[g.status]}>{g.status}</Badge>
              </div>
              <p className="mb-3 text-xs text-slate-400">{g.category} · {g.timeframe.replace('_', ' ')}</p>
              <ProgressBar value={g.progress} />
              <div className="mt-2 flex items-center justify-between">
                <span className="text-xs text-slate-400">{g.progress}%</span>
                <input
                  type="range" min={0} max={100}
                  defaultValue={g.progress}
                  onMouseUp={(e) => updateProgress(g, Number(e.target.value))}
                  onTouchEnd={(e) => updateProgress(g, Number(e.target.value))}
                  className="w-24"
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <Modal title="Add goal" onClose={() => setShowForm(false)}>
          <GoalForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}

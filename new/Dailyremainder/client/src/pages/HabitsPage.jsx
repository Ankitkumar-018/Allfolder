import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import * as habitService from '../services/habitService.js';
import { Modal } from '../components/Modal.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { HabitForm } from '../features/habits/HabitForm.jsx';
import { HabitCard } from '../features/habits/HabitCard.jsx';

export function HabitsPage() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      setHabits(await habitService.listHabits());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (values) => {
    setError('');
    try {
      await habitService.createHabit(values);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create habit');
    }
  };

  const exercise = habits.filter((h) => h.category === 'EXERCISE');
  const spiritual = habits.filter((h) => h.category === 'SPIRITUAL');
  const other = habits.filter((h) => h.category === 'OTHER');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Habits</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Exercise, chanting, and other daily practices.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary gap-2">
          <Plus size={16} /> Add habit
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Loading…</p>
      ) : habits.length === 0 ? (
        <EmptyState title="No habits yet" description="Add exercise or spiritual habits to start tracking consistency." />
      ) : (
        <div className="space-y-8">
          {exercise.length > 0 && <HabitGroup title="Exercise" habits={exercise} onLogged={load} />}
          {spiritual.length > 0 && <HabitGroup title="Spiritual" habits={spiritual} onLogged={load} />}
          {other.length > 0 && <HabitGroup title="Other" habits={other} onLogged={load} />}
        </div>
      )}

      {showForm && (
        <Modal title="Add habit" onClose={() => setShowForm(false)}>
          {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
          <HabitForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}

function HabitGroup({ title, habits, onLogged }) {
  return (
    <div>
      <h2 className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-300">{title}</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {habits.map((h) => <HabitCard key={h._id} habit={h} onLogged={onLogged} />)}
      </div>
    </div>
  );
}

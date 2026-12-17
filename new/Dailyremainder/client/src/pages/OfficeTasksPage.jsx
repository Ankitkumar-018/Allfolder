import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import * as officeService from '../services/officeService.js';
import { Modal } from '../components/Modal.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { OfficeTaskForm } from '../features/office/OfficeTaskForm.jsx';
import { OfficeTaskCard } from '../features/office/OfficeTaskCard.jsx';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'today', label: 'Today' },
  { key: 'week', label: 'This Week' },
  { key: 'overdue', label: 'Overdue' },
  { key: 'completed', label: 'Completed' },
];

export function OfficeTasksPage() {
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    const params = filter === 'all' ? {} : filter === 'completed' ? { status: 'COMPLETED' } : { range: filter };
    try {
      const data = await officeService.listOfficeTasks(params);
      setTasks(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, [filter]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCreate = async (values) => {
    setError('');
    try {
      await officeService.createOfficeTask({ ...values, estimatedMinutes: Number(values.estimatedMinutes) });
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create task');
    }
  };

  const handleComplete = async (task) => {
    await officeService.updateOfficeTask(task._id, { status: 'COMPLETED' });
    load();
  };

  const handleDelete = async (task) => {
    await officeService.deleteOfficeTask(task._id);
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Office Tasks</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Manually tracked — the agent never invents tasks for you.
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary gap-2">
          <Plus size={16} /> Add task
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
              filter === f.key
                ? 'bg-brand-600 text-white'
                : 'bg-white text-slate-600 hover:bg-slate-100 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Loading…</p>
      ) : tasks.length === 0 ? (
        <EmptyState title="No tasks here" description="Add your first office task for today to get started." />
      ) : (
        <div className="space-y-3">
          {tasks.map((task) => (
            <OfficeTaskCard key={task._id} task={task} onComplete={handleComplete} onDelete={handleDelete} />
          ))}
        </div>
      )}

      {showForm && (
        <Modal title="Add office task" onClose={() => setShowForm(false)}>
          {error && <p className="mb-3 text-sm text-red-600">{error}</p>}
          <OfficeTaskForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}

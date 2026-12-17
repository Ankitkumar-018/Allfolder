import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { useForm } from 'react-hook-form';
import dayjs from 'dayjs';
import * as investmentService from '../services/investmentService.js';
import { useAuth } from '../hooks/useAuth.js';
import { Modal } from '../components/Modal.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { ProgressBar } from '../components/ProgressBar.jsx';

function InvestmentForm({ onSubmit, onCancel }) {
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    defaultValues: { title: '', targetAmount: 100000, monthlyTarget: 5000, amountInvested: 0 },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label className="label" htmlFor="title">Goal name</label>
        <input id="title" className="input-field" placeholder="SIP Portfolio" {...register('title', { required: 'Required' })} />
        {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title.message}</p>}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="label" htmlFor="targetAmount">Target amount</label>
          <input id="targetAmount" type="number" min={0} className="input-field" {...register('targetAmount', { valueAsNumber: true })} />
        </div>
        <div>
          <label className="label" htmlFor="monthlyTarget">Monthly target</label>
          <input id="monthlyTarget" type="number" min={0} className="input-field" {...register('monthlyTarget', { valueAsNumber: true })} />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="amountInvested">Amount invested so far</label>
        <input id="amountInvested" type="number" min={0} className="input-field" {...register('amountInvested', { valueAsNumber: true })} />
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <button type="button" onClick={onCancel} className="btn-secondary">Cancel</button>
        <button type="submit" disabled={isSubmitting} className="btn-primary">{isSubmitting ? 'Saving…' : 'Save goal'}</button>
      </div>
    </form>
  );
}

export function InvestmentsPage() {
  const { user } = useAuth();
  const [investments, setInvestments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setInvestments(await investmentService.listInvestments());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (values) => {
    await investmentService.createInvestment(values);
    setShowForm(false);
    load();
  };

  const currency = user?.currency ?? 'INR';

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Investments</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Review-only — the agent never buys, sells, or gives financial advice.
          </p>
        </div>
        <button onClick={() => setShowForm(true)} className="btn-primary gap-2">
          <Plus size={16} /> Add goal
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-slate-400">Loading…</p>
      ) : investments.length === 0 ? (
        <EmptyState title="No investment goals yet" description="Add a goal to track progress against your target amount." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {investments.map((g) => {
            const pct = g.targetAmount > 0 ? Math.min(100, Math.round((g.amountInvested / g.targetAmount) * 100)) : 0;
            return (
              <div key={g._id} className="card">
                <div className="mb-2 flex items-center justify-between">
                  <p className="font-medium text-slate-900 dark:text-white">{g.title}</p>
                  <span className="text-xs text-slate-400">{g.status}</span>
                </div>
                <p className="mb-3 text-sm text-slate-500 dark:text-slate-400">
                  {currency} {g.amountInvested.toLocaleString()} of {currency} {g.targetAmount.toLocaleString()}
                </p>
                <ProgressBar value={pct} color={pct >= 75 ? 'emerald' : pct >= 40 ? 'brand' : 'amber'} />
                <div className="mt-2 flex items-center justify-between text-xs text-slate-400">
                  <span>{pct}% funded</span>
                  {g.targetDate && <span>Target {dayjs(g.targetDate).format('MMM YYYY')}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {showForm && (
        <Modal title="Add investment goal" onClose={() => setShowForm(false)}>
          <InvestmentForm onSubmit={handleCreate} onCancel={() => setShowForm(false)} />
        </Modal>
      )}
    </div>
  );
}

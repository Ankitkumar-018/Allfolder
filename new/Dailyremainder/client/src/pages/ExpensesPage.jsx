import { useEffect, useState } from 'react';
import dayjs from 'dayjs';
import { Trash2 } from 'lucide-react';
import * as expenseService from '../services/expenseService.js';
import { useAuth } from '../hooks/useAuth.js';
import { StatCard } from '../components/StatCard.jsx';
import { EmptyState } from '../components/EmptyState.jsx';
import { QuickExpenseInput } from '../features/expenses/QuickExpenseInput.jsx';
import { CategoryBreakdownChart } from '../features/expenses/CategoryBreakdownChart.jsx';

export function ExpensesPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [summaryData, list] = await Promise.all([
        expenseService.getExpenseSummary('month'),
        expenseService.listExpenses(),
      ]);
      setSummary(summaryData);
      setExpenses(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id) => {
    await expenseService.deleteExpense(id);
    load();
  };

  const currency = user?.currency ?? 'INR';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900 dark:text-white">Expenses</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">Track spending — nothing saves without your confirmation.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Today" value={`${currency} ${summary?.todayTotal ?? 0}`} accent="rose" />
        <StatCard label="This month" value={`${currency} ${summary?.total ?? 0}`} accent="brand" />
        <StatCard label="Transactions" value={summary?.count ?? 0} accent="emerald" />
      </div>

      <QuickExpenseInput onSaved={load} />

      <div className="card">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">This month by category</h2>
        {!loading && <CategoryBreakdownChart byCategory={summary?.byCategory} currency={currency} />}
      </div>

      <div className="card">
        <h2 className="mb-4 text-sm font-semibold text-slate-900 dark:text-white">Recent transactions</h2>
        {loading ? (
          <p className="text-sm text-slate-400">Loading…</p>
        ) : expenses.length === 0 ? (
          <EmptyState title="No expenses logged" />
        ) : (
          <div className="space-y-2">
            {expenses.slice(0, 20).map((e) => (
              <div key={e._id} className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 dark:border-slate-800">
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">{e.description || e.category}</p>
                  <p className="text-xs text-slate-400">{e.category} · {dayjs(e.date).format('MMM D')} · {e.paymentMethod}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">{currency} {e.amount}</span>
                  <button onClick={() => handleDelete(e._id)} className="text-slate-400 hover:text-rose-600">
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

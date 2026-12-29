import { Plus, Receipt, Trash } from '../icons';
import { useState } from 'react';
import { EXPENSE_CATEGORIES } from '../data/sample';
import { formatMoney, uid } from '../lib/format';
import Card from './Card';

/**
 * Expense tracker. Controlled: the parent owns `expenses` and persists them
 * (e.g. into a trip). Shows total, per-category bars and remaining budget.
 */
export default function ExpenseCalculator({ expenses, onChange, budget, currency = 'INR' }) {
  const [draft, setDraft] = useState({ title: '', amount: '', category: 'Food' });

  const total = expenses.reduce((s, e) => s + Number(e.amount), 0);
  const byCategory = EXPENSE_CATEGORIES.map((c) => ({
    category: c,
    amount: expenses.filter((e) => e.category === c).reduce((s, e) => s + Number(e.amount), 0),
  })).filter((c) => c.amount > 0);

  const add = (e) => {
    e.preventDefault();
    if (!draft.title || !draft.amount) return;
    onChange([...expenses, { id: uid(), title: draft.title, amount: Number(draft.amount), category: draft.category }]);
    setDraft({ ...draft, title: '', amount: '' });
  };

  return (
    <Card>
      <h3 className="mb-4 flex items-center gap-2 font-semibold text-ink"><Receipt className="h-4 w-4 text-ocean-600" /> Expense calculator</h3>

      <form onSubmit={add} className="grid grid-cols-[1fr_90px] gap-2 sm:grid-cols-[1fr_100px_120px_auto]">
        <input value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="e.g. Dinner" className="input" />
        <input type="number" min="0" step="any" value={draft.amount} onChange={(e) => setDraft({ ...draft, amount: e.target.value })} placeholder="0" className="input" />
        <select value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="input">
          {EXPENSE_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
        <button className="btn-primary" aria-label="Add expense"><Plus className="h-4 w-4" /></button>
      </form>

      <div className="mt-4 grid grid-cols-2 gap-3 text-center">
        <div className="rounded-xl bg-mist p-3">
          <p className="text-xs text-muted">Spent</p>
          <p className="font-display text-xl font-semibold text-ink">{formatMoney(total, currency)}</p>
        </div>
        <div className="rounded-xl bg-mist p-3">
          <p className="text-xs text-muted">Remaining</p>
          <p className={`font-display text-xl font-semibold ${budget && total > budget ? 'text-red-700' : 'text-ocean-700'}`}>
            {budget ? formatMoney(budget - total, currency) : '—'}
          </p>
        </div>
      </div>

      {byCategory.length > 0 && (
        <div className="mt-4 space-y-2">
          {byCategory.map((c) => (
            <div key={c.category}>
              <div className="flex justify-between text-xs text-muted">
                <span>{c.category}</span>
                <span>{formatMoney(c.amount, currency)}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-mist">
                <div className="h-full rounded-full bg-ocean-500" style={{ width: `${(c.amount / total) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      )}

      <ul className="mt-4 max-h-48 space-y-1 overflow-y-auto">
        {expenses.map((e) => (
          <li key={e.id} className="flex items-center justify-between rounded-lg px-2 py-1.5 text-sm hover:bg-mist">
            <span>{e.title} <span className="text-xs text-muted">· {e.category}</span></span>
            <span className="flex items-center gap-2">
              {formatMoney(e.amount, currency)}
              <button onClick={() => onChange(expenses.filter((x) => x.id !== e.id))} className="text-muted hover:text-red-700" aria-label="Remove expense">
                <Trash className="h-3.5 w-3.5" />
              </button>
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

import { RotateCcw, Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import CurrencyConverter from '../components/CurrencyConverter';
import ExpenseCalculator from '../components/ExpenseCalculator';
import PageHeader from '../components/PageHeader';
import PlaceSearch from '../components/PlaceSearch';
import TravelChecklist from '../components/TravelChecklist';
import TravelTips from '../components/TravelTips';
import { DEFAULT_CHECKLIST } from '../data/sample';
import { uid } from '../lib/format';
import { useHomeCurrency } from '../store/authStore';

const newChecklist = () => DEFAULT_CHECKLIST.map((text) => ({ id: uid(), text, done: false }));

// A tiny hook that keeps state in localStorage (quick scratchpad, no login data needed).
function useLocalState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(key)) ?? initial;
    } catch {
      return initial;
    }
  });
  useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);
  return [value, setValue];
}

export default function TravelTools() {
  const [expenses, setExpenses] = useLocalState('tools.expenses', []);
  const [budget, setBudget] = useLocalState('tools.budget', 1000);
  const [checklist, setChecklist] = useLocalState('tools.checklist', newChecklist());
  const currency = useHomeCurrency();
  const [tipsFor, setTipsFor] = useState('');
  const [input, setInput] = useState('');

  const startOver = () => {
    if (!confirm('Clear the budget, expenses and checklist on this page? Your saved trips are not affected.')) return;
    setExpenses([]);
    setBudget('');
    setChecklist(newChecklist());
  };

  return (
    <>
      <PageHeader icon={Wallet} title="Travel Tools" subtitle="Quick calculators and checklists. For per-trip tracking, open a trip in Saved Trips."
        actions={<button onClick={startOver} className="btn-ghost"><RotateCcw className="h-4 w-4" /> Start over</button>} />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="card flex items-center gap-3 rounded-2xl p-4">
            <label className="label mb-0 shrink-0" htmlFor="budget">Trip budget ({currency})</label>
            <input id="budget" type="number" min="0" value={budget} onChange={(e) => setBudget(e.target.value === '' ? '' : Number(e.target.value))} className="input" />
          </div>
          <ExpenseCalculator expenses={expenses} onChange={setExpenses} budget={Number(budget) || 0} currency={currency} />
          <CurrencyConverter />
        </div>
        <div className="space-y-6">
          <TravelChecklist items={checklist} onChange={setChecklist} />
          <form onSubmit={(e) => { e.preventDefault(); setTipsFor(input.trim()); }} className="card flex gap-2 rounded-2xl p-4">
            <div className="min-w-0 flex-1"><PlaceSearch aria-label="Destination for AI tips" required minLength={2} destinationsOnly value={input} onChange={setInput} placeholder="Get AI tips for... e.g. Istanbul" /></div>
            <button className="btn-primary shrink-0">Get tips</button>
          </form>
          <TravelTips destination={tipsFor} auto />
        </div>
      </div>
    </>
  );
}

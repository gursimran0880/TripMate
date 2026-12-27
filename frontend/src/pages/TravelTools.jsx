import { Wallet } from 'lucide-react';
import { useEffect, useState } from 'react';
import CurrencyConverter from '../components/CurrencyConverter';
import ExpenseCalculator from '../components/ExpenseCalculator';
import PageHeader from '../components/PageHeader';
import TravelChecklist from '../components/TravelChecklist';
import TravelTips from '../components/TravelTips';
import { DEFAULT_CHECKLIST } from '../data/sample';
import { uid } from '../lib/format';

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
  const [checklist, setChecklist] = useLocalState('tools.checklist', DEFAULT_CHECKLIST.map((text) => ({ id: uid(), text, done: false })));
  const [tipsFor, setTipsFor] = useState('');
  const [input, setInput] = useState('');

  return (
    <>
      <PageHeader icon={Wallet} title="Travel Tools" subtitle="Quick calculators and checklists. For per-trip tracking, open a trip in Saved Trips." />
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className="card flex items-center gap-3 rounded-2xl p-4">
            <label className="label mb-0 shrink-0" htmlFor="budget">Trip budget (USD)</label>
            <input id="budget" type="number" min="0" value={budget} onChange={(e) => setBudget(Number(e.target.value))} className="input" />
          </div>
          <ExpenseCalculator expenses={expenses} onChange={setExpenses} budget={budget} />
          <CurrencyConverter />
        </div>
        <div className="space-y-6">
          <TravelChecklist items={checklist} onChange={setChecklist} />
          <form onSubmit={(e) => { e.preventDefault(); setTipsFor(input.trim()); }} className="card flex gap-2 rounded-2xl p-4">
            <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Get AI tips for... e.g. Istanbul" className="input" />
            <button className="btn-primary shrink-0">Get tips</button>
          </form>
          <TravelTips destination={tipsFor} />
        </div>
      </div>
    </>
  );
}

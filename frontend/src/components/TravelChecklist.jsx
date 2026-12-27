import { Check, ListChecks, Plus, X } from 'lucide-react';
import { useState } from 'react';
import { uid } from '../lib/format';
import Card from './Card';

// Packing / to-do checklist. Controlled like ExpenseCalculator.
export default function TravelChecklist({ items, onChange }) {
  const [text, setText] = useState('');
  const done = items.filter((i) => i.done).length;

  const add = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onChange([...items, { id: uid(), text: text.trim(), done: false }]);
    setText('');
  };
  const toggle = (id) => onChange(items.map((i) => (i.id === id ? { ...i, done: !i.done } : i)));
  const remove = (id) => onChange(items.filter((i) => i.id !== id));

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-ink"><ListChecks className="h-4 w-4 text-leaf-600" /> Travel checklist</h3>
        <span className="chip">{done}/{items.length}</span>
      </div>
      <div className="mb-4 h-1.5 rounded-full bg-mist">
        <div className="h-full rounded-full bg-leaf-500 transition-all" style={{ width: `${items.length ? (done / items.length) * 100 : 0}%` }} />
      </div>
      <form onSubmit={add} className="mb-3 flex gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Add an item..." className="input" />
        <button className="btn-primary px-3" aria-label="Add item"><Plus className="h-4 w-4" /></button>
      </form>
      <ul className="max-h-64 space-y-1 overflow-y-auto">
        {items.map((i) => (
          <li key={i.id} className="group flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-mist">
            <button
              onClick={() => toggle(i.id)}
              className={`grid h-5 w-5 shrink-0 place-items-center rounded-md border ${i.done ? 'border-leaf-600 bg-leaf-600 text-white' : 'border-line-strong'}`}
              aria-label={i.done ? 'Mark as not done' : 'Mark as done'}
            >
              {i.done && <Check className="h-3.5 w-3.5" />}
            </button>
            <span className={`flex-1 text-sm ${i.done ? 'text-muted line-through' : 'text-ink'}`}>{i.text}</span>
            <button onClick={() => remove(i.id)} className="text-muted hover:text-red-700 lg:opacity-0 lg:group-hover:opacity-100" aria-label="Remove item">
              <X className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}

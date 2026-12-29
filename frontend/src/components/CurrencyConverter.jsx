import { ArrowLeftRight, Coins } from '../icons';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { CURRENCIES } from '../data/sample';
import { extrasService } from '../services/extrasService';
import Card from './Card';

export default function CurrencyConverter() {
  const [form, setForm] = useState({ amount: 100, from: 'INR', to: 'USD' });
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const convert = async (e) => {
    e?.preventDefault();
    setLoading(true);
    try {
      setResult(await extrasService.convert(form.from, form.to, form.amount));
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const swap = () => setForm((f) => ({ ...f, from: f.to, to: f.from }));
  const select = (key) => (
    <select value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} className="input">
      {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
    </select>
  );

  return (
    <Card>
      <h3 className="mb-4 flex items-center gap-2 font-semibold text-ink"><Coins className="h-4 w-4 text-ocean-600" /> Currency converter</h3>
      <form onSubmit={convert} className="space-y-3">
        <input type="number" min="0" step="any" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} className="input" />
        <div className="flex items-center gap-2">
          {select('from')}
          <button type="button" onClick={swap} className="btn-ghost px-3" aria-label="Swap currencies">
            <ArrowLeftRight className="h-4 w-4" />
          </button>
          {select('to')}
        </div>
        <button disabled={loading} className="btn-primary w-full">{loading ? 'Converting...' : 'Convert'}</button>
      </form>
      {result && (
        <p className="mt-4 text-center">
          <span className="text-muted">{result.amount} {result.from} =</span>
          <span className="block font-display text-2xl font-semibold text-ocean-700">
            {result.result.toLocaleString()} {result.to}
          </span>
          <span className="text-xs text-muted">1 {result.from} = {result.rate.toFixed(4)} {result.to}</span>
        </p>
      )}
    </Card>
  );
}

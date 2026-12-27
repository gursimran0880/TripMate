import { Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAsync } from '../hooks/useAsync';
import { extrasService } from '../services/extrasService';
import GlassCard from './GlassCard';
import { Skeleton } from './Loader';

// "AI recommendation engine": suggests destinations based on the user's bookmarks + profile.
export default function Recommendations() {
  const { data, loading, run } = useAsync(() => extrasService.recommendations(), [], { immediate: false });

  return (
    <GlassCard>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-white">
          <Sparkles className="h-4 w-4 text-violet-300" /> Recommended for you
        </h3>
        <button onClick={() => run()} disabled={loading} className="btn-ghost px-3 py-1.5 text-xs">
          {data ? 'Refresh' : 'Get ideas'}
        </button>
      </div>
      {loading && <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14" />)}</div>}
      {!loading && !data && <p className="text-sm text-slate-400">Bookmark a few destinations, then let AI suggest where to go next.</p>}
      {!loading && data && (
        <RecommendationList items={data} />
      )}
    </GlassCard>
  );
}

// Shared by the dashboard and each trip's "Similar" tab.
export function RecommendationList({ items, onSave }) {
  return (
    <ul className="space-y-2">
      {items.map((r) => (
        <li key={r.destination} className="rounded-xl bg-white/5 p-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-medium text-white">{r.destination}, <span className="text-slate-400">{r.country}</span></p>
            <div className="flex gap-4 text-sm">
              {onSave && <button onClick={() => onSave(r)} className="py-1 text-violet-300 hover:underline">Bookmark</button>}
              <Link to={`/planner?destination=${encodeURIComponent(`${r.destination}, ${r.country}`)}`} className="py-1 text-violet-300 hover:underline">Plan trip</Link>
            </div>
          </div>
          <p className="mt-1 text-sm text-slate-400">{r.reason}</p>
          <p className="mt-1 text-xs text-slate-500">Best time: {r.bestTimeToVisit} · ~${r.estimatedDailyBudgetUSD}/day</p>
        </li>
      ))}
    </ul>
  );
}

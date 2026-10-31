import { Lightbulb, RefreshCw } from 'lucide-react';
import { extrasService } from '../services/extrasService';
import { useAsync } from '../hooks/useAsync';
import GlassCard from './GlassCard';
import { Skeleton } from './Loader';

// AI-generated quick tips for a destination.
export default function TravelTips({ destination }) {
  const { data: tips, loading, reload } = useAsync(() => extrasService.tips(destination), [destination], { immediate: !!destination });

  if (!destination) return null;
  return (
    <GlassCard>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="flex items-center gap-2 font-semibold text-white">
          <Lightbulb className="h-4 w-4 text-amber-300" /> AI tips for {destination}
        </h3>
        <button onClick={() => reload()} className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5" aria-label="Refresh tips">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>
      {loading ? (
        <div className="space-y-2">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-10" />)}</div>
      ) : (
        <ul className="space-y-2">
          {tips?.map((t, i) => (
            <li key={i} className="rounded-xl bg-white/5 p-3 text-sm">
              <span className="text-xs font-semibold uppercase tracking-wide text-violet-300">{t.category}</span>
              <p className="text-slate-300">{t.tip}</p>
            </li>
          ))}
        </ul>
      )}
    </GlassCard>
  );
}

import { Clock, Route, Zap } from 'lucide-react';
import { formatDuration } from '../lib/format';

// One selectable route option (fastest or alternative).
export default function RouteCard({ route, selected, onSelect }) {
  return (
    <button
      onClick={() => onSelect(route.id)}
      className={`w-full rounded-xl border p-3 text-left transition ${
        selected ? 'neon-glow border-violet-500/60 bg-violet-600/15' : 'border-white/10 bg-white/5 hover:bg-white/10'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-white">
          {route.isFastest && <Zap className="h-4 w-4 text-neon-lime" />}
          {route.label}
        </span>
        {selected && <span className="chip text-violet-200">Selected</span>}
      </div>
      <div className="mt-2 flex gap-4 text-sm text-slate-300">
        <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {formatDuration(route.durationMin)}</span>
        <span className="flex items-center gap-1"><Route className="h-4 w-4" /> {route.distanceKm} km</span>
      </div>
    </button>
  );
}

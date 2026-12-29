import { Clock, Route, Zap } from '../icons';
import { formatDuration } from '../lib/format';

// One selectable route option (fastest or alternative).
export default function RouteCard({ route, selected, onSelect }) {
  return (
    <button
      onClick={() => onSelect(route.id)}
      className={`w-full rounded-xl border p-3 text-left transition ${
        selected ? 'picked border-ocean-600 bg-ocean-50' : 'border-line bg-mist hover:bg-ocean-50'
      }`}
    >
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-sm font-semibold text-ink">
          {route.isFastest && <Zap className="h-4 w-4 text-ocean-700" />}
          {route.label}
        </span>
        {selected && <span className="chip text-ocean-700">Selected</span>}
      </div>
      <div className="mt-2 flex gap-4 text-sm text-body">
        <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> {formatDuration(route.durationMin)}</span>
        <span className="flex items-center gap-1"><Route className="h-4 w-4" /> {route.distanceKm} km</span>
      </div>
    </button>
  );
}

import { Navigation, Sparkles } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAsync } from '../../hooks/useAsync';
import { itineraryService } from '../../services/itineraryService';
import { tripService } from '../../services/tripService';
import EmptyState from '../EmptyState';
import { ItineraryDetail } from '../ItineraryCard';
import { Skeleton } from '../Loader';
import MapView from '../MapView';

// Google Maps opens in its app on phones and gives live directions through the day's stops.
function directionsUrl(stops) {
  const at = (s) => `${s.lat},${s.lng}`;
  const params = new URLSearchParams({ api: 1, destination: at(stops.at(-1)) });
  if (stops.length > 1) params.set('origin', at(stops[0]));
  if (stops.length > 2) params.set('waypoints', stops.slice(1, -1).map(at).join('|'));
  return `https://www.google.com/maps/dir/?${params}`;
}

// The itinerary next to a map of its stops, for all days or one day at a time.
export default function PlanTab({ trip }) {
  const [day, setDay] = useState(null); // null = all days
  const itinerary = useAsync(async () => (trip.itinerary_id ? itineraryService.get(trip.itinerary_id) : null), [trip.itinerary_id]);
  const map = useAsync(() => tripService.map(trip.id), [trip.id, trip.itinerary_id]);

  const days = [...new Set((map.data?.stops || []).map((s) => s.day))];
  const shown = useMemo(() => (map.data?.stops || []).filter((s) => day == null || s.day === day), [map.data, day]);
  const located = useMemo(() => shown.filter((s) => s.lat != null), [shown]);
  const missing = shown.filter((s) => s.lat == null);

  const markers = useMemo(() => {
    const list = located.map((s) => ({
      id: `${s.day}-${s.number}`,
      lat: s.lat,
      lng: s.lng,
      category: 'stop',
      label: day == null ? `${s.day}.${s.number}` : String(s.number),
      title: s.title,
      subtitle: `Day ${s.day}, ${s.time} · ${s.place}`,
    }));
    if (trip.stay) list.push({ ...trip.stay, category: 'stay', title: trip.stay.name, subtitle: 'Your stay' });
    return list;
  }, [located, day, trip.stay]);

  const plan = itinerary.data?.plan;
  const visiblePlan = plan && day != null ? { ...plan, days: plan.days.filter((d) => d.day === day) } : plan;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_460px]">
      <div className="xl:order-2">
        <div className="xl:sticky xl:top-24">
          {days.length > 0 && (
            <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto">
              {[null, ...days].map((d) => (
                <button key={d ?? 'all'} onClick={() => setDay(d)} aria-pressed={d === day} className={`chip shrink-0 px-3 py-2 ${d === day ? 'border-violet-500/50 bg-violet-600/20 text-white' : ''}`}>
                  {d == null ? 'All days' : `Day ${d}`}
                </button>
              ))}
            </div>
          )}
          {map.loading ? (
            <Skeleton className="h-[45dvh]" />
          ) : (
            <MapView center={map.data?.center} zoom={11} markers={markers} fitMarkers className="h-[45dvh] xl:h-[calc(100dvh-16rem)]" />
          )}
          {missing.length > 0 && <p className="mt-2 text-xs text-slate-400">Not found on the map: {missing.map((s) => s.place).join(', ')}</p>}
          {day != null && located.length > 0 && (
            <a href={directionsUrl(located)} target="_blank" rel="noreferrer" className="btn-ghost mt-3 w-full"><Navigation className="h-4 w-4" /> Directions for day {day}</a>
          )}
        </div>
      </div>
      <div className="min-w-0">
        {itinerary.loading ? (
          <Skeleton className="h-64" />
        ) : visiblePlan ? (
          <ItineraryDetail plan={visiblePlan} />
        ) : (
          <EmptyState icon={Sparkles} title="No plan for this trip yet" message="Let AI build a day-by-day plan. Its stops then appear on the map." action={<Link to={`/planner?trip=${trip.id}`} className="btn-primary">Plan this trip</Link>} />
        )}
      </div>
    </div>
  );
}

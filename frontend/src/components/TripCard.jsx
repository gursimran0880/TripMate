import { ChevronRight, Trash } from '../icons';
import { Link } from 'react-router-dom';
import { daysUntil, tripLength, tripPhase } from '../lib/dates';
import { formatDate } from '../lib/format';

const STATUS_COLORS = {
  upcoming: 'bg-ocean-50 text-ocean-800',
  ongoing: 'bg-ocean-600 text-white',
  completed: 'bg-mist text-muted',
  cancelled: 'bg-red-50 text-red-700',
};

// One trip in a list, led by its start date like a calendar page.
export default function TripCard({ trip, onDelete }) {
  const phase = tripPhase(trip);
  const until = daysUntil(trip.start_date);
  const days = tripLength(trip);
  const status = phase === 'upcoming' ? `In ${until} day${until === 1 ? '' : 's'}` : phase;
  return (
    <div className="card flex items-center gap-1 rounded-2xl p-3 transition hover:border-ocean-300">
      <Link to={`/trips/${trip.id}`} className="flex min-w-0 flex-1 items-center gap-4">
        <span className="grid h-16 w-16 shrink-0 place-content-center rounded-xl bg-ocean-50 text-center text-ocean-800">
          <span className="text-xs font-semibold">{formatDate(trip.start_date, { month: 'short' })}</span>
          <span className="font-display text-2xl font-semibold leading-none">{formatDate(trip.start_date, { day: 'numeric' })}</span>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold text-ink">{trip.destination}</span>
          <span className="block text-sm text-muted">Until {formatDate(trip.end_date)} · {days} day{days === 1 ? '' : 's'}</span>
          <span className={`mt-1.5 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium first-letter:uppercase ${STATUS_COLORS[phase]}`}>{status}</span>
        </span>
        {!onDelete && <ChevronRight className="h-5 w-5 shrink-0 text-muted" />}
      </Link>
      {onDelete && (
        <button onClick={() => onDelete(trip.id)} className="rounded-xl p-3 text-muted hover:bg-red-50 hover:text-red-700" aria-label={`Delete ${trip.destination} trip`}>
          <Trash className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}

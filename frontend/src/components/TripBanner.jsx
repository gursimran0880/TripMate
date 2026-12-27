import { daysUntil, tripLength, tripPhase } from '../lib/dates';
import { formatDate } from '../lib/format';

// The big line at the right of the banner: a countdown, or where the trip stands.
function countdown(trip) {
  const phase = tripPhase(trip);
  if (phase === 'upcoming') {
    const until = daysUntil(trip.start_date);
    return { big: until, small: until === 1 ? 'day to go' : 'days to go' };
  }
  if (phase === 'ongoing') return { big: `Day ${Math.max(1, 1 - daysUntil(trip.start_date))}`, small: `of ${tripLength(trip)}` };
  return { big: phase === 'completed' ? 'Completed' : 'Cancelled', small: '' };
}

// Dark green trip panel, used on the dashboard (next trip) and at the top of each trip.
export default function TripBanner({ trip, as: Heading = 'h1', eyebrow, children }) {
  const { big, small } = countdown(trip);
  const days = tripLength(trip);
  return (
    <section className="relative overflow-hidden rounded-3xl bg-leaf-900 p-5 text-white sm:p-7">
      {/* A flight path, between the text and the countdown */}
      <svg aria-hidden="true" viewBox="0 0 800 220" preserveAspectRatio="xMaxYMid slice" className="absolute inset-0 hidden h-full w-full text-leaf-500/60 sm:block">
        <path d="M 400 240 C 420 150, 500 200, 530 130 S 560 40, 640 -10" fill="none" stroke="currentColor" strokeWidth="2" strokeDasharray="2 10" strokeLinecap="round" />
      </svg>
      <div className="relative">
        {eyebrow && <p className="mb-1 text-sm font-medium text-leaf-200">{eyebrow}</p>}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <Heading className="font-display text-3xl font-bold tracking-tight sm:text-4xl">{trip.destination}</Heading>
            <p className="mt-2 text-sm text-leaf-100 sm:text-base">
              {formatDate(trip.start_date)} – {formatDate(trip.end_date)} · {days} day{days === 1 ? '' : 's'}
            </p>
          </div>
          <p className="shrink-0 text-right">
            <span className={`block font-display font-bold leading-none ${String(big).length > 6 ? 'text-xl' : 'text-4xl sm:text-5xl'}`}>{big}</span>
            {small && <span className="mt-1 block text-sm text-leaf-200">{small}</span>}
          </p>
        </div>
        {children}
      </div>
    </section>
  );
}

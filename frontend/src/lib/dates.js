// Trip dates are plain calendar days ("2027-01-10"). `new Date('2027-01-10')` means midnight UTC,
// which is the day before in the Americas, so build local dates from the parts instead.
export function parseDay(day) {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(y, m - 1, d);
}

const pad = (n) => String(n).padStart(2, '0');
export const toDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
export const today = () => toDay(new Date());

export function addDays(day, n) {
  const d = parseDay(day);
  d.setDate(d.getDate() + n);
  return toDay(d);
}

export const daysBetween = (a, b) => Math.round((parseDay(b) - parseDay(a)) / 86_400_000);
export const daysUntil = (day) => daysBetween(today(), day);
export const tripLength = (trip) => daysBetween(trip.start_date, trip.end_date) + 1;

// Where a trip stands today, going by its dates unless it was cancelled or completed by hand.
export function tripPhase(trip) {
  if (trip.status === 'cancelled' || trip.status === 'completed') return trip.status;
  if (trip.end_date < today()) return 'completed';
  return trip.start_date <= today() ? 'ongoing' : 'upcoming';
}

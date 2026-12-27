// Pick the trip a photo belongs to: the one whose dates include the day it was taken.
// If trips overlap, the shortest wins (a weekend away inside a long journey). Returns null if none fits.
export function tripForPhoto(takenAt, trips) {
  if (!takenAt) return null;
  const day = takenAt.slice(0, 10);
  const length = (t) => Date.parse(t.end_date) - Date.parse(t.start_date);
  const matches = trips.filter((t) => t.status !== 'cancelled' && t.start_date <= day && day <= t.end_date);
  return matches.sort((a, b) => length(a) - length(b))[0]?.id ?? null;
}

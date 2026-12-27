import { createCache } from '../utils/cache.js';
import { distanceKm } from '../utils/geo.js';
import { geocode, searchPoi } from './mapboxService.js';

const HOUR = 60 * 60 * 1000;
const MAX_KM = 150; // a match further away than this is almost certainly a different place with the same name
const cachedCenter = createCache({ ttlMs: HOUR });
const cachedStop = createCache({ ttlMs: HOUR, max: 2000 });

export async function destinationCenter(destination) {
  return cachedCenter(destination.toLowerCase(), async () => {
    const [place] = await geocode(destination, { limit: 1 });
    return place ? { lat: place.lat, lng: place.lng } : null;
  });
}

// Runs `fn` over `items`, a few at a time, keeping the order of the results.
async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  const worker = async () => {
    while (next < items.length) {
      const i = next++;
      results[i] = await fn(items[i]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}

// Turn the AI plan's place names into numbered map stops, grouped by day.
export async function itineraryStops(plan, center, destination) {
  const flat = (Array.isArray(plan?.days) ? plan.days : []).flatMap((day) =>
    (day.activities || []).map((a, i) => ({ day: day.day, number: i + 1, time: a.time, title: a.title, place: a.place || a.title })),
  );
  return mapLimit(flat, 5, async (stop) => {
    if (!stop.place) return { ...stop, lat: null, lng: null };
    let found = null;
    try {
      found = await cachedStop(`${stop.place}|${destination}`.toLowerCase(), () => searchPoi(`${stop.place}, ${destination}`.slice(0, 200), center));
    } catch (err) {
      console.warn(`Could not locate "${stop.place}":`, err.message); // one missing stop shouldn't hide the rest
    }
    const ok = found && distanceKm(found, center) <= MAX_KM;
    return { ...stop, lat: ok ? found.lat : null, lng: ok ? found.lng : null };
  });
}

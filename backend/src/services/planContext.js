import { env } from '../config/env.js';
import { drivingDistance, geocode, nearbyPlaces } from './mapboxService.js';

const TOWN_TYPES = ['place', 'locality'];
const MAX_WAIT_MS = 5_000; // the AI needs the rest of the time

const orNull = (promise) =>
  promise.catch((err) => {
    console.warn('Planning without some map data:', err.message);
    return null;
  });

const locate = async (query) => (await geocode(query, { limit: 1, kind: 'destination' }))[0] || null;

// Facts from the map that the AI plans with: the length of the drive and hotels that exist there.
// None of it is essential, so whatever fails or is slow is left out.
export async function planContext({ origin, destination }) {
  const context = { road: null, hotels: [] };
  if (!env.mapboxToken) return context;

  const load = async () => {
    const [from, to] = await Promise.all([orNull(locate(origin)), orNull(locate(destination))]);
    if (!to) return;
    await Promise.all([
      from && orNull(drivingDistance(from, to)).then((road) => (context.road = road)),
      // The middle of a state or country says nothing about where to stay, so only look around towns
      TOWN_TYPES.includes(to.type) && orNull(nearbyPlaces({ lng: to.lng, lat: to.lat, category: 'hotels', limit: 15 })).then((hotels) => (context.hotels = hotels || [])),
    ]);
  };
  let timer;
  await Promise.race([load(), new Promise((resolve) => (timer = setTimeout(resolve, MAX_WAIT_MS)))]);
  clearTimeout(timer);
  return { ...context };
}

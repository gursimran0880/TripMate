import { env } from '../config/env.js';
import { distanceKm } from '../utils/geo.js';
import { drivingDistance, geocode, nearbyPlaces, searchPoi } from './mapboxService.js';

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
  const context = { center: null, road: null, hotels: [] };
  if (!env.mapboxToken) return context;

  const load = async () => {
    const [from, to] = await Promise.all([orNull(locate(origin)), orNull(locate(destination))]);
    if (!to) return;
    context.center = { lat: to.lat, lng: to.lng };
    await Promise.all([
      from && orNull(drivingDistance(from, to)).then((road) => (context.road = road)),
      // The middle of a state or country says nothing about where to stay, so only look around towns
      TOWN_TYPES.includes(to.type) && orNull(nearbyPlaces({ lng: to.lng, lat: to.lat, category: 'hotels', limit: 15 })).then((hotels) => (context.hotels = hotels || [])),
    ]);
  };
  await inTime(load());
  return { ...context };
}

async function inTime(promise) {
  let timer;
  await Promise.race([promise, new Promise((resolve) => (timer = setTimeout(resolve, MAX_WAIT_MS)))]);
  clearTimeout(timer);
}

const MAX_KM = 200; // a state's middle can be this far from its towns
const COMMON_WORDS = /\b(the|hotels?|resorts?|hostels?|guest|house|homestay|inn|villas?|and|spa|by)\b/g;
const words = (name) => name.toLowerCase().replace(COMMON_WORDS, ' ').match(/[\p{L}\p{N}]+/gu) || [];

// The map's name may add where the hotel is ("Snow Valley Manali"), but any other extra word means a different hotel.
export function sameHotel(name, foundName, where = '') {
  const [wanted, found, places] = [words(name), words(foundName), words(where)];
  return wanted.length > 0 && wanted.every((w) => found.includes(w)) && found.every((w) => wanted.includes(w) || places.includes(w));
}

// Looks each suggested hotel up on the map, as the AI can name places that don't exist.
// `onMap` is true or false, or missing if the lookup didn't work. Confirmed hotels come first.
export async function checkHotels(hotels, center, destination) {
  if (!env.mapboxToken || !center) return hotels;
  const checked = hotels.map((h) => ({ ...h }));
  await inTime(
    Promise.all(
      checked.map(async (hotel) => {
        try {
          const found = await searchPoi([hotel.name, hotel.area, destination].filter(Boolean).join(', ').slice(0, 200), center);
          hotel.onMap = Boolean(found) && sameHotel(hotel.name, found.name, `${hotel.area} ${destination}`) && distanceKm(found, center) <= MAX_KM;
        } catch (err) {
          console.warn(`Could not check "${hotel.name}":`, err.message);
        }
      }),
    ),
  );
  return checked.map((h) => ({ ...h })).sort((a, b) => (b.onMap === true) - (a.onMap === true));
}

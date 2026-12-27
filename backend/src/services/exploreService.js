import { createCache } from '../utils/cache.js';
import { distanceKm } from '../utils/geo.js';
import { generateJson } from './geminiService.js';
import { nearbyPlaces } from './mapboxService.js';
import { priceLevelsPrompt } from './prompts.js';

const PER_REQUEST = 25; // Mapbox's maximum
const NEAR_KM = 6; // half the width of the searched square
const FAR_KM = 25; // used when there is little nearby, such as in the hills
const ENOUGH = 20;

// Mapbox lists many other things as hotels and petrol stations: shops, garages, even people's names.
const FUEL = /petrol|fuel|diesel|pump|filling|\bcng\b|(service|gas) station|\boil\b|indian ?oil|iocl|bharat|bpcl|hindustan|hpcl|\bhp\b|shell|reliance|\bjio|nayara|essar|\bbp\b|total|esso|exxon|mobil|chevron|texaco|caltex|petronas|repsol|\bigl\b|indraprastha gas|\bcoco\b/i;
const NOT_FUEL = /pollution|\bpuc\b|charging|\bev\b|cylinder|\blpg\b|indane|gas (agency|service)|bharat ?gas|hp gas|parking|garage|booster|water/i;
const HOTEL = /hotel|motel|hostel|\binns?\b|resort|guest|lodge|lodging|stay|palace|residency|residence|suites?|villa|cottage|retreat|b ?& ?b|\bbnb\b|oyo|treebo|house|haveli|\bcamps?\b|rooms?|ymca|ywca|bha[vw]an|annexe|dharamshala/i;
const NOT_HOTEL = /medical|pharmacy|chemist|clinic|hospital|travels|\bstores?\b|property dealer|salon|\bfoods?\b|private limited/i;

export function looksRight(place, category) {
  if (category === 'fuel') return FUEL.test(place.name) && !NOT_FUEL.test(place.name);
  if (category === 'hotels') return !NOT_HOTEL.test(place.name) && (HOTEL.test(place.name) || Boolean(place.phone || place.website));
  return true;
}

const cachedPlaces = createCache({ ttlMs: 60 * 60 * 1000, max: 200 });

// The square around a point as four boxes, each searched on its own to get past Mapbox's limit.
export function quarters({ lat, lng }, km) {
  const dLat = km / 111;
  const dLng = km / (111 * Math.max(Math.cos((lat * Math.PI) / 180), 0.1));
  const [west, east] = [Math.max(lng - dLng, -180), Math.min(lng + dLng, 180)];
  const [south, north] = [Math.max(lat - dLat, -90), Math.min(lat + dLat, 90)];
  return [
    [west, lat, lng, north],
    [lng, lat, east, north],
    [west, south, lng, lat],
    [lng, south, east, lat],
  ];
}

async function searchSquare(center, category, km) {
  const answers = await Promise.allSettled(quarters(center, km).map((bbox) => nearbyPlaces({ ...center, category, bbox, limit: PER_REQUEST })));
  const worked = answers.filter((a) => a.status === 'fulfilled');
  if (!worked.length) throw answers[0].reason;
  const unique = new Map(worked.flatMap((a) => a.value).map((p) => [p.id, p]));
  return [...unique.values()].filter((p) => looksRight(p, category));
}

// Up to 100 places of one category around a point, closest first.
export async function placesAround({ lat, lng, category }) {
  const center = { lat, lng };
  return cachedPlaces(`${category}:${lat.toFixed(3)},${lng.toFixed(3)}`, async () => {
    let found = await searchSquare(center, category, NEAR_KM);
    if (found.length < ENOUGH) found = await searchSquare(center, category, FAR_KM);
    return found.map((p) => ({ ...p, distanceKm: +distanceKm(center, p).toFixed(1) })).sort((a, b) => a.distanceKm - b.distanceKm);
  });
}

const knownLevels = new Map(); // place id -> 1 (budget), 2 (mid-range), 3 (premium) or null (the AI doesn't know it)
const MAX_KNOWN = 5000;

// Rough price levels. Mapbox has no prices, so the AI estimates them, and says when it can't.
// `ask` can be replaced in tests.
export async function priceLevels({ category, places }, ask = generateJson) {
  const missing = places.filter((p) => !knownLevels.has(p.id));
  if (missing.length) {
    const { levels } = await ask(priceLevelsPrompt(category, missing));
    missing.forEach((p, i) => {
      const level = Number(levels?.[i + 1]);
      knownLevels.set(p.id, [1, 2, 3].includes(level) ? level : null);
    });
  }
  const result = Object.fromEntries(places.map((p) => [p.id, knownLevels.get(p.id)]));
  while (knownLevels.size > MAX_KNOWN) knownLevels.delete(knownLevels.keys().next().value);
  return result;
}

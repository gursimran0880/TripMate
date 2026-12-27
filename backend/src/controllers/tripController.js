import { env } from '../config/env.js';
import { SAMPLE_RECOMMENDATIONS } from '../data/sampleData.js';
import { generateJson } from '../services/geminiService.js';
import { findHotels } from '../services/hotelService.js';
import { similarTripsPrompt } from '../services/prompts.js';
import { destinationCenter, itineraryStops } from '../services/tripMapService.js';
import { AppError } from '../utils/AppError.js';
import { createCache } from '../utils/cache.js';
import { db, unwrap } from './db.js';

const cachedSimilar = createCache({ ttlMs: 6 * 60 * 60 * 1000 });

async function loadTrip(req) {
  const trip = unwrap(await db().from('trips').select('*').eq('id', req.params.id).eq('user_id', req.user.id).maybeSingle());
  if (!trip) throw new AppError('Trip not found', 404);
  return trip;
}

async function loadItinerary(trip) {
  if (!trip.itinerary_id) return null;
  return unwrap(
    await db().from('itineraries').select('id, travel_style, plan').eq('id', trip.itinerary_id).eq('user_id', trip.user_id).maybeSingle(),
  );
}

async function requireCenter(trip) {
  const center = await destinationCenter(trip.destination);
  if (!center) throw new AppError(`Couldn't find "${trip.destination}" on the map. Try a more specific destination.`, 404);
  return center;
}

// GET /api/trips/:id/map -> destination centre + the itinerary's stops, per day
export async function map(req, res) {
  const trip = await loadTrip(req);
  const [center, itinerary] = await Promise.all([requireCenter(trip), loadItinerary(trip)]);
  res.json({ center, stops: itinerary ? await itineraryStops(itinerary.plan, center, trip.destination) : [] });
}

// GET /api/trips/:id/center -> where the destination is (the browser loads the weather for it)
export async function center(req, res) {
  const trip = await loadTrip(req);
  res.json({ center: await requireCenter(trip) });
}

// GET /api/trips/:id/hotels -> hotels near the destination, with links for the trip's dates
export async function hotels(req, res) {
  const trip = await loadTrip(req);
  res.json(await findHotels({ destination: trip.destination, checkin: trip.start_date, checkout: trip.end_date }));
}

// GET /api/trips/:id/similar -> destinations like this one that the user has no trip to yet
export async function similar(req, res) {
  const trip = await loadTrip(req);
  if (!env.geminiKey) return res.json({ recommendations: SAMPLE_RECOMMENDATIONS, currency: 'INR', demo: true });
  const [itinerary, others] = await Promise.all([
    loadItinerary(trip),
    db().from('trips').select('destination').eq('user_id', req.user.id).neq('id', trip.id).limit(50),
  ]);
  const visited = [...new Set(unwrap(others).map((t) => t.destination))].sort();
  const key = JSON.stringify([trip.id, trip.destination, trip.itinerary_id, visited, trip.currency]);
  const result = await cachedSimilar(key, async () => {
    const json = await generateJson(similarTripsPrompt({ destination: trip.destination, currency: trip.currency, style: itinerary?.travel_style, plan: itinerary?.plan, visited }));
    if (!Array.isArray(json?.recommendations)) throw new AppError('AI returned an unreadable response, please try again', 502);
    return json.recommendations;
  });
  res.json({ recommendations: result, currency: trip.currency });
}

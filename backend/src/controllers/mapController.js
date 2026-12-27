import { env } from '../config/env.js';
import { placesAround, priceLevels } from '../services/exploreService.js';
import { directions, geocode } from '../services/mapboxService.js';
import { AppError } from '../utils/AppError.js';

// GET /api/map/geocode?q=Eiffel Tower (add &kind=destination for cities, regions and countries only)
export async function search(req, res) {
  res.json({ results: await geocode(req.valid.query.q, { kind: req.valid.query.kind }) });
}

// GET /api/map/places?lng=..&lat=..&category=hotels|restaurants|attractions|fuel
export async function places(req, res) {
  res.json({ places: await placesAround(req.valid.query) });
}

// POST /api/map/price-levels -> { levels: { [place id]: 1 | 2 | 3 | null } }, estimated by AI
export async function prices(req, res) {
  if (!env.geminiKey) throw new AppError('The budget filter needs GEMINI_API_KEY on the server', 503);
  res.json({ levels: await priceLevels(req.valid.body) });
}

// GET /api/map/directions?fromLng=..&fromLat=..&toLng=..&toLat=..&profile=driving
export async function route(req, res) {
  const { fromLng, fromLat, toLng, toLat, profile } = req.valid.query;
  const routes = await directions({ from: { lng: fromLng, lat: fromLat }, to: { lng: toLng, lat: toLat }, profile });
  res.json({ routes });
}

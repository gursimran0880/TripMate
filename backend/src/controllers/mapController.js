import { directions, geocode, nearbyPlaces } from '../services/mapboxService.js';

// GET /api/map/geocode?q=Eiffel Tower (add &kind=destination for cities, regions and countries only)
export async function search(req, res) {
  res.json({ results: await geocode(req.valid.query.q, { kind: req.valid.query.kind }) });
}

// GET /api/map/places?lng=..&lat=..&category=hotels|restaurants|attractions
export async function places(req, res) {
  res.json({ places: await nearbyPlaces(req.valid.query) });
}

// GET /api/map/directions?fromLng=..&fromLat=..&toLng=..&toLat=..&profile=driving
export async function route(req, res) {
  const { fromLng, fromLat, toLng, toLat, profile } = req.valid.query;
  const routes = await directions({ from: { lng: fromLng, lat: fromLat }, to: { lng: toLng, lat: toLat }, profile });
  res.json({ routes });
}

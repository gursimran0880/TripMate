import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';
import { getJson } from '../utils/http.js';

function token() {
  if (!env.mapboxToken) throw new AppError('MAPBOX_TOKEN is not configured on the server', 503);
  return env.mapboxToken;
}

// Text search -> list of places with coordinates (Mapbox Geocoding v6).
// kind 'destination' leaves out streets, addresses and postcodes.
const DESTINATION_TYPES = 'country,region,district,place,locality';

export async function geocode(query, { limit = 5, kind } = {}) {
  const types = kind === 'destination' ? `&types=${DESTINATION_TYPES}` : '';
  const url = `https://api.mapbox.com/search/geocode/v6/forward?q=${encodeURIComponent(query)}&limit=${limit}${types}&language=en&access_token=${token()}`;
  const data = await getJson(url, 'Mapbox geocoding');
  return data.features.map((f) => ({
    id: f.id,
    name: f.properties.name,
    type: f.properties.feature_type, // country, region, district, place (a town or city), locality...
    area: f.properties.place_formatted || '', // what it is in, e.g. "Himachal Pradesh, India"
    fullName: f.properties.full_address || f.properties.place_formatted || f.properties.name,
    lng: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
  }));
}

// Matches for a named sight or venue near a point, best first (Search Box API; Geocoding v6 has no points of interest).
export async function searchPois(query, near, limit = 5) {
  const url = `https://api.mapbox.com/search/searchbox/v1/forward?q=${encodeURIComponent(query)}&proximity=${near.lng},${near.lat}&limit=${limit}&language=en&access_token=${token()}`;
  const { features } = await getJson(url, 'Mapbox search');
  return features.map((f) => ({ name: f.properties.name, lng: f.geometry.coordinates[0], lat: f.geometry.coordinates[1] }));
}

export const searchPoi = async (query, near) => (await searchPois(query, near, 1))[0] || null;

// Our friendly category names -> Mapbox Search Box category ids.
const CATEGORY_MAP = {
  hotels: 'hotel',
  restaurants: 'restaurant',
  attractions: 'tourist_attraction',
  fuel: 'gas_station',
};

// Points of interest of one category around a coordinate (Mapbox Search Box API).
// Mapbox gives at most 25 per request. `bbox` is [west, south, east, north].
export async function nearbyPlaces({ lng, lat, category, limit = 10, bbox }) {
  const mapboxCategory = CATEGORY_MAP[category];
  const area = bbox ? `&bbox=${bbox.join(',')}` : '';
  const url = `https://api.mapbox.com/search/searchbox/v1/category/${mapboxCategory}?proximity=${lng},${lat}&limit=${limit}${area}&language=en&access_token=${token()}`;
  const data = await getJson(url, 'Mapbox places');
  return data.features.map((f) => ({
    id: f.properties.mapbox_id,
    name: f.properties.name,
    address: f.properties.full_address || f.properties.address || '',
    category,
    types: f.properties.poi_category || [], // e.g. ['food', 'indian restaurant']
    phone: f.properties.metadata?.phone,
    website: f.properties.metadata?.website,
    lng: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
  }));
}

// Length of the drive between two points, without the route itself.
export async function drivingDistance(from, to) {
  const url = `https://api.mapbox.com/directions/v5/mapbox/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=false&access_token=${token()}`;
  const [route] = (await getJson(url, 'Mapbox directions')).routes || [];
  return route ? { distanceKm: Math.round(route.distance / 1000), hours: +(route.duration / 3600).toFixed(1) } : null;
}

/**
 * Directions between two points with alternative routes.
 * profile: driving | driving-traffic | walking | cycling
 */
export async function directions({ from, to, profile = 'driving' }) {
  const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  const url =
    `https://api.mapbox.com/directions/v5/mapbox/${profile}/${coords}` +
    `?alternatives=true&geometries=geojson&overview=full&steps=true&access_token=${token()}`;
  const data = await getJson(url, 'Mapbox directions');
  if (!data.routes?.length) throw new AppError('No route found between these places', 404);

  // Mapbox returns the recommended route first; we also flag the truly fastest one.
  const fastestDuration = Math.min(...data.routes.map((r) => r.duration));
  return data.routes.map((r, index) => ({
    id: index,
    label: r.duration === fastestDuration ? 'Fastest' : `Alternative ${index}`,
    isFastest: r.duration === fastestDuration,
    distanceKm: +(r.distance / 1000).toFixed(1),
    durationMin: Math.round(r.duration / 60),
    geometry: r.geometry, // GeoJSON LineString, drawn by the frontend map
    steps: r.legs[0].steps.map((s) => ({
      instruction: s.maneuver.instruction,
      distanceM: Math.round(s.distance),
    })),
  }));
}

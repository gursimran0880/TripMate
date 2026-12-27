import { env } from '../config/env.js';
import { SAMPLE_HOTELS } from '../data/sampleData.js';
import { distanceKm } from '../utils/geo.js';
import { placesAround } from './exploreService.js';
import { geocode } from './mapboxService.js';

// Real hotels near a place, from Mapbox. Mapbox has no prices, ratings or photos, so instead of
// inventing them each hotel links to live prices (for the trip's dates) and to its reviews.
function withLinks(hotel, center, { checkin, checkout }) {
  const name = [hotel.name, hotel.address].filter(Boolean).join(', ');
  const booking = new URLSearchParams({ ss: name, ...(checkin && checkout && checkout > checkin && { checkin, checkout }) });
  const maps = new URLSearchParams({ api: 1, query: name });
  return {
    ...hotel,
    distanceKm: +distanceKm(center, hotel).toFixed(1),
    bookingUrl: `https://www.booking.com/searchresults.html?${booking}`,
    reviewsUrl: `https://www.google.com/maps/search/?${maps}`,
  };
}

export async function findHotels({ destination, lat, lng, checkin, checkout }) {
  const demo = !env.mapboxToken;
  let center = lat != null && lng != null ? { lat, lng } : null;
  if (demo) {
    center = { lat: SAMPLE_HOTELS[0].lat, lng: SAMPLE_HOTELS[0].lng };
  } else if (!center) {
    const [place] = await geocode(destination, { limit: 1 });
    if (!place) return { center: null, hotels: [] };
    center = { lat: place.lat, lng: place.lng };
  }
  const found = demo ? SAMPLE_HOTELS : await placesAround({ ...center, category: 'hotels' });
  const hotels = found.map((h) => withLinks(h, center, { checkin, checkout })).sort((a, b) => a.distanceKm - b.distanceKm);
  return { center, hotels, ...(demo && { demo: true }) };
}

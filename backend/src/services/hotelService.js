import { env } from '../config/env.js';
import { HOTEL_IMAGES, SAMPLE_HOTELS } from '../data/sampleData.js';
import { geocode, nearbyPlaces } from './mapboxService.js';

// There's no free API with live hotel prices, so we:
//  1. find REAL hotels near the destination using Mapbox, and
//  2. attach an ESTIMATED price + rating (stable per hotel, clearly flagged).
// To show live prices later, replace `estimate()` with a booking API (e.g. Amadeus, Booking.com).

// Turn a string into a stable number so the same hotel always gets the same estimate.
function hash(str) {
  let h = 0;
  for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h;
}

function estimate(hotel) {
  const h = hash(hotel.id || hotel.name);
  return {
    ...hotel,
    pricePerNight: 20 + (h % 230), // $20 - $250
    rating: +(3.5 + ((h >> 3) % 15) / 10).toFixed(1), // 3.5 - 4.9
    image: HOTEL_IMAGES[h % HOTEL_IMAGES.length],
    estimated: true,
  };
}

export async function findHotels({ destination, lat, lng, maxPrice, minRating }) {
  let hotels;
  let center = lat != null && lng != null ? { lat, lng } : null;

  if (!env.mapboxToken) {
    hotels = SAMPLE_HOTELS; // demo mode
  } else {
    if (!center) {
      const [place] = await geocode(destination, 1);
      if (!place) return { center: null, hotels: [] };
      center = { lat: place.lat, lng: place.lng };
    }
    const places = await nearbyPlaces({ ...center, category: 'hotels', limit: 20 });
    hotels = places.map(estimate);
  }

  // Budget + rating filters
  const filtered = hotels
    .filter((h) => (maxPrice ? h.pricePerNight <= maxPrice : true))
    .filter((h) => (minRating ? h.rating >= minRating : true))
    .sort((a, b) => b.rating - a.rating);

  return { center: center || { lat: SAMPLE_HOTELS[0].lat, lng: SAMPLE_HOTELS[0].lng }, hotels: filtered };
}

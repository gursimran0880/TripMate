export const NO_FILTERS = { text: '', maxKm: null, type: null, level: null };

// Too general to be useful as a filter
const GENERAL = ['food', 'food and drink', 'restaurant', 'hotel', 'lodging', 'gas station', 'tourist attraction', 'services', 'shopping', 'travel'];

const tidy = (type) => type.toLowerCase().replace(/_/g, ' ');

// The most common kinds among the places, such as "indian restaurant"
export function commonTypes(places, max = 8) {
  const counts = new Map();
  for (const place of places) {
    for (const type of new Set((place.types || []).map(tidy))) {
      if (!GENERAL.includes(type)) counts.set(type, (counts.get(type) || 0) + 1);
    }
  }
  return [...counts].filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, max).map(([type]) => type);
}

// `levels` holds the estimated price level per place id, and is only needed when filtering by level.
export function filterPlaces(places, { text, maxKm, type, level }, levels) {
  const wanted = text.trim().toLowerCase();
  return places.filter(
    (p) =>
      (!wanted || `${p.name} ${p.address}`.toLowerCase().includes(wanted)) &&
      (!maxKm || p.distanceKm <= maxKm) &&
      (!type || (p.types || []).map(tidy).includes(type)) &&
      (!level || levels?.[p.id] === level),
  );
}

import { api } from './api';

export const mapService = {
  search: async (q, { destinationsOnly } = {}) =>
    (await api.get('/map/geocode', { params: { q, ...(destinationsOnly && { kind: 'destination' }) } })).data.results,
  places: async ({ lng, lat, category }) => (await api.get('/map/places', { params: { lng, lat, category } })).data.places,
  // Estimated by AI: { [place id]: 1 | 2 | 3 | null }
  priceLevels: async (category, places) =>
    (await api.post('/map/price-levels', { category, places: places.map(({ id, name, address }) => ({ id, name, address })) })).data.levels,
  directions: async (from, to, profile = 'driving') =>
    (
      await api.get('/map/directions', {
        params: { fromLng: from.lng, fromLat: from.lat, toLng: to.lng, toLat: to.lat, profile },
      })
    ).data.routes,
};

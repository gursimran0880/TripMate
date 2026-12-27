import { api } from './api';

export const itineraryService = {
  generate: async (input) => (await api.post('/itineraries/generate', input, { timeout: 120_000 })).data,
  save: async (input, plan) => (await api.post('/itineraries', { ...input, plan })).data.itinerary,
  list: async () => (await api.get('/itineraries')).data.itineraries,
  get: async (id) => (await api.get(`/itineraries/${id}`)).data.itinerary,
  remove: async (id) => api.delete(`/itineraries/${id}`),
};

import { api } from './api';

// Pass { city } or { lat, lon }. Returns { current, forecast[] }.
export const weatherService = {
  get: async (params) => (await api.get('/weather', { params })).data,
};

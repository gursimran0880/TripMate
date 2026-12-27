import { getTripWeather } from '../lib/tripWeather';
import { api } from './api';

// Trips and saved places share the same REST shape, so one factory builds both.
const crud = (path) => ({
  list: async (params) => (await api.get(path, { params })).data.items,
  create: async (body) => (await api.post(path, body)).data.item,
  update: async (id, body) => (await api.patch(`${path}/${id}`, body)).data.item,
  remove: async (id) => api.delete(`${path}/${id}`),
});

export const tripService = {
  ...crud('/trips'),
  get: async (id) => (await api.get(`/trips/${id}`)).data.item,
  map: async (id) => (await api.get(`/trips/${id}/map`)).data,
  weather: async (trip) => getTripWeather((await api.get(`/trips/${trip.id}/center`)).data.center, trip.start_date, trip.end_date),
  hotels: async (id) => (await api.get(`/trips/${id}/hotels`)).data,
  similar: async (id) => (await api.get(`/trips/${id}/similar`)).data,
};
export const placeService = crud('/places');
